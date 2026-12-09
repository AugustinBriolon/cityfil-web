import { z } from "zod";

/** A tap further than this from any street of the city reports nothing. */
export const STREET_REPORT_MAX_METERS = 30;
/** Reports a runner can have waiting for review: enough for an outing, too few to flood the review list. */
export const STREET_REPORT_PENDING_LIMIT = 10;

export type StreetReportStatus = "pending" | "approved" | "rejected";

export const newStreetReportSchema = z.object({
  areaId: z.number().int().positive(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  comment: z.string().trim().max(280).optional(),
});
export type NewStreetReport = z.infer<typeof newStreetReportSchema>;

/** A reported street as the map draws it: every piece of the street as a line of `[lng, lat]`. */
export type StreetReportView = {
  id: string;
  status: StreetReportStatus;
  name: string | null;
  paths: number[][][];
};

/** A report waiting for the owner's decision. */
export type PendingStreetReport = {
  id: string;
  cityName: string | null;
  streetName: string | null;
  comment: string | null;
  /** Opens the reporter's account in the admin console. */
  reporterId: string;
  reporterName: string;
  /** The OSM way reported: what openstreetmap.org highlights. */
  osmWayId: number;
  createdAt: Date;
  lat: number;
  lng: number;
};

/** The reported street itself, highlighted on openstreetmap.org: its name, kind of way and access tags. */
export function openStreetMapWayUrl({ osmWayId }: { osmWayId: number }): string {
  return `https://www.openstreetmap.org/way/${osmWayId}`;
}

/**
 * The tapped point from above, on Google Maps' satellite view with a pin on it: a gate, a fence or a private
 * courtyard shows there, not on a street map. `q` drops the pin, `t=k` is satellite; the official Maps URLs
 * cannot do both at once. Coordinates only: nothing about the runner leaves in the address.
 */
export function satelliteViewUrl({ lat, lng }: { lat: number; lng: number }): string {
  return `https://www.google.com/maps?q=${lat},${lng}&ll=${lat},${lng}&t=k&z=19`;
}
