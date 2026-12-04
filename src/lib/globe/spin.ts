/**
 * How the sign-in globe turns. The wheel and the arrow keys set the speed the globe heads for; the globe eases
 * toward it rather than jumping, so turning it back the other way slows it, stops it and picks up again in one
 * smooth curve. Left alone, the speed it heads for drifts back to cruising.
 */
export const SPIN = {
  /** Degrees of longitude a second when nobody touches it. */
  cruise: 3,
  /** Fastest it turns either way, however hard it is pushed. */
  max: 120,
  /** Seconds for a push to lose about two thirds of what it added. */
  settle: 1.6,
  /** Seconds for the globe to cover about two thirds of the gap to the speed it heads for. */
  follow: 0.3,
  /** Degrees a second added per wheel pixel. */
  wheelGain: 0.12,
  /** A mouse wheel notch reports ~100 px at once, a trackpad a stream of small ones: cap one event's push. */
  wheelCap: 120,
  /** Degrees a second added by one arrow key press. */
  keyPush: 30,
} as const;

/** WheelEvent.deltaMode: Firefox reports lines with a mouse wheel, some devices whole pages. */
const LINE = 1;
const PAGE = 2;
const LINE_HEIGHT = 16;

function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value));
}

/** The wheel's distance in pixels, whatever unit the browser reported it in. */
export function wheelPixels(deltaY: number, deltaMode: number, pageHeight: number): number {
  if (deltaMode === LINE) return deltaY * LINE_HEIGHT;
  if (deltaMode === PAGE) return deltaY * pageHeight;
  return deltaY;
}

/** Scrolling down asks for more speed the way it goes; scrolling up asks for less, then for the other way. */
export function pushSpin(target: number, wheelPixelsY: number): number {
  return clamp(target + clamp(wheelPixelsY, SPIN.wheelCap) * SPIN.wheelGain, SPIN.max);
}

export function nudgeSpin(target: number, direction: 1 | -1): number {
  return clamp(target + direction * SPIN.keyPush, SPIN.max);
}

export type Spin = { velocity: number; target: number };

/**
 * The state `seconds` later: the speed asked for drifts back to cruising, and the globe's speed follows it with a
 * short lag. That lag is what turns a sudden reversal of the wheel into a slow-down, a stop and a smooth restart.
 * Solved exactly rather than stepped, so the motion is the same at 30 or 120 frames a second.
 */
export function stepSpin(spin: Spin, seconds: number, cruise: number = SPIN.cruise): Spin {
  const asked = spin.target - cruise;
  const moving = spin.velocity - cruise;
  const drift = Math.exp(-seconds / SPIN.settle);
  const lag = Math.exp(-seconds / SPIN.follow);
  return {
    target: cruise + asked * drift,
    velocity: cruise + moving * lag + ((asked * SPIN.settle) / (SPIN.settle - SPIN.follow)) * (drift - lag),
  };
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
