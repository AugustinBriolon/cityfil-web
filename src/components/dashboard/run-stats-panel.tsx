import type { CityCoverage } from "@/lib/coverage/street-coverage";
import { formatHours, formatKilometers, formatWholeNumber } from "@/lib/format";
import type { RunStats } from "@/lib/runs/run-stats";
import { cn } from "@/lib/utils";

import { AnimatedNumber } from "./animated-number";
import { CityCoverageList } from "./city-coverage-list";
import { PanelFooter } from "./panel-footer";

export type RunStatsPanelProps = {
  stats: RunStats;
  cityCoverage: CityCoverage[];
  selectedCityId: number | null;
  onSelectCity: (areaId: number) => void;
  className?: string;
};

type StatDefinition = {
  label: string;
  unit: string;
  value: (stats: RunStats) => number;
  format: (value: number) => string;
};

const STAT_DEFINITIONS: StatDefinition[] = [
  { label: "Runs", unit: "", value: (stats) => stats.runCount, format: formatWholeNumber },
  { label: "Distance", unit: "km", value: (stats) => stats.totalDistanceMeters, format: formatKilometers },
  { label: "Time", unit: "h", value: (stats) => stats.totalMovingTimeSeconds, format: formatHours },
  { label: "Countries", unit: "", value: (stats) => stats.countryCount, format: formatWholeNumber },
];

export function RunStatsPanel({ stats, cityCoverage, selectedCityId, onSelectCity, className }: RunStatsPanelProps) {
  return (
    <section aria-label="Your running totals" className={cn("glass-panel rounded-[1.625rem] p-5", className)}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 sm:gap-x-6">
        {STAT_DEFINITIONS.map((definition) => (
          <div key={definition.label} className="flex flex-col gap-0.5 sm:gap-1">
            <dt className="text-sm text-muted-foreground">{definition.label}</dt>
            <dd className="flex items-baseline gap-1 text-2xl font-extrabold tracking-tight tabular-nums">
              <AnimatedNumber value={definition.value(stats)} format={definition.format} />
              {definition.unit && (
                <span className="text-base font-semibold text-muted-foreground">{definition.unit}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <CityCoverageList cities={cityCoverage} selectedCityId={selectedCityId} onSelectCity={onSelectCity} />
      <PanelFooter />
    </section>
  );
}
