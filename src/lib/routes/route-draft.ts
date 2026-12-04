import type { LngLatBounds } from "@/lib/runs/run-geojson";

import type { NewSavedRoute, SavedRoutePlan } from "./saved-route";

/** Running pace used to tell how long a route takes, as the phone does: 6 minutes a kilometre. */
const SECONDS_PER_KILOMETER = 360;

export function routeKilometers(pathMeters: number): string {
  return (pathMeters / 1000).toFixed(1);
}

export function routeMinutes(pathMeters: number): number {
  return Math.round(((pathMeters / 1000) * SECONDS_PER_KILOMETER) / 60);
}

/** The name a route gets until the runner types one: where it is and how long. */
export function defaultRouteName(cityName: string, pathMeters: number): string {
  return `${cityName} · ${routeKilometers(pathMeters)} km`;
}

/** A fresh plan in the shape it is saved in. */
export function toRouteDraft(
  city: { areaId: number; name: string },
  plan: { streets: unknown; maneuvers?: unknown; pathMeters: number; targetMeters: number },
  estimatedShareGain: number,
  loop: boolean,
): NewSavedRoute {
  const pathMeters = Math.max(1, Math.round(plan.pathMeters));
  return {
    areaId: city.areaId,
    cityName: city.name,
    name: defaultRouteName(city.name, pathMeters),
    pathMeters,
    targetMeters: Math.round(plan.targetMeters),
    shareGain: estimatedShareGain,
    loop,
    plan: { streets: plan.streets, maneuvers: plan.maneuvers } as SavedRoutePlan,
  };
}

/** Every point of the route, in order, whatever the geometry type of each street. */
function routePoints(plan: SavedRoutePlan): [number, number][] {
  return plan.streets.features.flatMap(({ geometry }) =>
    geometry.type === "LineString" ? geometry.coordinates : geometry.coordinates.flat(),
  );
}

/** The box the camera fits to show the whole route; null for a route without points. */
export function routeBounds(plan: SavedRoutePlan): LngLatBounds | null {
  const points = routePoints(plan);
  if (points.length === 0) return null;
  const lngs = points.map(([lng]) => lng);
  const lats = points.map(([, lat]) => lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}
