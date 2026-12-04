"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronsUpDown, Navigation } from "lucide-react";

import type { CityCoverage } from "@/lib/coverage/street-coverage";
import { toCoverageShare } from "@/lib/coverage/street-coverage";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export type CitySelectProps = {
  cities: CityCoverage[];
  areaId: number | null;
  /** The city the runner is standing in, when the browser shared where they are. */
  nearAreaId: number | null;
  onChange: (areaId: number) => void;
};

function ShareBar({ share }: { share: number }) {
  return (
    <span className="h-1 w-12 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
      <span className="block h-full origin-left rounded-full bg-ember" style={{ transform: `scaleX(${share})` }} />
    </span>
  );
}

/** City picker styled like the phone's city sheet: name, share conquered, and a marker for where you are. */
export function CitySelect({ cities, areaId, nearAreaId, onChange }: CitySelectProps) {
  const items = cities.map((city) => ({ value: city.areaId, label: city.name }));

  return (
    <Select.Root
      items={items}
      value={areaId}
      onValueChange={(next) => {
        if (typeof next === "number") onChange(next);
      }}
    >
      <Select.Label className="text-sm text-muted-foreground">City</Select.Label>
      <Select.Trigger
        className={cn(
          "group flex min-h-[3.375rem] w-full items-center justify-between gap-3 rounded-[1.375rem] bg-white/[0.07] px-4 text-left",
          "transition-[background-color,scale] duration-150 ease-out outline-none select-none",
          "focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-white/[0.1] motion-safe:active:scale-[0.98] can-hover:hover:bg-white/[0.1]",
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Select.Value className="truncate text-base font-semibold" />
          {areaId != null && areaId === nearAreaId ? (
            <Navigation className="size-3.5 shrink-0 fill-current text-ember" aria-label="Near you" />
          ) : null}
        </span>
        <Select.Icon className="text-muted-foreground transition-colors duration-150 group-data-[popup-open]:text-foreground">
          <ChevronsUpDown className="size-4" aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none select-none">
          <Select.Popup
            className={cn(
              "w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-hidden rounded-[1.375rem] border border-border bg-card/90 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl outline-none",
              "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0",
              "motion-safe:data-[ending-style]:scale-[0.96] motion-safe:data-[starting-style]:scale-[0.96]",
            )}
          >
            <Select.List className="max-h-[min(20rem,var(--available-height))] scroll-py-1.5 overflow-y-auto overscroll-contain">
              {cities.map((city) => {
                const ready = city.status === "ready";
                const share = toCoverageShare(city);
                return (
                  <Select.Item
                    key={city.areaId}
                    value={city.areaId}
                    disabled={!ready}
                    label={city.name}
                    className={cn(
                      "grid min-h-12 cursor-default grid-cols-[1.25rem_1fr_auto] items-center gap-2 rounded-2xl px-2.5 py-2 outline-none select-none",
                      "data-[disabled]:opacity-45 data-[highlighted]:bg-white/[0.08]",
                    )}
                  >
                    <Select.ItemIndicator className="text-ember">
                      <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    </Select.ItemIndicator>
                    <span className="col-start-2 flex min-w-0 items-center gap-1.5">
                      <Select.ItemText className="truncate font-medium">{city.name}</Select.ItemText>
                      {city.areaId === nearAreaId ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ember/15 px-2 py-0.5 text-xs font-semibold text-ember">
                          <Navigation className="size-3 fill-current" aria-hidden="true" />
                          Near you
                        </span>
                      ) : null}
                    </span>
                    <span className="col-start-3 flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
                      {ready && share != null ? (
                        <>
                          <ShareBar share={share} />
                          <span className="w-12 text-right">{formatPercent(share)}</span>
                        </>
                      ) : (
                        "Importing"
                      )}
                    </span>
                  </Select.Item>
                );
              })}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
