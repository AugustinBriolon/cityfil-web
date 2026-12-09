"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { toRouteDraft } from "@/lib/routes/route-draft";
import { newSavedRouteSchema, type NewSavedRoute } from "@/lib/routes/saved-route";
import { planCityRun } from "@/server/coverage/city-run-plan";
import { getServices } from "@/server/services";
import { getCurrentUser } from "@/server/session";

const planRequestSchema = z.object({
  areaId: z.number().int().positive(),
  distanceKm: z.number().min(2).max(30),
  salt: z.number().int().min(0).max(1_000_000),
  loop: z.boolean(),
  start: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
});

export type PlanRouteRequest = z.infer<typeof planRequestSchema>;
export type PlanRouteFailure = "signed-out" | "invalid" | "city-pending" | "start-too-far" | "nothing-left";
export type PlanRouteResult = { status: "ready"; draft: NewSavedRoute } | { status: "error"; reason: PlanRouteFailure };
export type SaveRouteResult = { status: "saved" } | { status: "error"; reason: "signed-out" | "invalid" | "full" };

/** Plans a route through a city's unfinished streets, exactly as the phone would. */
export async function planRoute(request: PlanRouteRequest): Promise<PlanRouteResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", reason: "signed-out" };
  const parsed = planRequestSchema.safeParse(request);
  if (!parsed.success) return { status: "error", reason: "invalid" };

  const planned = await planCityRun(getServices(), user.id, parsed.data);
  if (!planned.ok) {
    const reasons = {
      city_not_found: "invalid",
      city_pending: "city-pending",
      start_too_far: "start-too-far",
    } as const;
    return { status: "error", reason: reasons[planned.failure.error] };
  }
  if (planned.plan.streets.features.length === 0) return { status: "error", reason: "nothing-left" };

  const draft = toRouteDraft(planned.city, planned.plan, planned.estimatedShareGain, parsed.data.loop);
  return { status: "ready", draft };
}

/** Keeps a planned route on the runner's profile, where the phone finds it. */
export async function saveRoute(route: NewSavedRoute): Promise<SaveRouteResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "error", reason: "signed-out" };
  const parsed = newSavedRouteSchema.safeParse(route);
  if (!parsed.success) return { status: "error", reason: "invalid" };

  const saved = await getServices().savedRoutes.create(user.id, parsed.data);
  if (!saved) return { status: "error", reason: "full" };
  refresh();
  return { status: "saved" };
}

export async function deleteRoute(routeId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user || !z.uuid().safeParse(routeId).success) return;
  await getServices().savedRoutes.delete(user.id, routeId);
  refresh();
}
