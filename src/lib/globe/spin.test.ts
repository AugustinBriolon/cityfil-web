import { describe, expect, it } from "vitest";

import {
  clampTilt,
  flingSpin,
  formatFacingPoint,
  nudgeSpin,
  pushSpin,
  settleSpin,
  settleTilt,
  SPIN,
  wrapLongitude,
} from "./spin";

describe("globe spin", () => {
  it("cruises when left alone", () => {
    expect(settleSpin(SPIN.cruise, 10)).toBe(SPIN.cruise);
  });

  it("eases back to cruising after a push, without overshooting", () => {
    const pushed = 60;
    const soon = settleSpin(pushed, 0.5);
    const later = settleSpin(pushed, 5);
    expect(soon).toBeLessThan(pushed);
    expect(soon).toBeGreaterThan(later);
    expect(later).toBeGreaterThan(SPIN.cruise);
    expect(settleSpin(pushed, 60)).toBeCloseTo(SPIN.cruise, 3);
  });

  it("comes back the same way whatever the frame rate", () => {
    let stepped = 60;
    for (let frame = 0; frame < 120; frame += 1) stepped = settleSpin(stepped, 1 / 120);
    expect(stepped).toBeCloseTo(settleSpin(60, 1), 6);
  });

  it("spins faster on a scroll down, slower then backwards on a scroll up", () => {
    expect(pushSpin(SPIN.cruise, 50)).toBeGreaterThan(SPIN.cruise);
    expect(pushSpin(SPIN.cruise, -10)).toBeLessThan(SPIN.cruise);
    expect(pushSpin(SPIN.cruise, -100)).toBeLessThan(0);
  });

  it("treats a mouse wheel notch and a huge flick alike, and never exceeds its top speed", () => {
    expect(pushSpin(0, 5_000)).toBe(pushSpin(0, SPIN.wheelCap));
    let velocity = 0;
    for (let notch = 0; notch < 50; notch += 1) velocity = pushSpin(velocity, 120);
    expect(velocity).toBe(SPIN.max);
  });

  it("nudges either way from the keyboard", () => {
    expect(nudgeSpin(0, 1)).toBe(SPIN.keyPush);
    expect(nudgeSpin(0, -1)).toBe(-SPIN.keyPush);
  });

  it("lets go at the speed of the hand: dragging right turns the globe back", () => {
    const samples = [
      { x: 0, time: 950 },
      { x: 50, time: 1_000 },
    ];
    expect(flingSpin(samples, 0.25, 1_000)).toBe(-250 > -SPIN.max ? -250 : -SPIN.max);
    expect(
      flingSpin(
        samples.map(({ x, time }) => ({ x: -x, time })),
        0.25,
        1_000,
      ),
    ).toBeGreaterThan(0);
  });

  it("leaves the globe still when the hand stopped before lifting", () => {
    expect(
      flingSpin(
        [
          { x: 0, time: 0 },
          { x: 80, time: 100 },
        ],
        0.25,
        1_000,
      ),
    ).toBe(0);
    expect(flingSpin([], 0.25, 1_000)).toBe(0);
  });

  it("never tips the globe over a pole", () => {
    expect(clampTilt(85)).toBe(SPIN.maxTilt);
    expect(clampTilt(-85)).toBe(-SPIN.maxTilt);
  });

  it("rights itself after a drag tilted it, without swinging past where it rests", () => {
    const soon = settleTilt(50, 0.5, 28);
    expect(soon).toBeLessThan(50);
    expect(soon).toBeGreaterThan(28);
    expect(settleTilt(50, 60, 28)).toBeCloseTo(28, 3);
    expect(settleTilt(-10, 60, 28)).toBeCloseTo(28, 3);
  });

  it("names the point facing the viewer, wherever the globe has got to", () => {
    expect(formatFacingPoint(48.8566, 2.3522)).toBe("48.86° N · 2.35° E");
    expect(formatFacingPoint(-33.87, 151.21 + 720)).toBe("33.87° S · 151.21° E");
    expect(formatFacingPoint(40.71, -74.01)).toBe("40.71° N · 74.01° W");
    expect(wrapLongitude(190)).toBe(-170);
  });
});
