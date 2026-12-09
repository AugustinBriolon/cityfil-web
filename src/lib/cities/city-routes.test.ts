import { describe, expect, it } from "vitest";

import { parseRouteSegment, routeMapPath, routeSegment, toMapPoint } from "./city-routes";

describe("city routes", () => {
  it("names each loop length and reads it back", () => {
    expect(routeSegment(10)).toBe("parcours-10-km");
    expect(parseRouteSegment("parcours-10-km")).toBe(10);
    expect(parseRouteSegment("parcours-12-km")).toBeNull();
    expect(parseRouteSegment("carte")).toBeNull();
  });

  it("projects like PostGIS Web Mercator, y downwards", () => {
    const [x, y] = toMapPoint([2.3522, 48.8566]);
    expect(x).toBeCloseTo(261_845.7, 0);
    expect(y).toBeCloseTo(-6_250_564.3, 0);
  });

  it("draws a route as one path in whole metres", () => {
    expect(
      routeMapPath([
        [0, 0],
        [0.001, 0],
      ]),
    ).toBe("M0 0 L111 0");
  });
});
