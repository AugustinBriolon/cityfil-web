import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createAreaRepository, pruneConnectorWaysSql, type AreaImport } from "@/server/repositories/area-repository";

import { createTestDatabase } from "./test-database";

const testDatabase = createTestDatabase();
const { database } = testDatabase;
const areas = createAreaRepository(database);

const line = (latitude: number) => [
  [2.001, latitude],
  [2.009, latitude],
];
const city: AreaImport = {
  osmRelationId: 2001,
  name: "Sidewalkville",
  adminLevel: 8,
  boundaryLines: [
    [
      [2.0, 48.0],
      [2.01, 48.0],
      [2.01, 48.01],
      [2.0, 48.01],
      [2.0, 48.0],
    ],
  ],
  streets: [
    { osmWayId: 1, name: "Main Street", highway: "residential", coordinates: line(48.005) },
    { osmWayId: 2, name: null, highway: "footway", countsForCoverage: false, coordinates: line(48.0051) },
    { osmWayId: 3, name: null, highway: "footway", countsForCoverage: false, coordinates: line(48.008) },
  ],
};

async function waysLeft() {
  const rows = await database.$client`
    SELECT DISTINCT osm_way_id::int AS id FROM street_segments WHERE area_id = ${city.osmRelationId} ORDER BY id
  `;
  return rows.map((row) => row.id);
}

describe("pruning duplicate footway connectors", () => {
  beforeEach(() => testDatabase.reset());
  afterAll(() => testDatabase.close());

  it("drops the listed connectors only, never a street that counts, and leaves the street length alone", async () => {
    const { streetLengthMeters } = await areas.replaceArea(city);

    // Way 1 is listed too: a street that counts must survive whatever Overpass says.
    const deleted = await database.execute(pruneConnectorWaysSql(city.osmRelationId, [1, 2]));

    expect(deleted.count).toBeGreaterThan(0);
    await expect(waysLeft()).resolves.toEqual([1, 3]);
    const [area] = await database.$client`
      SELECT street_length_meters FROM areas WHERE osm_relation_id = ${city.osmRelationId}
    `;
    expect(area?.street_length_meters).toBe(streetLengthMeters);
  });

  it("deletes nothing for an empty list or another city's ways", async () => {
    await areas.replaceArea(city);
    await expect(database.execute(pruneConnectorWaysSql(city.osmRelationId, []))).resolves.toMatchObject({ count: 0 });
    await expect(database.execute(pruneConnectorWaysSql(9999, [2, 3]))).resolves.toMatchObject({ count: 0 });
    await expect(waysLeft()).resolves.toEqual([1, 2, 3]);
  });
});
