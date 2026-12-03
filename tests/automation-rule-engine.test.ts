import { describe, expect, it } from "vitest";
import { getNextAutomationSchedule, matchesAutomationConditions } from "../lib/automation-rule-engine";

describe("automation rule engine", () => {
  it("requires every configured condition to match an event snapshot", () => {
    expect(matchesAutomationConditions([{ field: "company", operator: "contains", value: "Vintage" }, { field: "tags", operator: "contains", value: "Priority" }], { company: "Vintage Studio", tags: ["Priority", "Inbound"] })).toBe(true);
    expect(matchesAutomationConditions([{ field: "stage", operator: "equals", value: "Qualified" }], { stage: "New Lead" })).toBe(false);
  });

  it("returns deterministic next schedule times for supported cadence presets", () => {
    const now = new Date("2026-08-17T09:00:00.000Z");
    expect(getNextAutomationSchedule("*/15 * * * *", now)?.toISOString()).toBe("2026-08-17T09:15:00.000Z");
    expect(getNextAutomationSchedule("0 * * * *", now)?.toISOString()).toBe("2026-08-17T10:00:00.000Z");
    expect(getNextAutomationSchedule("0 9 * * *", now)?.toISOString()).toBe("2026-08-18T09:00:00.000Z");
  });
});
