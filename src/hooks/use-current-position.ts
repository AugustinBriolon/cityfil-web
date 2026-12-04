"use client";

import { useEffect, useState } from "react";

/** Asks the browser once for where the runner is; null until (and unless) they allow it. */
export function useCurrentPosition(enabled = true): [number, number] | null {
  const [position, setPosition] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!enabled || !("geolocation" in navigator)) return;
    let active = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (active) setPosition([coords.longitude, coords.latitude]);
      },
      () => {}, // Refused or unavailable: the planner keeps its default city.
      { enableHighAccuracy: false, maximumAge: 10 * 60_000, timeout: 10_000 },
    );
    return () => {
      active = false;
    };
  }, [enabled]);

  return position;
}
