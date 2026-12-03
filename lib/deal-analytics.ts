export const ANALYTICS_STAGES = ["New Lead", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"] as const;
export type AnalyticsStage = (typeof ANALYTICS_STAGES)[number];

type DealLike = { stage: AnalyticsStage; value?: number; createdAt?: Date | string; updatedAt?: Date | string };

export type StageTransition = {
  from: AnalyticsStage;
  to: AnalyticsStage;
  label: string;
  rate: number;
  entered: number;
  progressed: number;
};

export function getDealStageAnalytics(deals: DealLike[]) {
  const activeStages = ANALYTICS_STAGES.slice(0, 4);
  const visibleDeals = deals.filter((deal) => deal.stage !== "Lost");
  const stageCounts = activeStages.map((stage) => ({ stage, count: deals.filter((deal) => deal.stage === stage).length }));
  const transitions = activeStages.slice(0, -1).map((from, index) => {
    const to = activeStages[index + 1];
    const entered = visibleDeals.filter((deal) => ANALYTICS_STAGES.indexOf(deal.stage) >= index).length;
    const progressed = visibleDeals.filter((deal) => ANALYTICS_STAGES.indexOf(deal.stage) >= index + 1).length;
    return { from, to, label: `${from} → ${to}`, rate: entered ? Math.round((progressed / entered) * 100) : 0, entered, progressed };
  });
  const won = deals.filter((deal) => deal.stage === "Won").length;
  const lost = deals.filter((deal) => deal.stage === "Lost").length;
  const closed = won + lost;
  return {
    stageCounts,
    transitions,
    bestTransition: [...transitions].sort((a, b) => b.rate - a.rate)[0],
    won,
    lost,
    closed,
    winRate: closed ? Math.round((won / closed) * 100) : 0,
  };
}

export function filterDealsByDateRange(deals: DealLike[], startAt: Date, endAt: Date, field: "createdAt" | "updatedAt" = "updatedAt") {
  return deals.filter((deal) => {
    const value = deal[field];
    if (!value) return true;
    const timestamp = new Date(value).getTime();
    return timestamp >= startAt.getTime() && timestamp <= endAt.getTime();
  });
}

export function getActivityVolumeByDay(activities: Array<{ createdAt: Date }>, startAt: Date, endAt: Date) {
  const volumes = new Map<string, number>();
  const cursor = new Date(startAt);
  cursor.setHours(0, 0, 0, 0);
  const last = new Date(endAt);
  last.setHours(0, 0, 0, 0);
  while (cursor <= last) {
    const key = cursor.toISOString().slice(0, 10);
    volumes.set(key, 0);
    cursor.setDate(cursor.getDate() + 1);
  }
  for (const activity of activities) {
    const key = activity.createdAt.toISOString().slice(0, 10);
    if (volumes.has(key)) volumes.set(key, (volumes.get(key) ?? 0) + 1);
  }
  return [...volumes.entries()].map(([date, count]) => ({ date, count }));
}
