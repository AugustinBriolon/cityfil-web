import type { Metadata } from "next";

import { RoutePlanner } from "@/components/plan/route-planner";
import { getServices } from "@/server/services";
import { requireCurrentUser } from "@/server/session";

import { deleteRoute, planRoute, saveRoute } from "./actions";

export const metadata: Metadata = {
  title: "Plan a route · Cityfil",
  description: "Plan a run through the streets you haven't run yet, and keep it for your phone.",
};

export default async function PlanPage({ searchParams }: PageProps<"/plan">) {
  const user = await requireCurrentUser();
  const { coverage, savedRoutes } = getServices();
  const [cities, routes, { city }] = await Promise.all([
    coverage.listCityCoverage(user.id),
    savedRoutes.listForUser(user.id),
    searchParams,
  ]);
  // Arriving from a city's sheet on the globe: that city, as long as it can be planned in.
  const requested = cities.find((entry) => entry.status === "ready" && String(entry.areaId) === city);

  return (
    <RoutePlanner
      cities={cities}
      routes={routes}
      initialAreaId={requested?.areaId ?? null}
      planAction={planRoute}
      saveAction={saveRoute}
      deleteAction={deleteRoute}
    />
  );
}
