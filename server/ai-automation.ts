import { invokeLLM } from "./_core/llm";

export type AssistantActionType = "record_audit" | "create_task" | "move_deal" | "send_follow_up" | "call_webhook";
export type AssistantActionPolicy = "automatic" | "approval" | "excluded";
export type AssistantConnectorContext = {
  key: string;
  label: string;
  status: string;
  connectionMode: string;
  isReady: boolean;
  guidance: string;
};

export type AssistantProposal = {
  title: string;
  summary: string;
  requestedOutcome: string;
  trigger: { type: "new_contact" | "deal_stage_change" | "task_overdue" | "form_submission" | "webhook" | "schedule"; label: string };
  conditions: Array<{ field: string; operator: "equals" | "not_equals" | "contains" | "exists"; value?: string }>;
  actions: Array<{ type: AssistantActionType; label: string; value?: string; policy: AssistantActionPolicy; requiresApproval: boolean }>;
  requiredConnectors: Array<{ key: string; label: string; reason: string; status: "not_required" | "needs_connection" | "ready"; connectionMode?: string; guidance?: string }>;
  approvalRequired: boolean;
  riskNotes: string[];
  contentDraft?: { title: string; body: string; channels: string[] };
};

const proposalSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "summary", "requestedOutcome", "trigger", "conditions", "actions", "requiredConnectors", "approvalRequired", "riskNotes"],
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    requestedOutcome: { type: "string" },
    trigger: { type: "object", additionalProperties: false, required: ["type", "label"], properties: { type: { type: "string", enum: ["new_contact", "deal_stage_change", "task_overdue", "form_submission", "webhook", "schedule"] }, label: { type: "string" } } },
    conditions: { type: "array", items: { type: "object", additionalProperties: false, required: ["field", "operator"], properties: { field: { type: "string" }, operator: { type: "string", enum: ["equals", "not_equals", "contains", "exists"] }, value: { type: "string" } } } },
    actions: { type: "array", minItems: 1, items: { type: "object", additionalProperties: false, required: ["type", "label", "policy", "requiresApproval"], properties: { type: { type: "string", enum: ["record_audit", "create_task", "move_deal", "send_follow_up", "call_webhook"] }, label: { type: "string" }, value: { type: "string" }, policy: { type: "string", enum: ["automatic", "approval", "excluded"] }, requiresApproval: { type: "boolean" } } } },
    requiredConnectors: { type: "array", items: { type: "object", additionalProperties: false, required: ["key", "label", "reason", "status"], properties: { key: { type: "string" }, label: { type: "string" }, reason: { type: "string" }, status: { type: "string", enum: ["not_required", "needs_connection", "ready"] }, connectionMode: { type: "string" }, guidance: { type: "string" } } } },
    approvalRequired: { type: "boolean" },
    riskNotes: { type: "array", items: { type: "string" } },
    contentDraft: { type: "object", additionalProperties: false, required: ["title", "body", "channels"], properties: { title: { type: "string" }, body: { type: "string" }, channels: { type: "array", items: { type: "string" } } } },
  },
} as const;

function fallbackProposal(prompt: string, includeContentDraft: boolean, connectors: AssistantConnectorContext[]): AssistantProposal {
  const normalized = prompt.toLowerCase();
  const likelyKeys = [
    ...(normalized.match(/email|gmail|newsletter|inbox/) ? ["gmail"] : []),
    ...(normalized.match(/whatsapp|message|sms/) ? ["whatsapp-cloud-api", "whatsapp-business"] : []),
    ...(normalized.match(/calendar|meeting|appointment|book/) ? ["google-calendar", "calendly"] : []),
    ...(normalized.match(/payment|invoice|charge|stripe/) ? ["stripe", "stripe-api"] : []),
    ...(normalized.match(/form|lead capture|submission/) ? ["typeform", "tally"] : []),
    ...(normalized.match(/hubspot|crm|pipeline/) ? ["hubspot", "salesforce", "airtable"] : []),
  ];
  const chosen = connectors.find((connector) => likelyKeys.includes(connector.key));
  return {
    title: "Review automation proposal",
    summary: "A reviewable workflow has been prepared. No external action will be performed until a person approves it and the required connector is securely connected.",
    requestedOutcome: prompt,
    trigger: { type: "new_contact", label: "When a matching CRM event occurs" },
    conditions: [],
    actions: [{ type: "create_task", label: "Create a follow-up task", policy: "automatic", requiresApproval: false }],
    requiredConnectors: chosen ? [{ key: chosen.key, label: chosen.label, reason: `This request can use ${chosen.label} when it is authorized for this workspace.`, status: chosen.isReady ? "ready" : "needs_connection", connectionMode: chosen.connectionMode, guidance: chosen.guidance }] : [],
    approvalRequired: false,
    riskNotes: ["Choose an action policy before activating this draft. External work still needs a live authorized connector."],
    ...(includeContentDraft ? { contentDraft: { title: "Draft for review", body: prompt, channels: ["Review before selecting a delivery channel"] } } : {}),
  };
}

export async function createAssistantProposal(input: { prompt: string; includeContentDraft: boolean; context?: string; connectors?: AssistantConnectorContext[] }): Promise<AssistantProposal> {
  const connectors = input.connectors ?? [];
  const system = `You are Vintage Automations' agency workflow architect. Turn a business request into a concise CRM automation proposal. For each action choose policy: automatic for low-risk internal work such as creating a task or audit event; approval for any communication, external call, payment-like action, deletion, or material record change; excluded only if the request mentions an action that should be intentionally left out. Set requiresApproval to true exactly when policy is approval. Set approvalRequired to true only when at least one included action requires approval. Recommend a connector only when it materially helps the request. Use only a connector key supplied in the workspace connector list and copy its exact label, status, connectionMode, and guidance. Mark a supplied ready connector as ready; otherwise mark it needs_connection. Do not claim an unavailable connector can run, and do not execute anything. Use only the supplied action types. Include a contentDraft only if requested.`;
  try {
    const result = await invokeLLM({
      messages: [{ role: "system", content: system }, { role: "user", content: `Request: ${input.prompt}\nContext: ${input.context ?? "No additional context"}\nWorkspace connectors: ${JSON.stringify(connectors)}\nInclude content draft: ${input.includeContentDraft}` }],
      outputSchema: { name: "approval_first_workflow", schema: proposalSchema, strict: true },
      maxTokens: 1200
    });
    const content = result.choices[0]?.message.content;
    const raw = typeof content === "string" ? content : "";
    const parsed = JSON.parse(raw) as AssistantProposal;
    const safeActions = parsed.actions.map((action) => {
      const policy: AssistantActionPolicy = ["automatic", "approval", "excluded"].includes(action.policy) ? action.policy : "approval";
      return { ...action, policy, requiresApproval: policy === "approval" };
    });
    const connectorByKey = new Map(connectors.map((connector) => [connector.key, connector]));
    const safeConnectors = parsed.requiredConnectors.map((connector) => {
      const current = connectorByKey.get(connector.key);
      if (!current) return { ...connector, status: connector.status === "ready" ? "needs_connection" as const : connector.status };
      return { key: current.key, label: current.label, reason: connector.reason, status: current.isReady ? "ready" as const : "needs_connection" as const, connectionMode: current.connectionMode, guidance: current.guidance };
    });
    return { ...parsed, approvalRequired: safeActions.some((action) => action.policy === "approval"), actions: safeActions, requiredConnectors: safeConnectors };
  } catch (error) {
    console.warn("AI proposal fallback", error instanceof Error ? error.message : error);
    return fallbackProposal(input.prompt, input.includeContentDraft, connectors);
  }
}
