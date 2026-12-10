import { NextResponse } from "next/server";
import { z } from "zod";

import { toCoverageShare } from "@/lib/coverage/street-coverage";
import { isNextResponse, requireMobileUser } from "@/server/mobile/request-auth";
import { refuseOverUse } from "@/server/mobile/usage-gate";
import { getServices } from "@/server/services";
import { scheduleCityPipeline } from "@/server/services/city-pipeline";

const positionSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

/**
 * The city at a position, without adding it to the runner's cities: the home screen shows where they stand,
 * at 0% when they have never run there.
 */
export async function GET(request: Request) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const url = new URL(request.url);
  const parsed = positionSchema.safeParse({
    lat: Number.parseFloat(url.searchParams.get("lat") ?? ""),
    lng: Number.parseFloat(url.searchParams.get("lng") ?? ""),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_query" }, { status: 400 });
  }

  const refusal = await refuseOverUse(userOrError.id, "cityLookup");
  if (refusal) return refusal;

  const city = await getServices().findCityAt(parsed.data);
  if (city.kind === "none") return NextResponse.json({ error: "no_city" }, { status: 404 });
  if (city.kind === "retry") return NextResponse.json({ error: "try_again" }, { status: 503 });
  return NextResponse.json(
    { city: { areaId: city.osmRelationId, name: city.name } },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * Adds the city at a position to the runner's cities, even one they have never run in, so they can plan there.
 * A city without streets yet comes back "pending"; its import runs in the background.
 */
export async function POST(request: Request) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const parsed = positionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const refusal = await refuseOverUse(userOrError.id, "cityLink");
  if (refusal) return refusal;

  const services = getServices();
  const outcome = await services.linkCityHere(userOrError.id, parsed.data);
  if (outcome.kind === "none") return NextResponse.json({ error: "no_city" }, { status: 404 });
  if (outcome.kind === "retry") return NextResponse.json({ error: "try_again" }, { status: 503 });

  if (outcome.queued) scheduleCityPipeline(userOrError.id);
  const city = (await services.coverage.listCityCoverage(userOrError.id)).find(
    (entry) => entry.areaId === outcome.osmRelationId,
  );
  if (!city) return NextResponse.json({ error: "no_city" }, { status: 404 });

  return NextResponse.json(
    {
      city: {
        areaId: city.areaId,
        name: city.name,
        status: city.status,
        share: toCoverageShare(city),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
