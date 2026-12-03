export type AutomationCondition = { field: string; operator: "equals" | "not_equals" | "contains" | "exists"; value?: string };

/** Computes the next supported schedule instant without relying on a process-local timer. */
export function getNextAutomationSchedule(cronExpression?: string, now = new Date()) {
  if (!cronExpression) return null;
  const everyMinutes = cronExpression.match(/^\*\/(\d{1,2}) \* \* \* \*$/);
  if (everyMinutes) return new Date(now.getTime() + Math.max(1, Number(everyMinutes[1])) * 60_000);
  if (cronExpression === "0 * * * *") return new Date(now.getTime() + 60 * 60_000);
  if (/^0 \d{1,2} \* \* \*$/.test(cronExpression)) return new Date(now.getTime() + 24 * 60 * 60_000);
  return new Date(now.getTime() + 60 * 60_000);
}

/** Applies a deterministic all-conditions-must-match policy to a CRM event snapshot. */
export function matchesAutomationConditions(conditions: AutomationCondition[], snapshot: Record<string, unknown>) {
  return conditions.every((condition) => {
    const raw = snapshot[condition.field];
    const actual = Array.isArray(raw) ? raw.join(", ") : raw === undefined || raw === null ? "" : String(raw);
    const expected = condition.value ?? "";
    if (condition.operator === "exists") return Boolean(actual);
    if (condition.operator === "equals") return actual.toLowerCase() === expected.toLowerCase();
    if (condition.operator === "not_equals") return actual.toLowerCase() !== expected.toLowerCase();
    return actual.toLowerCase().includes(expected.toLowerCase());
  });
}
