import { NextResponse } from "next/server";

import { loadCityStreetMap } from "@/server/cities/public-city-pages";
import { isNextResponse, requireMobileUser } from "@/server/mobile/request-auth";

type RouteContext = { params: Promise<{ areaId: string }> };

/**
 * The street network a Conquest badge draws (ADR 0044): an SVG path in Web Mercator metres and its viewBox, the same
 * drawing as the public city page's map, cached alongside it.
 */
export async function GET(request: Request, context: RouteContext) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const areaId = Number((await context.params).areaId);
  if (!Number.isInteger(areaId) || areaId <= 0) {
    return NextResponse.json({ error: "invalid_area" }, { status: 400 });
  }
  const map = await loadCityStreetMap(areaId);
  if (!map) return NextResponse.json({ error: "city_not_found" }, { status: 404 });
  return NextResponse.json(map, { headers: { "Cache-Control": "private, max-age=86400" } });
}
