import { sql } from "drizzle-orm";

import { COVERAGE_RULES, type CoverageRules } from "@/server/coverage/coverage-rules";
import type { Database } from "@/server/db/client";
import { CREDITED_SEGMENTS_SQL } from "@/server/repositories/coverage-repository";

/** A city as its public page shows it: figures only, never a runner's own streets. */
export type PublicCity = {
  areaId: number;
  slug: string;
  name: string;
  inseeCode: string | null;
  countryCode: string | null;
  streetLengthMeters: number;
  /** Distinct named streets that count for coverage. */
  streetCount: number;
  /** Runners with the city on their profile. */
  runnerCount: number;
  updatedAt: Date;
};

export type PublicStreet = { name: string; lengthMeters: number };
export type CityNeighbour = { slug: string; name: string };
/** The city's streets as one SVG path in Web Mercator metres, with the box that frames it. */
export type CityStreetMap = { path: string; viewBox: string };

/** Read-only queries behind the public city pages (ADR 0037). Nothing here takes a user id. */
export type PublicCityRepository = {
  /** Every city with a page: imported, with a slug. */
  listCities: () => Promise<PublicCity[]>;
  findBySlug: (slug: string) => Promise<PublicCity | null>;
  /** Street length run at least once by any runner of the city, counted like the city rankings. */
  communityCoveredMeters: (areaId: number) => Promise<number>;
  /** Longest named streets, optionally only those no runner of the city has run. */
  listLongestStreets: (areaId: number, options: { neverRun: boolean; limit: number }) => Promise<PublicStreet[]>;
  /** Cities with a page whose boundary meets this one. */
  listNeighbours: (areaId: number, limit: number) => Promise<CityNeighbour[]>;
  streetMap: (areaId: number) => Promise<CityStreetMap | null>;
};

type CityRow = {
  area_id: number;
  slug: string;
  name: string;
  insee_code: string | null;
  country_code: string | null;
  street_length_meters: number;
  street_count: number;
  runner_count: number;
  updated_at: Date | string;
};

const toPublicCity = (row: CityRow): PublicCity => ({
  areaId: Number(row.area_id),
  slug: row.slug,
  name: row.name,
  inseeCode: row.insee_code,
  countryCode: row.country_code,
  streetLengthMeters: Number(row.street_length_meters),
  streetCount: Number(row.street_count),
  runnerCount: Number(row.runner_count),
  updatedAt: new Date(row.updated_at),
});

const citySelect = (where: ReturnType<typeof sql>) => sql`
  SELECT area.osm_relation_id::float8 AS area_id, area.slug, area.name, area.insee_code, area.country_code,
         area.street_length_meters, area.updated_at,
         (SELECT count(DISTINCT segment.name) FROM street_segments AS segment
          WHERE segment.area_id = area.osm_relation_id AND segment.counts_for_coverage
            AND segment.name IS NOT NULL)::int AS street_count,
         (SELECT count(*) FROM user_cities WHERE user_cities.osm_relation_id = area.osm_relation_id)::int AS runner_count
  FROM areas AS area
  WHERE area.slug IS NOT NULL AND area.street_length_meters > 0 AND ${where}
  ORDER BY area.name
`;

export function createPublicCityRepository(
  database: Database,
  rules: Pick<CoverageRules, "minCoveredShare"> = COVERAGE_RULES,
): PublicCityRepository {
  /** Segments of the city run by one of its runners, with the share that puts them on the map. */
  const coveredSegmentIds = (areaId: number) => sql`
    SELECT DISTINCT covered.segment_id
    FROM ${CREDITED_SEGMENTS_SQL} AS covered
    JOIN street_segments AS segment ON segment.id = covered.segment_id
    JOIN activities ON activities.strava_activity_id = covered.activity_id
    JOIN user_cities ON user_cities.user_id = activities.user_id AND user_cities.osm_relation_id = segment.area_id
    WHERE segment.area_id = ${areaId} AND segment.counts_for_coverage
      AND covered.covered_share >= ${rules.minCoveredShare}
  `;

  return {
    async listCities() {
      const rows = await database.execute<CityRow>(citySelect(sql`TRUE`));
      return rows.map(toPublicCity);
    },

    async findBySlug(slug) {
      const [row] = await database.execute<CityRow>(citySelect(sql`area.slug = ${slug}`));
      return row ? toPublicCity(row) : null;
    },

    async communityCoveredMeters(areaId) {
      const [row] = await database.execute<{ meters: number }>(sql`
        SELECT coalesce(sum(segment.length_meters), 0)::float8 AS meters
        FROM street_segments AS segment
        JOIN (${coveredSegmentIds(areaId)}) AS covered ON covered.segment_id = segment.id
      `);
      return Number(row?.meters ?? 0);
    },

    async listLongestStreets(areaId, { neverRun, limit }) {
      const rows = await database.execute<{ name: string; length_meters: number }>(sql`
        WITH covered AS MATERIALIZED (${coveredSegmentIds(areaId)})
        SELECT segment.name, sum(segment.length_meters)::float8 AS length_meters
        FROM street_segments AS segment
        LEFT JOIN covered ON covered.segment_id = segment.id
        WHERE segment.area_id = ${areaId} AND segment.counts_for_coverage AND segment.name IS NOT NULL
        GROUP BY segment.name
        HAVING ${neverRun ? sql`count(covered.segment_id) = 0` : sql`TRUE`}
        ORDER BY length_meters DESC, segment.name
        LIMIT ${limit}
      `);
      return rows.map((row) => ({ name: row.name, lengthMeters: Number(row.length_meters) }));
    },

    async listNeighbours(areaId, limit) {
      const rows = await database.execute<{ slug: string; name: string }>(sql`
        SELECT other.slug, other.name
        FROM areas AS area
        JOIN areas AS other
          ON other.osm_relation_id <> area.osm_relation_id
         AND other.slug IS NOT NULL AND other.street_length_meters > 0
         AND ST_Intersects(other.boundary, area.boundary)
        WHERE area.osm_relation_id = ${areaId}
        ORDER BY other.name
        LIMIT ${limit}
      `);
      return rows.map((row) => ({ slug: row.slug, name: row.name }));
    },

    async streetMap(areaId) {
      // Web Mercator keeps the city's proportions; ~4 m simplification and relative, whole-metre moves keep the
      // file small. ST_AsSVG writes y downwards (negated), hence the box starting at -ymax.
      const [row] = await database.execute<{ path: string | null; x: number; y: number; w: number; h: number }>(sql`
        WITH city AS (
          SELECT ST_Simplify(ST_Transform(ST_LineMerge(ST_Collect(path)), 3857), 4) AS geom
          FROM street_segments
          WHERE area_id = ${areaId} AND counts_for_coverage
        )
        SELECT ST_AsSVG(geom, 1, 0) AS path, ST_XMin(geom)::float8 AS x, ST_YMax(geom)::float8 AS y,
               (ST_XMax(geom) - ST_XMin(geom))::float8 AS w, (ST_YMax(geom) - ST_YMin(geom))::float8 AS h
        FROM city
      `);
      if (!row?.path) return null;
      const box = [row.x, -row.y, row.w, row.h].map((value) => Math.round(Number(value)));
      return { path: row.path, viewBox: box.join(" ") };
    },
  };
}
