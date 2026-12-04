"use client";

import type { MapMouseEvent } from "maplibre-gl";
import { useEffect } from "react";

import { useMap } from "@/components/ui/map";

export type StartPointPickerProps = {
  onPick: (point: [number, number]) => void;
};

/** A click on the map says where the run starts, like dropping the flag on the phone. */
export function StartPointPicker({ onPick }: StartPointPickerProps) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;
    const pick = (event: MapMouseEvent) => onPick([event.lngLat.lng, event.lngLat.lat]);
    map.on("click", pick);
    map.getCanvas().style.cursor = "crosshair";
    return () => {
      map.off("click", pick);
      map.getCanvas().style.cursor = "";
    };
  }, [map, isLoaded, onPick]);

  return null;
}
