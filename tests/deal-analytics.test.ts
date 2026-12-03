import { describe, expect, it } from "vitest";

import { filterDealsByDateRange, getActivityVolumeByDay, getDealStageAnalytics } from "../lib/deal-analytics";

describe("getDealStageAnalytics", () => {
  it("calculates visible stage carry-through and closed-deal win rate from CRM deals", () => {
    const analytics = getDealStageAnalytics([
      { stage: "New Lead" }, { stage: "Contacted" }, { stage: "Contacted" }, { stage: "Qualified" },
      { stage: "Proposal Sent" }, { stage: "Won" }, { stage: "Lost" },
    ]);

    expect(analytics.stageCounts).toEqual([
      { stage: "New Lead", count: 1 }, { stage: "Contacted", count: 2 },
      { stage: "Qualified", count: 1 }, { stage: "Proposal Sent", count: 1 },
    ]);
    expect(analytics.transitions[0]).toMatchObject({ label: "New Lead → Contacted", entered: 6, progressed: 5, rate: 83 });
    expect(analytics.winRate).toBe(50);
    expect(analytics.bestTransition?.label).toBe("New Lead → Contacted");
  });

  it("returns zero rather than an invalid percentage when no qualifying deals exist", () => {
    const analytics = getDealStageAnalytics([]);
    expect(analytics.winRate).toBe(0);
    expect(analytics.transitions.every((transition) => transition.rate === 0)).toBe(true);
  });

  it("filters dated deal records and returns zero-filled activity days", () => {
    const deals = [
      { stage: "New Lead" as const, updatedAt: "2026-08-01T10:00:00.000Z" },
      { stage: "Won" as const, updatedAt: "2026-08-10T10:00:00.000Z" },
    ];
    expect(filterDealsByDateRange(deals, new Date("2026-08-09"), new Date("2026-08-11"))).toHaveLength(1);
    expect(getActivityVolumeByDay([{ createdAt: new Date("2026-08-10T09:00:00.000Z") }], new Date("2026-08-09"), new Date("2026-08-11"))).toEqual([
      { date: "2026-08-09", count: 0 },
      { date: "2026-08-10", count: 1 },
      { date: "2026-08-11", count: 0 },
    ]);
  });
});
