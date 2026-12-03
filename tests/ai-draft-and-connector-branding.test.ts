import { describe, expect, it } from "vitest";
import { PRIORITY_ACTIVATION_PLANS, getConnectorBrand } from "../lib/connector-branding";
import { normalizeAIProposalAsDraft } from "../server/db";

describe("approved AI automation draft policy", () => {
  it("creates an inactive draft that preserves automatic and approval policies while omitting excluded actions", () => {
    const draft = normalizeAIProposalAsDraft({
      title: "Welcome qualified leads",
      summary: "Prepare an email follow-up.",
      trigger: { type: "new_contact" },
      conditions: [{ field: "source", operator: "equals", value: "website" }],
      actions: [
        { type: "create_task", label: "Create follow-up task", policy: "automatic" },
        { type: "send_follow_up", label: "Send welcome email", policy: "approval" },
        { type: "record_audit", label: "Do not save this", policy: "excluded" },
      ],
    });
    expect(draft.status).toBe("draft");
    expect(draft.requiresApproval).toBe(true);
    expect(draft.actions).toEqual([
      { type: "create_task", label: "Create follow-up task", value: undefined, policy: "automatic", requiresApproval: false },
      { type: "send_follow_up", label: "Send welcome email", value: undefined, policy: "approval", requiresApproval: true },
    ]);
  });

  it("rejects a saved draft when every proposed action is excluded or unsupported", () => {
    expect(() => normalizeAIProposalAsDraft({ actions: [{ type: "record_audit", policy: "excluded" }] })).toThrow("Include at least one automation action");
    expect(() => normalizeAIProposalAsDraft({ actions: [{ type: "transfer_money" }] })).toThrow("Include at least one automation action");
  });
});

describe("priority connector catalogue visuals and activation plans", () => {
  it("keeps safe provider marks for the priority applications and preserves the activation categories", () => {
    expect(getConnectorBrand("gmail", "Gmail").svgPath).toMatch(/^M/);
    expect(getConnectorBrand("stripe", "Stripe").svgPath).toMatch(/^M/);
    expect(getConnectorBrand("an-unlisted-tool", "Unlisted Tool").initials).toBe("UN");
    expect(PRIORITY_ACTIVATION_PLANS.map((plan) => plan.category)).toEqual(["Forms", "Payments", "Calendars", "CRM", "Reporting"]);
    expect(PRIORITY_ACTIVATION_PLANS.every((plan) => plan.nextStep.length > 20 && plan.liveCapability.length > 20)).toBe(true);
  });
});
