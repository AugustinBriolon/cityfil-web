import { describe, expect, it } from "vitest";

import { formatFacingPoint, nudgeSpin, pushSpin, SPIN, stepSpin, wheelPixels, wrapLongitude, type Spin } from "./spin";

/** Runs the model for `seconds` at `fps`, recording the globe's speed each frame. */
function run(start: Spin, seconds: number, fps = 60): { end: Spin; speeds: number[] } {
  let spin = start;
  const speeds: number[] = [];
  for (let frame = 0; frame < seconds * fps; frame += 1) {
    spin = stepSpin(spin, 1 / fps);
    speeds.push(spin.velocity);
  }
  return { end: spin, speeds };
}

describe("globe spin", () => {
  it("cruises when left alone", () => {
    const cruising = { velocity: SPIN.cruise, target: SPIN.cruise };
    expect(stepSpin(cruising, 10)).toEqual(cruising);
  });

  it("eases toward a push instead of jumping to it", () => {
    const pushed = { velocity: SPIN.cruise, target: 80 };
    const { speeds } = run(pushed, 0.05);
    expect(speeds[0]).toBeLessThan(10);
    expect(speeds.at(-1)).toBeGreaterThan(speeds[0]!);
  });

  it("turns back in one smooth curve: it slows, stops and picks up the other way without a jump", () => {
    const { speeds } = run({ velocity: 100, target: -100 }, 2);
    const steps = speeds.slice(1).map((speed, index) => speed - speeds[index]!);
    // Never a jump: the full reversal spreads over many frames.
    expect(Math.max(...steps.map(Math.abs))).toBeLessThan(15);
    // Never a wobble while it reverses: once it starts slowing, it keeps slowing until it turns.
    const reversed = speeds.findIndex((speed) => speed < 0);
    expect(steps.slice(0, reversed).every((step) => step < 0)).toBe(true);
    expect(speeds.at(-1)).toBeLessThan(0);
  });

  it("settles back to cruising after a push, without overshooting", () => {
    const { end, speeds } = run({ velocity: 100, target: 100 }, 20);
    expect(Math.min(...speeds)).toBeGreaterThanOrEqual(SPIN.cruise);
    expect(end.velocity).toBeCloseTo(SPIN.cruise, 2);
  });

  it("ends up the same whatever the frame rate", () => {
    const start = { velocity: 0, target: 90 };
    expect(run(start, 1, 120).end.velocity).toBeCloseTo(run(start, 1, 30).end.velocity, 6);
  });

  it("asks for more speed on a scroll down, less then backwards on a scroll up", () => {
    expect(pushSpin(SPIN.cruise, 50)).toBeGreaterThan(SPIN.cruise);
    expect(pushSpin(SPIN.cruise, -10)).toBeLessThan(SPIN.cruise);
    expect(pushSpin(SPIN.cruise, -100)).toBeLessThan(0);
  });

  it("treats a mouse wheel notch and a huge flick alike, and never exceeds its top speed", () => {
    expect(pushSpin(0, 5_000)).toBe(pushSpin(0, SPIN.wheelCap));
    let target = 0;
    for (let notch = 0; notch < 50; notch += 1) target = pushSpin(target, 120);
    expect(target).toBe(SPIN.max);
  });

  it("reads the wheel in pixels whether the browser counts pixels, lines or pages", () => {
    expect(wheelPixels(40, 0, 800)).toBe(40);
    expect(wheelPixels(3, 1, 800)).toBe(48);
    expect(wheelPixels(1, 2, 800)).toBe(800);
  });

  it("nudges either way from the keyboard", () => {
    expect(nudgeSpin(0, 1)).toBe(SPIN.keyPush);
    expect(nudgeSpin(0, -1)).toBe(-SPIN.keyPush);
  });

  it("names the point facing the viewer, wherever the globe has got to", () => {
    expect(formatFacingPoint(48.8566, 2.3522)).toBe("48.86° N · 2.35° E");
    expect(formatFacingPoint(-33.87, 151.21 + 720)).toBe("33.87° S · 151.21° E");
    expect(formatFacingPoint(40.71, -74.01)).toBe("40.71° N · 74.01° W");
    expect(wrapLongitude(190)).toBe(-170);
  });
});
