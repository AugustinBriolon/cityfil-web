"use client";

import { ExternalLink, Satellite } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import type { AdminActionResult } from "@/app/(en)/admin/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/format";
import { openStreetMapWayUrl, satelliteViewUrl, type PendingStreetReport } from "@/lib/streets/street-report";

export type StreetReportsPanelProps = {
  /** Newest first. */
  reports: readonly PendingStreetReport[];
  reviewAction: (reportId: string, decision: "approved" | "rejected") => Promise<AdminActionResult>;
  /** Opens the reporter's account, as a row of the account list does. */
  onOpenReporter: (userId: string) => void;
};

/** Longer comments fold to two lines: the list stays a list, and the whole text is one tap away. */
export const COMMENT_FOLD_CHARACTERS = 120;

/** Streets runners reported as unreachable, waiting for a decision. */
export function StreetReportsPanel({ reports, reviewAction, onOpenReporter }: StreetReportsPanelProps) {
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
          Streets runners could not reach. Check the satellite view, then approve to remove the street from the city for
          everyone.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card/60">
        {reports.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">No report waiting.</p>
        ) : (
          <ul className="divide-y divide-border">
            {reports.map((report) => (
              <li key={report.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex min-w-0 items-center gap-1 text-sm font-medium">
                    <a
                      href={openStreetMapWayUrl(report)}
                      target="_blank"
                      rel="noreferrer"
                      title="The reported street on OpenStreetMap"
                      className="inline-flex min-w-0 items-center gap-1 underline-offset-2 hover:underline"
                    >
                      <span className="truncate">{report.streetName ?? "Unnamed street"}</span>
                      <ExternalLink className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </a>
                    <span className="shrink-0 text-muted-foreground">· {report.cityName ?? "Unknown city"}</span>
                  </span>
                  {report.comment && <ReportComment text={report.comment} />}
                  <span className="text-[0.8rem] text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => onOpenReporter(report.reporterId)}
                      className="font-medium text-foreground underline-offset-2 hover:underline"
                    >
                      {report.reporterName}
                    </button>{" "}
                    · {formatRelativeTime(report.createdAt)}
                  </span>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <a
                    href={satelliteViewUrl(report)}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({ size: "sm", variant: "outline" })}
                  >
                    <Satellite aria-hidden="true" />
                    Satellite
                  </a>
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

/** The runner's words, quoted; folded to two lines when long. */
function ReportComment({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > COMMENT_FOLD_CHARACTERS;
  return (
    <span className="flex flex-col items-start gap-0.5 text-sm">
      <q className={`break-words ${long && !open ? "line-clamp-2" : ""}`}>{text}</q>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="text-[0.8rem] text-muted-foreground underline-offset-2 hover:underline"
        >
          {open ? "Show less" : "Show more"}
        </button>
      )}
    </span>
  );
}
