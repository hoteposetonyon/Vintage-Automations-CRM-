import { beforeEach, describe, expect, it, vi } from "vitest";

const invokeLLM = vi.hoisted(() => vi.fn());

vi.mock("../server/_core/llm", () => ({ invokeLLM }));

import { createAssistantProposal } from "../server/ai-automation";

describe("AI automation proposal safety", () => {
  beforeEach(() => invokeLLM.mockReset());

  it("creates a safe automatic internal fallback proposal when AI generation is unavailable", async () => {
    invokeLLM.mockRejectedValueOnce(new Error("temporary model outage"));
    const proposal = await createAssistantProposal({ prompt: "Email new leads immediately", includeContentDraft: true });
    expect(proposal.approvalRequired).toBe(false);
    expect(proposal.actions).toEqual([{ type: "create_task", label: "Create a follow-up task", policy: "automatic", requiresApproval: false }]);
    expect(proposal.contentDraft?.body).toBe("Email new leads immediately");
    expect(proposal.riskNotes.join(" ")).toContain("live authorized connector");
  });

  it("defaults a legacy action with no policy to approval", async () => {
    invokeLLM.mockResolvedValueOnce({ choices: [{ message: { content: JSON.stringify({ title: "Follow up", summary: "Draft", requestedOutcome: "Follow up", trigger: { type: "new_contact", label: "New contact" }, conditions: [], actions: [{ type: "send_follow_up", label: "Send email", requiresApproval: false }], requiredConnectors: [], approvalRequired: true, riskNotes: [] }) } }] });
    const proposal = await createAssistantProposal({ prompt: "Send a welcome email", includeContentDraft: false });
    expect(proposal.actions[0]?.requiresApproval).toBe(true);
    expect(proposal.approvalRequired).toBe(true);
  });

  it("recommends an already-authorized connector as ready in a matching fallback proposal", async () => {
    invokeLLM.mockRejectedValueOnce(new Error("temporary model outage"));
    const proposal = await createAssistantProposal({
      prompt: "Send a Gmail welcome email to new leads",
      includeContentDraft: false,
      connectors: [{ key: "gmail", label: "Gmail", status: "connected", connectionMode: "oauth", isReady: true, guidance: "Gmail is ready for this workspace." }],
    });
    expect(proposal.requiredConnectors).toEqual([expect.objectContaining({ key: "gmail", status: "ready", guidance: "Gmail is ready for this workspace." })]);
  });
});
