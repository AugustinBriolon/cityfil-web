"use client";

import { Route } from "lucide-react";
import Link from "next/link";

import { cityKmLeft } from "@/lib/coverage/city-map-layers";
import type { CityCoverage } from "@/lib/coverage/street-coverage";
import { toCoverageShare } from "@/lib/coverage/street-coverage";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

import { PanelFooter } from "./panel-footer";
import { SheetCloseButton } from "./sheet-close-button";

export type CityDetailPanelProps = {
  city: CityCoverage;
  onClose: () => void;
  className?: string;
};

function analysisLabel(status: CityCoverage["status"]): string {
  if (status === "pending") return "Importing streets…";
  if (status === "matching") return "Matching runs…";
  return "Street analysis pending…";
}

/** Selected-city sheet, laid out like the phone's: name, share conquered, what is left, one action. */
export function CityDetailPanel({ city, onClose, className }: CityDetailPanelProps) {
  const share = toCoverageShare(city);
  const analyzing = city.status === "pending" || city.status === "matching";

  return (
    <section
      aria-label={`${city.name} details`}
      className={cn("glass-panel flex flex-col gap-4 rounded-[1.625rem] p-5 sm:w-[23.4375rem]", className)}
    >
      <header className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 truncate text-2xl font-bold tracking-tight">{city.name}</h2>
        <SheetCloseButton label="Close city" onClick={onClose} />
      </header>

      {analyzing ? (
        <p className="text-sm text-muted-foreground">{analysisLabel(city.status)}</p>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="text-5xl font-extrabold tracking-tight text-ember tabular-nums">
            {share == null ? "—" : formatPercent(share)}
          </p>
          <p className="text-sm text-muted-foreground tabular-nums">conquered · {cityKmLeft(city)} km left</p>
        </div>
      )}

      {city.status === "ready" ? (
        <Link
          href={`/plan?city=${city.areaId}`}
          className="inline-flex min-h-[3.375rem] items-center justify-center gap-2 rounded-full bg-ember px-6 text-base font-semibold text-white transition-[background-color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] can-hover:hover:bg-ember/90"
        >
          <Route className="size-5" aria-hidden="true" />
          Plan a route here
        </Link>
      ) : null}

      <PanelFooter />
    </section>
  );
}
