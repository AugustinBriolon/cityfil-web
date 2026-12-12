import { after } from "next/server";

import { isCronCall } from "@/server/cron/is-cron-call";
import { getServices } from "@/server/services";
import { DRAIN_BUDGET_MS, runPipelineHop } from "@/server/services/city-pipeline";
import { runPipelineWatchdog } from "@/server/services/pipeline-watchdog";

export const maxDuration = 300;

/** Every 10 minutes (see `vercel.json`, ADR 0053): restarts background work nobody is driving any more. */
export async function GET(request: Request) {
  if (!isCronCall(request)) return Response.json({ error: "forbidden" }, { status: 403 });

  const deadline = Date.now() + DRAIN_BUDGET_MS;
  after(async () => {
    const { users, accounts, cityImportQueue, fullTraces, coverage, conquest } = getServices();
    await runPipelineWatchdog(
      { users, accounts, cityImportQueue, runHop: runPipelineHop, fullTraces, coverage, conquest },
      () => Date.now() >= deadline,
    ).catch((error: unknown) => console.error("Pipeline watchdog failed", error));
  });
  return new Response(null, { status: 202 });
}
