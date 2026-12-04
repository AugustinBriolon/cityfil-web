"use client";

import { useReducedMotion } from "motion/react";
import { useEffect } from "react";

import { useMap } from "@/components/ui/map";
import {
  clampTilt,
  flingSpin,
  nudgeSpin,
  pushSpin,
  settleSpin,
  settleTilt,
  SPIN,
  wrapLongitude,
  type DragSample,
} from "@/lib/globe/spin";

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
 * Turns a globe that fills a page without scroll: the wheel speeds it up, slows it or turns it back, a drag
 * carries it and lets it go with the hand's speed, the arrow keys nudge it. It always settles back to cruising.
 * With reduced motion it stands still and only follows a drag or a key, with no momentum.
 */
export function GlobeSpin({ onFacing }: GlobeSpinProps) {
  const { map, isLoaded } = useMap();
  const reducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!map || !isLoaded) return;
    // A drag is read on the globe itself; the wheel and the arrow keys on the whole page, which does not scroll.
    const area = map.getCanvasContainer();
    const canvas = map.getCanvas();

    const cruise = reducedMotion ? 0 : SPIN.cruise;
    const restLatitude = map.getCenter().lat;
    let velocity = cruise;
    let frameId = 0;
    let previous: number | undefined;
    let lastFacing = 0;
    let drag: { x: number; y: number; samples: DragSample[] } | null = null;

    // Half a turn across the globe's width, so the surface follows the hand.
    const degreesPerPixel = () => 180 / Math.max(1, Math.min(area.clientWidth, area.clientHeight));
    const turn = (longitude: number, latitude: number) => {
      const center = map.getCenter();
      map.setCenter([wrapLongitude(center.lng + longitude), clampTilt(center.lat + latitude)]);
    };

    const frame = (timestamp: number) => {
      const seconds = previous === undefined ? 0 : Math.min(0.1, (timestamp - previous) / 1000);
      previous = timestamp;
      if (!drag) {
        velocity = settleSpin(velocity, seconds, cruise);
        // Let go, the globe also rights itself: a drag may tilt it, it does not stay tipped toward a pole.
        const latitude = map.getCenter().lat;
        const rightedBy = reducedMotion ? 0 : settleTilt(latitude, seconds, restLatitude) - latitude;
        if (velocity !== 0 || Math.abs(rightedBy) > 1e-4) turn(velocity * seconds, rightedBy);
      }
      if (onFacing && timestamp - lastFacing > FACING_INTERVAL_MS) {
        lastFacing = timestamp;
        const center = map.getCenter();
        onFacing(center.lat, center.lng);
      }
      frameId = requestAnimationFrame(frame);
    };

    const onWheel = (event: WheelEvent) => {
      if (scrollsItself(event.target)) return;
      // With reduced motion a scroll moves the globe by that much, and it stops there.
      if (reducedMotion) turn(event.deltaY * 0.05, 0);
      else velocity = pushSpin(velocity, event.deltaY);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [role=dialog]")) return;
      const direction = event.key === "ArrowRight" ? 1 : -1;
      if (reducedMotion) turn(direction * 10, 0);
      else velocity = nudgeSpin(velocity, direction);
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      drag = { x: event.clientX, y: event.clientY, samples: [{ x: event.clientX, time: event.timeStamp }] };
      area.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (event: PointerEvent) => {
      if (!drag) return;
      const scale = degreesPerPixel();
      turn(-(event.clientX - drag.x) * scale, (event.clientY - drag.y) * scale);
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.samples.push({ x: event.clientX, time: event.timeStamp });
      if (drag.samples.length > 8) drag.samples.shift();
    };
    const onUp = (event: PointerEvent) => {
      if (!drag) return;
      velocity = reducedMotion ? 0 : flingSpin(drag.samples, degreesPerPixel(), event.timeStamp);
      drag = null;
      canvas.style.cursor = "grab";
    };

    canvas.style.cursor = "grab";
    canvas.style.touchAction = "none";
    frameId = requestAnimationFrame(frame);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    area.addEventListener("pointerdown", onDown);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerup", onUp);
    area.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      area.removeEventListener("pointerdown", onDown);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerup", onUp);
      area.removeEventListener("pointercancel", onUp);
      canvas.style.cursor = "";
      canvas.style.touchAction = "";
    };
  }, [map, isLoaded, reducedMotion, onFacing]);

  return null;
}
