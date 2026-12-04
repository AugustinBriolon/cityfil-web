import { describe, expect, it } from "vitest";

import { nearestPlannableCity } from "./nearest-city";
import type { CityCoverage } from "./street-coverage";

function city(areaId: number, bounds: CityCoverage["bounds"], status: CityCoverage["status"] = "ready"): CityCoverage {
  return {
    areaId,
    name: `City ${areaId}`,
    status,
    coveredMeters: 0,
    strictCoveredMeters: 0,
    totalMeters: 1000,
    bounds,
  };
}

const colombes = city(1, [
  [2.22, 48.9],
  [2.27, 48.94],
]);
const montreuil = city(2, [
  [2.42, 48.85],
  [2.47, 48.88],
]);

describe("nearestPlannableCity", () => {
  it("picks the city the runner stands in", () => {
    expect(nearestPlannableCity([montreuil, colombes], [2.25, 48.92])).toBe(colombes);
  });

  it("falls back to the closest city within reach", () => {
    expect(nearestPlannableCity([colombes, montreuil], [2.4, 48.86])).toBe(montreuil);
  });

  it("ignores a city whose streets are not ready", () => {
    const importing = city(3, montreuil.bounds, "pending");
    expect(nearestPlannableCity([importing, colombes], [2.44, 48.86])).toBe(colombes);
  });

  it("keeps nothing when every city is far away", () => {
    expect(nearestPlannableCity([colombes, montreuil], [5.37, 43.3])).toBeNull();
  });
});
