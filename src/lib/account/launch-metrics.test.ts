import { describe, expect, it } from "vitest";

import { launchMetrics, type LaunchCohortEntry } from "./launch-metrics";

const now = new Date("2026-11-29T12:00:00Z");

function daysAgo(days: number): Date {
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

function runner(joinedDaysAgo: number, ranDaysAgo: number[] = [], runCount = ranDaysAgo.length): LaunchCohortEntry {
  return { joinedAt: daysAgo(joinedDaysAgo), runCount, runDatesSinceJoining: ranDaysAgo.map(daysAgo) };
}

describe("launchMetrics", () => {
  it("returns empty counts for no runners", () => {
    const metrics = launchMetrics([], now);

    expect(metrics.signupsLast7Days).toBe(0);
    expect(metrics.week1).toEqual({ ran: 0, eligible: 0 });
    expect(metrics.weeks).toHaveLength(8);
  });

  it("counts sign-ups and active runners per rolling week, newest first", () => {
    const metrics = launchMetrics([runner(2, [1]), runner(10, [9, 3]), runner(20, [])], now);

    expect(metrics.signupsLast7Days).toBe(1);
    expect(metrics.weeks.slice(0, 3)).toEqual([
      { start: daysAgo(7), signups: 1, activeRunners: 2 },
      { start: daysAgo(14), signups: 1, activeRunners: 1 },
      { start: daysAgo(21), signups: 1, activeRunners: 0 },
    ]);
  });

  it("only measures week 1 for runners who joined at least 7 days ago", () => {
    const metrics = launchMetrics([runner(3, [1]), runner(10, [8]), runner(10, [1])], now);

    // The 3-day-old runner is too young; the last one ran on day 9, outside week 1.
    expect(metrics.week1).toEqual({ ran: 1, eligible: 2 });
  });

  it("counts week 5 as a run between day 28 and day 35 after joining", () => {
    const metrics = launchMetrics([runner(40, [10]), runner(40, [4]), runner(30, [1])], now);

    // Joined 40 days ago: day 28–35 is 12 to 5 days ago. The 30-day-old runner is not eligible yet.
    expect(metrics.week5).toEqual({ ran: 1, eligible: 2 });
  });

  it("counts an import as working when any run came in, history included", () => {
    const metrics = launchMetrics([runner(5, [], 12), runner(5, [], 0)], now);

    expect(metrics.imported).toEqual({ ran: 1, eligible: 2 });
  });
});
