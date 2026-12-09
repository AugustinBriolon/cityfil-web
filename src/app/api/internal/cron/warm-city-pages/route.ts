import { ROUTE_KILOMETRES } from "@/lib/cities/city-routes";
import { citiesToWarm } from "@/lib/cities/warm-up";
import { listCityPages, loadCityFigures, loadCityRoute } from "@/server/cities/public-city-pages";
import { isCronCall } from "@/server/cron/is-cron-call";

export const maxDuration = 300;

/** Stop before Vercel's limit, so the summary always gets out. */
const BUDGET_MS = 270_000;

/**
 * Nightly (see `vercel.json`): fills the day's cache with the largest cities' figures and loops (ADR 0041), so
 * neither a visitor nor a crawler waits ~20 s for Paris's loop to be planned.
 */
export async function GET(request: Request) {
  if (!isCronCall(request)) return Response.json({ error: "forbidden" }, { status: 403 });

  const deadline = Date.now() + BUDGET_MS;
  let warmed = 0;
  let failed = 0;
  for (const city of citiesToWarm(await listCityPages())) {
    for (const load of [
      () => loadCityFigures(city.slug),
      ...ROUTE_KILOMETRES.map((km) => () => loadCityRoute(city.slug, km)),
    ]) {
      if (Date.now() >= deadline) return Response.json({ warmed, failed, finished: false });
      try {
        await load();
        warmed += 1;
      } catch (error) {
        failed += 1;
        console.error(`Warming ${city.slug} failed`, error);
      }
    }
  }
  return Response.json({ warmed, failed, finished: true });
}
