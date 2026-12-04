import { NextResponse } from "next/server";

import { newSavedRouteSchema } from "@/lib/routes/saved-route";
import { isNextResponse, requireMobileUser } from "@/server/mobile/request-auth";
import { getServices } from "@/server/services";

/** The routes this runner kept, newest first, without their streets. */
export async function GET(request: Request) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const routes = await getServices().savedRoutes.listForUser(userOrError.id);
  return NextResponse.json({ routes }, { headers: { "Cache-Control": "no-store" } });
}

/** Keep a planned route to run it later, from this device or another. */
export async function POST(request: Request) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const parsed = newSavedRouteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const route = await getServices().savedRoutes.create(userOrError.id, parsed.data);
  if (!route) return NextResponse.json({ error: "too_many_routes" }, { status: 409 });
  return NextResponse.json({ route }, { status: 201 });
}
