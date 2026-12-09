import { describe, expect, it } from "vitest";

import { conquestSizeClass, earnedBadges, nextBadges, parseBadgeId, tierCount, type BadgeStats } from "./badges";

const none: BadgeStats = { uniqueMeters: 0, communesExplored: 0, season: null, completedCities: [] };
const ids = (stats: Partial<BadgeStats>) => earnedBadges({ ...none, ...stats }).map((badge) => badge.id);

describe("earnedBadges", () => {
  it("holds nothing before the first tier", () => {
    expect(ids({ uniqueMeters: 9_999, communesExplored: 4, season: { id: "2026-12", meters: 4_999 } })).toEqual([]);
  });

  it("holds every Explorer tier reached, from exactly the threshold", () => {
    expect(ids({ uniqueMeters: 100_000 })).toEqual(["explorer:10", "explorer:25", "explorer:50", "explorer:100"]);
    expect(ids({ uniqueMeters: 2_500_000 })).toHaveLength(8);
  });

  it("gives each month its own Season badges", () => {
    expect(ids({ season: { id: "2026-12", meters: 15_000 } })).toEqual(["season:2026-12:5", "season:2026-12:15"]);
    expect(ids({ season: { id: "2027-01", meters: 30_000 } })).toContain("season:2027-01:30");
  });

  it("counts explored communes", () => {
    expect(ids({ communesExplored: 25 })).toEqual(["communes:5", "communes:10", "communes:25"]);
  });

  it("gives one Conquest badge per finished city, tiered by the city's size", () => {
    const badges = earnedBadges({
      ...none,
      completedCities: [
        { areaId: 7, streetLengthMeters: 18_000 },
        { areaId: 9, streetLengthMeters: 2_117_000 },
      ],
    });
    expect(badges).toEqual([
      { id: "conquest:7", family: "conquest", tier: 0 },
      { id: "conquest:9", family: "conquest", tier: 3 },
    ]);
  });
});

describe("conquestSizeClass", () => {
  it("splits at 25, 100 and 400 km of streets", () => {
    expect([24_999, 25_000, 99_999, 100_000, 399_999, 400_000].map(conquestSizeClass)).toEqual([0, 1, 1, 2, 2, 3]);
  });
});

describe("parseBadgeId", () => {
  it("reads back every badge earnedBadges writes", () => {
    const stats: BadgeStats = {
      uniqueMeters: 2_500_000,
      communesExplored: 100,
      season: { id: "2026-12", meters: 30_000 },
      completedCities: [{ areaId: 7, streetLengthMeters: 18_000 }],
    };
    for (const badge of earnedBadges(stats)) {
      const parsed = parseBadgeId(badge.id);
      if (badge.family === "conquest") expect(parsed).toEqual({ family: "conquest", areaId: 7 });
      else expect(parsed).toMatchObject({ family: badge.family, tier: badge.tier });
    }
    expect(parseBadgeId("season:2026-12:15")).toEqual({ family: "season", tier: 1, seasonId: "2026-12" });
    expect(parseBadgeId("explorer:100")).toEqual({ family: "explorer", tier: 3, seasonId: null });
  });

  it.each(["", "explorer", "explorer:11", "season:15", "conquest:x", "conquest:-1", "trophy:1", "explorer:10:1"])(
    "rejects %j",
    (id) => {
      expect(parseBadgeId(id)).toBeNull();
    },
  );
});

describe("nextBadges", () => {
  it("gives the next tier of each family with the runner's value", () => {
    expect(nextBadges({ uniqueMeters: 60_000, communesExplored: 0, season: { id: "2026-12", meters: 4_400 } })).toEqual(
      [
        { family: "explorer", tier: 3, tierCount: 8, threshold: 100, value: 60 },
        { family: "season", tier: 0, tierCount: 3, threshold: 5, value: 4.4 },
        { family: "communes", tier: 0, tierCount: 5, threshold: 5, value: 0 },
      ],
    );
  });

  it("drops a family whose top tier is held, and starts the season at 0 before a run", () => {
    const next = nextBadges({ uniqueMeters: 2_500_000, communesExplored: 100, season: null });
    expect(next).toEqual([{ family: "season", tier: 0, tierCount: 3, threshold: 5, value: 0 }]);
  });
});

describe("tierCount", () => {
  it("counts each family's tiers, Conquest's size classes included", () => {
    expect(["explorer", "season", "communes", "conquest"].map((family) => tierCount(family as never))).toEqual([
      8, 3, 5, 4,
    ]);
  });
});
