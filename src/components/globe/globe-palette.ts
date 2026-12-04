import { iosPalette } from "@/lib/design/ios-palette";

// WebGL layers cannot read CSS custom properties, so map colors live here as hex, taken from the iOS palette.
export const globePalette = {
  trace: "#ff8a4c",
  traceGlow: "#ff5f1f",
  startPoint: "#ffc39e",
  arc: "#ff8a4c",
  /** Conquered streets: ember, as on the phone. */
  coveredStreet: iosPalette.ember,
  /** Unfinished streets: gold, as on the phone. */
  remainingStreet: iosPalette.gold,
  /** A planned route: blue, as on the phone. */
  route: iosPalette.route,
  // Density scale for traces, rare to frequent: the phone's heat layer.
  heatmapCool: iosPalette.heatStops[0],
  heatmapMild: iosPalette.heatStops[1],
  heatmapWarm: iosPalette.heatStops[2],
  heatmapHot: iosPalette.heatStops[3],
  heatmapCore: iosPalette.heatStops[4],
} as const;
