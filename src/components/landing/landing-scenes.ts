import type { LandingScene } from "./landing-copy";

export type SceneId = "hero" | LandingScene["id"];
export type StageOverlay = "counter" | "left" | "route-card" | "browser" | "phone" | "podium";

/** What the map looks like at one moment of the story. Numbers only, so the motion code just tweens toward them. */
export type SceneState = {
  /** How many of the map's runs are drawn. */
  runs: number;
  /** Opacity of the streets not run yet. */
  streets: number;
  /** Whether the planned route is drawn. */
  route: boolean;
  /** Zoom on the map; above 1 it closes in on the planned route. */
  zoom: number;
  overlays: StageOverlay[];
};

export const TOTAL_RUNS = 9;
/** The share the counter reaches once every run is on the map. */
export const SHOWN_SHARE = 34;

/**
 * The story, in order: a few runs, then all of them and what they amount to, then what is left, the route through
 * it, that route planned on the web, run from the phone, and the podium it earns.
 */
export const SCENES: Record<SceneId, SceneState> = {
  hero: { runs: 3, streets: 0.4, route: false, zoom: 1.08, overlays: [] },
  coverage: { runs: TOTAL_RUNS, streets: 0.25, route: false, zoom: 1, overlays: ["counter"] },
  remaining: { runs: TOTAL_RUNS, streets: 0.95, route: false, zoom: 1, overlays: ["left"] },
  route: { runs: TOTAL_RUNS, streets: 0.5, route: true, zoom: 1.7, overlays: ["route-card"] },
  web: { runs: TOTAL_RUNS, streets: 0.5, route: true, zoom: 1.25, overlays: ["browser"] },
  // The phone shows the app's own screen; the map behind it steps back.
  phone: { runs: TOTAL_RUNS, streets: 0.3, route: true, zoom: 1.25, overlays: ["phone"] },
  rivals: { runs: TOTAL_RUNS, streets: 0.15, route: false, zoom: 1, overlays: ["podium"] },
};

/**
 * How far to move the map so the planned route sits at `target` (a point of the stage, in pixels). The map covers
 * the stage as an image set to "cover" does, so its focus point is found the same way: scale to fill, centre, crop.
 */
export function routeShift(
  stage: { width: number; height: number },
  map: { width: number; height: number; focus: readonly [number, number] },
  target: { x: number; y: number },
): { x: number; y: number } {
  const scale = Math.max(stage.width / map.width, stage.height / map.height);
  const focusX = (stage.width - map.width * scale) / 2 + (map.focus[0] / 100) * map.width * scale;
  const focusY = (stage.height - map.height * scale) / 2 + (map.focus[1] / 100) * map.height * scale;
  return { x: target.x - focusX, y: target.y - focusY };
}
