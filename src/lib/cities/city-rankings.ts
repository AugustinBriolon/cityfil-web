import { communityShare, MIN_RUNNERS_FOR_COMMUNITY_DETAIL } from "./city-page-model";

type RankedCity = { slug: string; name: string; streetLengthMeters: number; streetCount: number; runnerCount: number };

export type CityRankings<City extends RankedCity> = {
  /** Share of the city its runners have run together; only cities with enough runners to blur any one of them. */
  mostRun: Array<{ city: City; share: number }>;
  largest: City[];
  mostRunners: City[];
};

/** The three tables of the city rankings page, each cut to `limit` rows. */
export function buildCityRankings<City extends RankedCity>(
  cities: readonly City[],
  coveredMeters: ReadonlyMap<string, number>,
  limit: number,
): CityRankings<City> {
  const mostRun = cities
    .filter((city) => city.runnerCount >= MIN_RUNNERS_FOR_COMMUNITY_DETAIL)
    .map((city) => ({ city, share: communityShare(city, coveredMeters.get(city.slug) ?? 0) ?? 0 }))
    .sort((a, b) => b.share - a.share || a.city.name.localeCompare(b.city.name, "fr"))
    .slice(0, limit);
  const by = (key: "streetLengthMeters" | "runnerCount") =>
    [...cities]
      .filter((city) => city[key] > 0)
      .sort((a, b) => b[key] - a[key] || a.name.localeCompare(b.name, "fr"))
      .slice(0, limit);
  return { mostRun, largest: by("streetLengthMeters"), mostRunners: by("runnerCount") };
}
