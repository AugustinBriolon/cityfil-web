import { describe, expect, it, vi } from "vitest";

import type { ReverseGeocodeOutcome } from "@/server/osm/nominatim-client";

import { findCityAt, linkCityHere } from "./city-here";

const position = { lng: 4.8357, lat: 45.764 };
const lyon = { osmRelationId: 120965, name: "Lyon", pointCount: 1 };

function harness({
  imported = [] as (typeof lyon)[],
  catalog = [] as (typeof lyon)[],
  geocoded = { kind: "miss" } as ReverseGeocodeOutcome,
  work = 0,
} = {}) {
  return {
    areas: { findAreasContainingPoints: vi.fn(async () => imported) },
    catalog: { findContainingPoints: vi.fn(async () => catalog) },
    nominatim: { reverseGeocode: vi.fn(async () => geocoded) },
    userCities: { upsertMany: vi.fn(async () => {}) },
    importQueue: {
      countWorkForUser: vi.fn(async () => work),
      enqueueMissing: vi.fn(async (cities: unknown[], limit?: number) => Math.min(cities.length, limit ?? Infinity)),
    },
  };
}

describe("linkCityHere", () => {
  it("links a city someone already imported without queueing or geocoding", async () => {
    const deps = harness({ imported: [lyon] });

    const outcome = await linkCityHere(deps, "user-1", position);

    expect(outcome).toEqual({ kind: "linked", osmRelationId: 120965, name: "Lyon", queued: false });
    expect(deps.userCities.upsertMany).toHaveBeenCalledWith("user-1", [{ osmRelationId: 120965, name: "Lyon" }]);
    expect(deps.importQueue.enqueueMissing).not.toHaveBeenCalled();
    expect(deps.nominatim.reverseGeocode).not.toHaveBeenCalled();
  });

  it("queues a catalog city ahead of background imports", async () => {
    const deps = harness({ catalog: [lyon] });

    const outcome = await linkCityHere(deps, "user-1", position);

    expect(outcome).toMatchObject({ kind: "linked", queued: true });
    expect(deps.importQueue.enqueueMissing).toHaveBeenCalledWith(
      [{ osmRelationId: 120965, name: "Lyon", priority: 100 }],
      3,
    );
    expect(deps.nominatim.reverseGeocode).not.toHaveBeenCalled();
  });

  it("falls back to Nominatim and still links when the import budget is spent", async () => {
    const deps = harness({
      geocoded: { kind: "hit", result: { osmRelationId: 120965, name: "Lyon", adminLevel: 8 } },
      work: 3,
    });

    const outcome = await linkCityHere(deps, "user-1", position);

    expect(deps.nominatim.reverseGeocode).toHaveBeenCalledWith(45.764, 4.8357);
    expect(deps.userCities.upsertMany).toHaveBeenCalled();
    expect(outcome).toMatchObject({ kind: "linked", queued: false });
  });

  it("reports no city, or a retry, without linking anything", async () => {
    const none = harness();
    expect(await linkCityHere(none, "user-1", position)).toEqual({ kind: "none" });

    const busy = harness({ geocoded: { kind: "retryable" } });
    expect(await linkCityHere(busy, "user-1", position)).toEqual({ kind: "retry" });
    expect(busy.userCities.upsertMany).not.toHaveBeenCalled();
  });
});

describe("findCityAt", () => {
  it("names the city without linking it or queueing its streets", async () => {
    const deps = harness({ catalog: [lyon] });

    expect(await findCityAt(deps, position)).toEqual({
      kind: "found",
      osmRelationId: 120965,
      name: "Lyon",
      imported: false,
    });
    expect(deps.userCities.upsertMany).not.toHaveBeenCalled();
    expect(deps.importQueue.enqueueMissing).not.toHaveBeenCalled();
  });

  it("says when the streets are already imported", async () => {
    expect(await findCityAt(harness({ imported: [lyon] }), position)).toMatchObject({ imported: true });
  });
});
