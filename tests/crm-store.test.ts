import { beforeEach, describe, expect, it } from "vitest";

import {
  acknowledgeRun,
  advanceDeal,
  completeTask,
  getCRMState,
  resetCRMState,
  sendReminder,
} from "../lib/crm-store";

describe("CRM local workflow store", () => {
  beforeEach(() => {
    resetCRMState();
  });

  it("advances an open deal by one exact pipeline stage", () => {
    advanceDeal("deal-northstar");

    const deal = getCRMState().deals.find((item) => item.id === "deal-northstar");
    expect(deal?.stage).toBe("Won");
    expect(deal?.updatedAt).toBe("Updated just now");
  });

  it("completes a task without removing its audit-visible record", () => {
    completeTask("task-agenda");

    const task = getCRMState().tasks.find((item) => item.id === "task-agenda");
    expect(task).toMatchObject({ status: "complete", dueLabel: "Completed just now" });
    expect(getCRMState().tasks).toHaveLength(3);
  });

  it("records a sent reminder and clears its associated overdue task", () => {
    sendReminder("contact-maya");

    const contact = getCRMState().contacts.find((item) => item.id === "contact-maya");
    const task = getCRMState().tasks.find((item) => item.id === "task-follow-up");
    const reviewedRun = getCRMState().runs.find((item) => item.id === "run-1");

    expect(contact?.reminders[0]?.label).toBe("Reminder sent · Today");
    expect(task).toMatchObject({ status: "today", dueLabel: "Reminder sent today" });
    expect(reviewedRun?.status).toBe("succeeded");
  });

  it("acknowledges an automation run while retaining the audit detail", () => {
    acknowledgeRun("run-1");

    const run = getCRMState().runs.find((item) => item.id === "run-1");
    expect(run).toMatchObject({ status: "acknowledged", timestamp: "Acknowledged just now" });
    expect(run?.detail).toContain("acknowledged");
  });
});
