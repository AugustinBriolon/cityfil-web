import type { Position } from "geojson";

/** Loop lengths with a page per city: few enough for the cache to hold them all (ADR 0038). */
export const ROUTE_KILOMETRES = [5, 10, 15] as const;
export type RouteKilometres = (typeof ROUTE_KILOMETRES)[number];

/** "parcours-10-km" for a 10 km loop. */
export const routeSegment = (kilometres: RouteKilometres) => `parcours-${kilometres}-km`;

/** The loop length a page segment names, or null for anything else. */
export function parseRouteSegment(segment: string): RouteKilometres | null {
  const kilometres = Number(/^parcours-(\d+)-km$/.exec(segment)?.[1]);
  return ROUTE_KILOMETRES.find((candidate) => candidate === kilometres) ?? null;
}

const EARTH_RADIUS_METERS = 6_378_137;

/**
 * Longitude/latitude to the SVG coordinates of the street map: Web Mercator metres with y pointing down, the frame
 * PostGIS's `ST_AsSVG(ST_Transform(…, 3857))` draws the city's streets in.
 */
export function toMapPoint([longitude, latitude]: Position): [number, number] {
  const x = (EARTH_RADIUS_METERS * longitude! * Math.PI) / 180;
  const y = EARTH_RADIUS_METERS * Math.log(Math.tan(Math.PI / 4 + (latitude! * Math.PI) / 360));
  return [x, -y];
}

/** An SVG path for a route on the street map, in whole metres. */
export function routeMapPath(coordinates: readonly Position[]): string {
  return coordinates
    .map((position, index) => {
      const [x, y] = toMapPoint(position);
      return `${index === 0 ? "M" : "L"}${Math.round(x)} ${Math.round(y)}`;
    })
    .join(" ");
}
