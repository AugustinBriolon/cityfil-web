import { formatDuration, formatKilometers, formatRunDate } from "@/lib/format";
import type { RunFeatureProperties } from "@/lib/runs/run-geojson";

import { AnimatedNumber } from "./animated-number";
import { SheetCloseButton } from "./sheet-close-button";

// The panel itself is already moving when these mount: a page-length count-up would still be
// running well after it has settled.
const COUNT_UP_SECONDS = 0.4;

export type RunDetailViewProps = {
  run: RunFeatureProperties;
  onClose: () => void;
};

/** Name, date and totals for a single clicked run trace. */
export function RunDetailView({ run, onClose }: RunDetailViewProps) {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-xl font-bold tracking-tight">{run.name}</h3>
          <p className="text-sm text-muted-foreground">{formatRunDate(run.startDate)}</p>
        </div>
        <SheetCloseButton label="Close run details" onClick={onClose} autoFocus />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">Distance</dt>
          <dd className="flex items-baseline gap-1 text-3xl font-extrabold tracking-tight tabular-nums">
            <AnimatedNumber value={run.distanceMeters} format={formatKilometers} duration={COUNT_UP_SECONDS} />
            <span className="text-base font-semibold text-muted-foreground">km</span>
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">Time</dt>
          <dd className="text-3xl font-extrabold tracking-tight tabular-nums">
            <AnimatedNumber value={run.movingTimeSeconds} format={formatDuration} duration={COUNT_UP_SECONDS} />
          </dd>
        </div>
      </dl>
    </div>
  );
}
