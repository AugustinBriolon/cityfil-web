/** Cities whose pages and loops are prepared every night: the largest street networks, slowest to plan. */
export const WARMED_CITIES = 60;

/** The largest cities first, cut to {@link WARMED_CITIES}. */
export function citiesToWarm<City extends { slug: string; streetLengthMeters: number; indexable: boolean }>(
  cities: readonly City[],
): City[] {
  return cities
    .filter((city) => city.indexable)
    .sort((a, b) => b.streetLengthMeters - a.streetLengthMeters)
    .slice(0, WARMED_CITIES);
}
