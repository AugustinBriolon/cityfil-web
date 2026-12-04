import { User } from "lucide-react";

import { cn } from "@/lib/utils";

export type PodiumRunner = { name: string; share: string; isYou?: boolean };

// Second, first, third: the order they stand in. Heights and medal tints are the phone's (112, 84 and 64 points).
const STEPS = [
  { place: 2, height: "h-[5.25rem]", medal: "from-silver/45 to-silver/15 text-silver" },
  { place: 1, height: "h-28", medal: "from-gold/50 to-gold/15 text-gold" },
  { place: 3, height: "h-16", medal: "from-bronze/50 to-bronze/15 text-bronze" },
] as const;

/**
 * A city's podium as the app draws it: three runners on glass steps tinted by their medal, the viewer ringed in
 * ember. `runners` is in finishing order (first, second, third). The steps carry `data-pedestal` so the page's
 * motion can raise them; without it they simply stand.
 */
export function Podium({ city, standing, runners }: { city: string; standing: string; runners: PodiumRunner[] }) {
  return (
    <div className="flex w-[19rem] max-w-full flex-col gap-5 rounded-[1.625rem] border border-white/10 bg-[oklch(0.2_0.02_265/0.78)] p-5 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.6)] backdrop-blur-xl">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-lg font-bold tracking-tight">{city}</p>
        <p className="text-xs text-muted-foreground tabular-nums">{standing}</p>
      </div>
      <ol className="flex items-end gap-2">
        {STEPS.map(({ place, height, medal }) => {
          const runner = runners[place - 1];
          if (!runner) return null;
          return (
            <li key={place} value={place} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-full bg-white/10 text-white/70",
                  runner.isYou && "bg-ember/20 text-ember ring-2 ring-ember",
                )}
              >
                <User className="size-5" aria-hidden="true" />
              </span>
              <p
                className={cn(
                  "w-full truncate text-center text-xs",
                  runner.isYou ? "font-semibold" : "text-muted-foreground",
                )}
              >
                {runner.name}
              </p>
              <p className="text-base leading-none font-extrabold tracking-tight tabular-nums">{runner.share}</p>
              {/* Glass step: tinted by the medal, brighter along the top edge where the light lands. */}
              <div
                data-pedestal
                className={cn(
                  "flex w-full origin-bottom items-start justify-center rounded-t-[1.125rem] border-t border-white/25 bg-gradient-to-b pt-2 text-2xl font-extrabold tabular-nums",
                  height,
                  medal,
                )}
              >
                {place}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
