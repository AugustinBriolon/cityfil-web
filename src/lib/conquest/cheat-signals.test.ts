import { describe, expect, it } from "vitest";

import { CHEAT_SIGNAL_LIMITS, describeCheatSignals } from "./cheat-signals";

const honest = { userId: "runner", tightTraceRuns: 0, maxWeeklyNewKm: 44.5, teleports: 0 };

describe("describeCheatSignals", () => {
  it("says nothing of the most a real runner did", () => {
    expect(describeCheatSignals(honest)).toEqual([]);
    expect(describeCheatSignals({ ...honest, maxWeeklyNewKm: CHEAT_SIGNAL_LIMITS.weeklyNewKm })).toEqual([]);
  });

  it("names each signal with its figure", () => {
    const signals = describeCheatSignals({ userId: "cheat", tightTraceRuns: 11, maxWeeklyNewKm: 120.4, teleports: 1 });

    expect(signals).toHaveLength(3);
    expect(signals[0]).toContain("11 runs traced within 1 m");
    expect(signals[1]).toContain("120 km of new streets in one week");
    expect(signals[2]).toContain("1 trip between two runs");
  });
});
