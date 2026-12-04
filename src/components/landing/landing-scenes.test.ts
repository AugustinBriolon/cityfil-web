import { describe, expect, it } from "vitest";

import { landingCopy } from "./landing-copy";
import { routeShift, SCENES, TOTAL_RUNS } from "./landing-scenes";
import { heroStreets } from "./hero-streets";

describe("landing scenes", () => {
  it("has a map state for the hero and for every block of words", () => {
    expect(Object.keys(SCENES)).toEqual(["hero", ...landingCopy.en.scenes.map((scene) => scene.id)]);
  });

  it("counts the runs the map really has", () => {
    expect(heroStreets.runs).toHaveLength(TOTAL_RUNS);
  });

  it("opens on a few runs and shows one thing at a time over the map", () => {
    expect(SCENES.hero.runs).toBeLessThan(TOTAL_RUNS);
    expect(SCENES.hero.overlays).toEqual([]);
    for (const scene of Object.values(SCENES)) expect(scene.overlays.length).toBeLessThanOrEqual(1);
  });

  it("draws the route from the moment it is planned until it has been run", () => {
    expect(["route", "web", "phone"].map((id) => SCENES[id as "route"].route)).toEqual([true, true, true]);
    expect(SCENES.coverage.route).toBe(false);
    expect(SCENES.rivals.route).toBe(false);
  });

  it("does not move a map whose route is already where it should be", () => {
    const map = { width: 1000, height: 500, focus: [50, 50] as const };
    expect(routeShift({ width: 1000, height: 500 }, map, { x: 500, y: 250 })).toEqual({ x: 0, y: 0 });
  });

  it("brings the route to the frame on a tall screen, where the map is cropped at the sides", () => {
    // A 1000x500 map covering a 400x800 stage is scaled 1.6 and loses 600 px on each side.
    const map = { width: 1000, height: 500, focus: [63, 43] as const };
    const shift = routeShift({ width: 400, height: 800 }, map, { x: 200, y: 240 });
    expect(shift.x).toBeCloseTo(200 - (-600 + 0.63 * 1600));
    expect(shift.y).toBeCloseTo(240 - 0.43 * 800);
  });
});
