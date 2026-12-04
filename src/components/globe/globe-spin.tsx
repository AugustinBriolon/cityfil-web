"use client";

import { useReducedMotion } from "motion/react";
import { useEffect } from "react";

import { useMap } from "@/components/ui/map";
import { nudgeSpin, pushSpin, SPIN, stepSpin, wheelPixels, wrapLongitude, type Spin } from "@/lib/globe/spin";

export type GlobeSpinProps = {
  /** Called a few times a second with the point facing the viewer. */
  onFacing?: (latitude: number, longitude: number) => void;
};

const FACING_INTERVAL_MS = 120;

/** A wheel event over something that really scrolls belongs to it, not to the globe. */
function scrollsItself(target: EventTarget | null): boolean {
  // The window or the document can be the target (a wheel over nothing): neither has a style to read.
  for (
    let node = target instanceof Element ? target : null;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight + 1) return true;
  }
  return false;
}

/**
 * Turns a globe that fills a page without scroll: the wheel speeds it up, slows it or turns it back, the arrow
 * keys nudge it, and it always eases back to cruising. The wheel is taken from the page, so the page itself never
 * bounces. With reduced motion it stands still and only moves by what the wheel or a key asks, with no momentum.
 */
export function GlobeSpin({ onFacing }: GlobeSpinProps) {
  const { map, isLoaded } = useMap();
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!map || !isLoaded) return;
    const cruise = reducedMotion ? 0 : SPIN.cruise;
    // Kept here rather than read back from the map every frame.
    const { lat: latitude, lng } = map.getCenter();
    let longitude = lng;
    let spin: Spin = { velocity: cruise, target: cruise };
    let frameId = 0;
    let previous: number | undefined;
    let lastFacing = 0;

    const turn = (degrees: number) => {
      longitude = wrapLongitude(longitude + degrees);
      map.setCenter([longitude, latitude]);
    };

    const frame = (timestamp: number) => {
      // A hidden tab pauses the frames: resume from where it was, not with one huge step.
      const seconds = previous === undefined ? 0 : Math.min(0.1, (timestamp - previous) / 1000);
      previous = timestamp;
      spin = stepSpin(spin, seconds, cruise);
      if (Math.abs(spin.velocity) > 1e-3) turn(spin.velocity * seconds);
      if (onFacing && timestamp - lastFacing > FACING_INTERVAL_MS) {
        lastFacing = timestamp;
        onFacing(latitude, longitude);
      }
      frameId = requestAnimationFrame(frame);
    };

    const onWheel = (event: WheelEvent) => {
      // A pinch arrives as a wheel with ctrlKey: that is the reader zooming the page, leave it to the browser.
      if (event.ctrlKey || scrollsItself(event.target)) return;
      // The page has nothing to scroll; without this the trackpad still rubber-bands the whole page.
      event.preventDefault();
      const pixels = wheelPixels(event.deltaY, event.deltaMode, window.innerHeight);
      if (reducedMotion) turn(pixels * 0.05);
      else spin = { ...spin, target: pushSpin(spin.target, pixels) };
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [role=dialog]")) return;
      const direction = event.key === "ArrowRight" ? 1 : -1;
      if (reducedMotion) turn(direction * 10);
      else spin = { ...spin, target: nudgeSpin(spin.target, direction) };
    };

    frameId = requestAnimationFrame(frame);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [map, isLoaded, reducedMotion, onFacing]);

  return null;
}
