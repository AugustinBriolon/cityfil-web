/**
 * How the sign-in globe turns. One model, several inputs: the wheel pushes it, a drag carries it and lets it go,
 * the arrow keys nudge it. Left alone, it always settles back to its cruising speed.
 */
export const SPIN = {
  /** Degrees of longitude a second when nobody touches it. */
  cruise: 3,
  /** Fastest it turns either way, however hard it is pushed. */
  max: 140,
  /** Seconds for a push to lose about two thirds of what it added. */
  settle: 1.4,
  /** Degrees a second added per wheel pixel. */
  wheelGain: 0.12,
  /** A mouse wheel notch reports ~100 px at once, a trackpad a stream of small ones: cap one event's push. */
  wheelCap: 120,
  /** Degrees a second added by one arrow key press. */
  keyPush: 30,
  /** Furthest the globe tilts toward a pole. */
  maxTilt: 50,
  /** Seconds for a tilted globe to come most of the way back upright. */
  righting: 1.8,
} as const;

function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value));
}

/** The speed after `seconds` left alone: it eases back to cruising, never past it. */
export function settleSpin(velocity: number, seconds: number, cruise: number = SPIN.cruise): number {
  return cruise + (velocity - cruise) * Math.exp(-seconds / SPIN.settle);
}

/** Scrolling down spins it faster the way it goes; scrolling up slows it, then turns it back. */
export function pushSpin(velocity: number, wheelDeltaY: number): number {
  return clamp(velocity + clamp(wheelDeltaY, SPIN.wheelCap) * SPIN.wheelGain, SPIN.max);
}

export function nudgeSpin(velocity: number, direction: 1 | -1): number {
  return clamp(velocity + direction * SPIN.keyPush, SPIN.max);
}

export type DragSample = { x: number; time: number };

/**
 * The speed a drag leaves the globe with, in degrees a second: how fast the pointer moved over the last moments
 * before it let go. A pointer that stopped before lifting leaves the globe still.
 */
export function flingSpin(samples: readonly DragSample[], degreesPerPixel: number, now: number): number {
  const recent = samples.filter((sample) => now - sample.time <= 100);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!first || !last || last.time === first.time) return 0;
  // Dragging right pulls the surface right, so the centre's longitude goes down.
  const pixelsPerSecond = ((last.x - first.x) / (last.time - first.time)) * 1000;
  return clamp(-pixelsPerSecond * degreesPerPixel, SPIN.max);
}

/** The latitude after `seconds` left alone: a tilted globe eases back to where it rests. */
export function settleTilt(latitude: number, seconds: number, rest: number): number {
  return rest + (latitude - rest) * Math.exp(-seconds / SPIN.righting);
}

export function clampTilt(latitude: number): number {
  return clamp(latitude, SPIN.maxTilt);
}

/** Longitude kept within -180..180, so a globe left spinning for an hour still reads as a place. */
export function wrapLongitude(longitude: number): number {
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

/** The point facing the viewer, as a navigator writes it: "48.86° N · 2.35° E". */
export function formatFacingPoint(latitude: number, longitude: number): string {
  const lng = wrapLongitude(longitude);
  return `${Math.abs(latitude).toFixed(2)}° ${latitude >= 0 ? "N" : "S"} · ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? "E" : "W"}`;
}
