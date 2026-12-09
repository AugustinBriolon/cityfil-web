import { describe, expect, it } from "vitest";

import { citiesToWarm, WARMED_CITIES } from "./warm-up";

describe("citiesToWarm", () => {
  it("prepares the largest indexed cities first, no more than the nightly budget", () => {
    const cities = Array.from({ length: WARMED_CITIES + 5 }, (_, index) => ({
      slug: `city-${index}`,
      streetLengthMeters: index * 1000,
      indexable: index !== WARMED_CITIES + 4,
    }));
    const warmed = citiesToWarm(cities);
    expect(warmed).toHaveLength(WARMED_CITIES);
    expect(warmed[0]!.slug).toBe(`city-${WARMED_CITIES + 3}`);
    expect(warmed.some((city) => !city.indexable)).toBe(false);
  });
});
