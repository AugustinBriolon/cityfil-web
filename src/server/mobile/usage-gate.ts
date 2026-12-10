import "server-only";

import { NextResponse } from "next/server";

import { getServices } from "@/server/services";
import type { UsageAction } from "@/server/usage/usage-limiter";

/** The 429 to answer when this runner is past the cap for `action`, null when they may go on. */
export async function refuseOverUse(userId: string, action: UsageAction): Promise<NextResponse | null> {
  const decision = await getServices().consumeUsage(userId, action);
  if (decision.ok) return null;
  return NextResponse.json(
    { error: "rate_limited", retryAfterSeconds: decision.retryAfterSeconds },
    { status: 429, headers: { "Retry-After": String(decision.retryAfterSeconds), "Cache-Control": "no-store" } },
  );
}
