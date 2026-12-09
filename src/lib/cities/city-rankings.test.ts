import { describe, expect, it } from "vitest";

import { buildCityRankings } from "./city-rankings";

const city = (slug: string, km: number, runnerCount: number) => ({
  slug,
  name: slug,
  streetLengthMeters: km * 1000,
  streetCount: 100,
  runnerCount,
});

describe("buildCityRankings", () => {
  const cities = [city("paris", 1531, 8), city("colombes", 111, 6), city("nanterre", 150, 2)];
  const covered = new Map([
    ["paris", 558_000],
    ["colombes", 60_000],
    ["nanterre", 140_000],
  ]);

  it("ranks community shares only where five runners or more share them", () => {
    const { mostRun } = buildCityRankings(cities, covered, 10);
    expect(mostRun.map(({ city: { slug }, share }) => [slug, Math.round(share * 100)])).toEqual([
      ["colombes", 54],
      ["paris", 36],
    ]);
  });

  it("ranks street length and runners, cut to the limit", () => {
    const { largest, mostRunners } = buildCityRankings(cities, covered, 2);
    expect(largest.map(({ slug }) => slug)).toEqual(["paris", "nanterre"]);
    expect(mostRunners.map(({ slug }) => slug)).toEqual(["paris", "colombes"]);
  });
});
