import { Flag, LoaderCircle, MapPin, RefreshCw, Route } from "lucide-react";

import type { CityCoverage } from "@/lib/coverage/street-coverage";
import { toCoverageShare } from "@/lib/coverage/street-coverage";
import { formatPercent } from "@/lib/format";
import { routeKilometers, routeMinutes } from "@/lib/routes/route-draft";
import type { NewSavedRoute } from "@/lib/routes/saved-route";
import { cn } from "@/lib/utils";

export const PLAN_DISTANCE = { min: 2, max: 30, step: 0.5 } as const;

export type PlanControlsProps = {
  cities: CityCoverage[];
  areaId: number | null;
  distanceKm: number;
  loop: boolean;
  hasStart: boolean;
  draft: NewSavedRoute | null;
  /** What the planner is busy with, if anything. */
  busy: "planning" | "saving" | null;
  message: string | null;
  saved: boolean;
  onCityChange: (areaId: number) => void;
  onDistanceChange: (distanceKm: number) => void;
  onLoopChange: (loop: boolean) => void;
  onClearStart: () => void;
  onGenerate: () => void;
  onSave: () => void;
};

const CAPSULE =
  "inline-flex min-h-[3.375rem] items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition-[transform,opacity,background-color] duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:opacity-50";

function Segment({ active, onSelect, children }: { active: boolean; onSelect: () => void; children: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "min-h-9 flex-1 rounded-full px-4 text-sm font-semibold transition-colors duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "bg-ember text-white" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/** The planner's card, laid out like the city sheet on the phone: city, shape, distance, start, one big action. */
export function PlanControls(props: PlanControlsProps) {
  const { cities, areaId, distanceKm, loop, hasStart, draft, busy, message, saved } = props;
  const city = cities.find((entry) => entry.areaId === areaId) ?? null;
  const share = city ? toCoverageShare(city) : null;

  return (
    <section aria-label="Plan a route" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="plan-city" className="text-sm text-muted-foreground">
          City
        </label>
        <select
          id="plan-city"
          value={areaId ?? ""}
          onChange={(event) => props.onCityChange(Number(event.target.value))}
          className="h-11 rounded-2xl border border-input bg-white/[0.07] px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {cities.map((entry) => (
            <option key={entry.areaId} value={entry.areaId} disabled={entry.status !== "ready"}>
              {entry.name}
              {entry.status === "ready" ? "" : " (importing)"}
            </option>
          ))}
        </select>
        {share != null ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-ember tabular-nums">{formatPercent(share)}</span> conquered
          </p>
        ) : null}
      </div>

      <div role="radiogroup" aria-label="Route shape" className="flex gap-1 rounded-full bg-white/[0.08] p-1">
        <Segment active={loop} onSelect={() => props.onLoopChange(true)}>
          Loop
        </Segment>
        <Segment active={!loop} onSelect={() => props.onLoopChange(false)}>
          One way
        </Segment>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="plan-distance" className="flex items-baseline justify-between text-sm text-muted-foreground">
          Distance
          <span className="text-2xl font-extrabold text-foreground tabular-nums">
            {distanceKm.toFixed(1)} <span className="text-base font-semibold">km</span>
          </span>
        </label>
        <input
          id="plan-distance"
          type="range"
          min={PLAN_DISTANCE.min}
          max={PLAN_DISTANCE.max}
          step={PLAN_DISTANCE.step}
          value={distanceKm}
          onChange={(event) => props.onDistanceChange(Number(event.target.value))}
          className="accent-ember"
        />
      </div>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">
          {hasStart ? (
            <Flag className="size-4 text-ok" aria-hidden="true" />
          ) : (
            <MapPin className="size-4" aria-hidden="true" />
          )}
          {hasStart ? "Starts at your flag" : "Click the map to choose where it starts"}
        </span>
        {hasStart ? (
          <button
            type="button"
            onClick={props.onClearStart}
            className="rounded-md font-medium text-ember outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Remove
          </button>
        ) : null}
      </div>

      {draft ? (
        <div className="flex flex-col gap-1" aria-live="polite">
          <p className="text-sm text-muted-foreground">Your route</p>
          <p className="text-5xl font-extrabold tracking-tight tabular-nums">
            {routeKilometers(draft.pathMeters)} <span className="text-2xl font-semibold">km</span>
          </p>
          <p className="text-sm text-muted-foreground tabular-nums">
            {routeMinutes(draft.pathMeters)} min · +{formatPercent(draft.shareGain)} of the city
          </p>
        </div>
      ) : null}

      {message ? (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}

      {draft ? (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={props.onSave}
            disabled={busy != null || saved}
            className={cn(CAPSULE, "flex-1 bg-ember text-white hover:bg-ember/90")}
          >
            {busy === "saving" ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : null}
            {saved ? "Saved to your profile" : "Save for my phone"}
          </button>
          <button
            type="button"
            onClick={props.onGenerate}
            disabled={busy != null}
            aria-label="Another route"
            className={cn(CAPSULE, "aspect-square bg-white/[0.08] px-0 hover:bg-white/[0.14]")}
          >
            <RefreshCw className={cn("size-5", busy === "planning" && "animate-spin")} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={props.onGenerate}
          disabled={busy != null || city == null}
          className={cn(CAPSULE, "bg-ember text-white hover:bg-ember/90")}
        >
          {busy === "planning" ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <Route className="size-5" aria-hidden="true" />
          )}
          {busy === "planning" ? "Choosing streets" : "Generate a route"}
        </button>
      )}
    </section>
  );
}
