import { NextResponse } from "next/server";

import { newStreetReportSchema } from "@/lib/streets/street-report";
import { isNextResponse, requireMobileUser } from "@/server/mobile/request-auth";
import { getServices } from "@/server/services";

/** The streets to draw as reported in a city: this runner's pending reports and every approved one. */
export async function GET(request: Request) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const areaId = Number(new URL(request.url).searchParams.get("areaId"));
  if (!Number.isInteger(areaId) || areaId <= 0) {
    return NextResponse.json({ error: "invalid_area_id" }, { status: 400 });
  }

  const reports = await getServices().streetReports.listForMap(userOrError.id, areaId);
  return NextResponse.json({ reports }, { headers: { "Cache-Control": "no-store" } });
}

const FAILURE_STATUS = { street_not_found: 404, already_reported: 409, too_many_reports: 409 } as const;

/** Report the street nearest to a tapped point as unreachable. */
export async function POST(request: Request) {
  const userOrError = await requireMobileUser(request);
  if (isNextResponse(userOrError)) return userOrError;

  const parsed = newStreetReportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const result = await getServices().streetReports.report(userOrError.id, parsed.data);
  if (result.status !== "created") {
    return NextResponse.json({ error: result.status }, { status: FAILURE_STATUS[result.status] });
  }
  return NextResponse.json({ report: result.report }, { status: 201 });
}
