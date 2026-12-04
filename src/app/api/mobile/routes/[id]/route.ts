import { NextResponse } from "next/server";
import { z } from "zod";

import { isNextResponse, requireMobileUser } from "@/server/mobile/request-auth";
import { getServices } from "@/server/services";

const routeId = z.uuid();

/** One saved route with its streets and turns, ready to run. */
export async function GET(request: Request, { params }: RouteContext<"/api/mobile/routes/[id]">) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const id = routeId.safeParse((await params).id);
  const route = id.success ? await getServices().savedRoutes.find(userOrError.id, id.data) : undefined;
  if (!route) return NextResponse.json({ error: "route_not_found" }, { status: 404 });
  return NextResponse.json({ route }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/mobile/routes/[id]">) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const id = routeId.safeParse((await params).id);
  const deleted = id.success && (await getServices().savedRoutes.delete(userOrError.id, id.data));
  if (!deleted) return NextResponse.json({ error: "route_not_found" }, { status: 404 });
  return new Response(null, { status: 204 });
}
