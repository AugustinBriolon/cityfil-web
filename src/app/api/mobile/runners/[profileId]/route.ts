import { NextResponse } from "next/server";

import { isNextResponse, requireMobileUser } from "@/server/mobile/request-auth";
import { getServices } from "@/server/services";

type RouteContext = { params: Promise<{ profileId: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * A runner's profile: stats, ranks, titles and badges (ADR 0044). 404 alike for a runner who does not exist and one
 * the viewer may not see, so ids cannot be probed.
 */
export async function GET(request: Request, context: RouteContext) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const { profileId } = await context.params;
  const profile = UUID.test(profileId) ? await getServices().runnerBoard.getProfile(userOrError.id, profileId) : null;
  if (!profile) return NextResponse.json({ error: "runner_not_found" }, { status: 404 });
  return NextResponse.json(profile);
}
