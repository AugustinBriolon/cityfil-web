import { StatGrid } from "@/components/account/panel-primitives";
import type { LaunchMetrics, Retention } from "@/lib/account/launch-metrics";
import { formatRunDate, formatWholeNumber } from "@/lib/format";

/** Launch health: are sign-ups working, and do runners keep running after joining? */
export function LaunchMetricsPanel({ metrics }: { metrics: LaunchMetrics }) {
  return (
    <section aria-labelledby="launch-heading" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="launch-heading" className="text-lg font-semibold tracking-tight">
          Launch
        </h2>
        <p className="text-sm text-muted-foreground">
          Runs count once dated after the runner joined, so imported Strava history never inflates retention.
        </p>
      </div>

      <StatGrid
        stats={[
          { label: "Sign-ups · 7 days", value: formatWholeNumber(metrics.signupsLast7Days) },
          { label: "Strava import worked", value: formatRetention(metrics.imported) },
          { label: "Ran in week 1", value: formatRetention(metrics.week1) },
          { label: "Still running in week 5", value: formatRetention(metrics.week5) },
        ]}
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card/60">
        <table className="w-full text-sm tabular-nums">
          <thead className="border-b border-border text-[0.75rem] text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2 text-left font-normal">
                7 days from
              </th>
              <th scope="col" className="px-4 py-2 text-right font-normal">
                Sign-ups
              </th>
              <th scope="col" className="px-4 py-2 text-right font-normal">
                Active runners
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {metrics.weeks.map((week) => (
              <tr key={week.start.toISOString()}>
                <td className="px-4 py-2">{formatRunDate(week.start.toISOString())}</td>
                <td className="px-4 py-2 text-right">{formatWholeNumber(week.signups)}</td>
                <td className="px-4 py-2 text-right">{formatWholeNumber(week.activeRunners)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatRetention({ ran, eligible }: Retention): string {
  if (eligible === 0) return "—";
  // Whole percents: cohorts are tiny at launch, a decimal would suggest precision there is none.
  return `${Math.round((ran / eligible) * 100)}% · ${ran}/${eligible}`;
}
