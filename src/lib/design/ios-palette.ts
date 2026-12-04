/**
 * Cityfil's colors, copied from the iOS app (`Cityfil/Core/Design/Theme.swift`, `HeatmapOverlay.swift`),
 * which is the design source of truth. `globals.css` repeats these as CSS tokens; a test keeps both equal.
 */
export const iosPalette = {
  /** Yours: conquered streets, the accent. */
  ember: "#ff8a3d",
  /** Still to take: remaining streets. */
  gold: "#ffe08a",
  /** Run density. */
  heat: "#ff385e",
  /** The way: a planned route. */
  route: "#0a85ff",
  /** Second and third on a podium; first is gold. */
  silver: "#c7ccd9",
  bronze: "#d98f57",
  /** Density scale of the heat layer, rare to frequent. */
  heatStops: ["#0a84ff", "#bf5af2", "#ff375f", "#ff9f0a", "#fff3c4"],
} as const;
