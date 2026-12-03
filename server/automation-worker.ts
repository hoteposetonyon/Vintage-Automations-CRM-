import { processCRMJobQueue, processDueCRMAutomationSchedules, processDueSocialApprovalReminders, processDueSocialPostSchedules, processSocialReportingFreshness } from "./db";

let workerTimer: ReturnType<typeof setInterval> | null = null;
let workerBusy = false;

async function runQueueSweep() {
  if (workerBusy) return;
  workerBusy = true;
  try {
    const schedules = await processDueCRMAutomationSchedules(12);
    const socialSchedules = await processDueSocialPostSchedules(12);
    const socialReminders = await processDueSocialApprovalReminders(24);
    const reportingFreshness = await processSocialReportingFreshness(24);
    const result = await processCRMJobQueue(12);
    if (result.processed > 0 || schedules.scheduled > 0 || socialSchedules.queued > 0 || socialReminders.due > 0 || reportingFreshness.stale > 0) {
      console.info("[automation-worker] queue sweep", { ...result, ...schedules, socialQueued: socialSchedules.queued, socialRemindersDue: socialReminders.due, reportingStale: reportingFreshness.stale });
    }
  } catch (error) {
    console.error("[automation-worker] queue sweep failed", error);
  } finally {
    workerBusy = false;
  }
}

/**
 * The reserved deployment keeps this single process available 24/7. The worker is idempotent,
 * so the same code remains safe on development and request-scaled environments.
 */
export function startAutomationWorker() {
  if (workerTimer) return;
  void runQueueSweep();
  workerTimer = setInterval(() => void runQueueSweep(), 30_000);
  console.info("[automation-worker] started with a 30-second queue sweep");
}
