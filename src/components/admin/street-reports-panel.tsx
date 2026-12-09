"use client";

import { ExternalLink } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import type { AdminActionResult } from "@/app/(en)/admin/actions";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/format";
import { openStreetMapPointUrl, type PendingStreetReport } from "@/lib/streets/street-report";

export type StreetReportsPanelProps = {
  /** Newest first. */
  reports: readonly PendingStreetReport[];
  reviewAction: (reportId: string, decision: "approved" | "rejected") => Promise<AdminActionResult>;
};

/** Streets runners reported as unreachable, waiting for a decision. */
export function StreetReportsPanel({ reports, reviewAction }: StreetReportsPanelProps) {
  const [pending, startTransition] = useTransition();

  function review(reportId: string, decision: "approved" | "rejected") {
    startTransition(async () => {
      const result = await reviewAction(reportId, decision);
      if (result.status === "error") toast.error(result.message);
      else toast.success(result.message);
    });
  }

  return (
    <section aria-labelledby="street-reports-heading" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="street-reports-heading" className="text-lg font-semibold tracking-tight">
          Street reports ({reports.length})
        </h2>
        <p className="text-sm text-muted-foreground">
          Streets runners could not reach. Approving removes the street from the city for everyone.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card/60">
        {reports.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">No report waiting.</p>
        ) : (
          <ul className="divide-y divide-border">
            {reports.map((report) => (
              <li key={report.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium">
                    {report.streetName ?? "Unnamed street"} · {report.cityName ?? "Unknown city"}
                  </span>
                  {report.comment && <span className="text-sm">{report.comment}</span>}
                  <span className="text-[0.8rem] text-muted-foreground">
                    {report.reporterName} · {formatRelativeTime(report.createdAt)} ·{" "}
                    <a
                      href={openStreetMapPointUrl(report)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline underline-offset-2"
                    >
                      Open on OpenStreetMap
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" disabled={pending} onClick={() => review(report.id, "approved")}>
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" disabled={pending} onClick={() => review(report.id, "rejected")}>
                    Reject
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
