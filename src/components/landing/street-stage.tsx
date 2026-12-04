import { Navigation, Route } from "lucide-react";

import type { LandingCopy, LandingLocale } from "./landing-copy";
import { heroStreets } from "./hero-streets";
import { SHOWN_SHARE } from "./landing-scenes";

// Everything outside a device frame is dimmed by the frame's own shadow, so the map inside it reads as its screen.
const DIM_OUTSIDE = "shadow-[0_0_0_200vmax_rgb(7_8_15/0.86)]";
const PODIUM = [
  { place: 2, height: "h-16", tint: "bg-[#c7ccd9]", share: 61 },
  { place: 1, height: "h-24", tint: "bg-gold", share: 78 },
  { place: 3, height: "h-11", tint: "bg-[#d98f57]", share: 34 },
] as const;

function RouteCard({ meta, action, tint }: { meta: string; action: string; tint: "ember" | "route" }) {
  return (
    <div className="flex flex-col gap-3 rounded-[1.375rem] bg-[oklch(0.2_0.02_265/0.92)] p-4 backdrop-blur-xl">
      <p className="text-sm font-semibold tabular-nums">{meta}</p>
      <span
        className={`flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-white ${tint === "ember" ? "bg-ember" : "bg-route"}`}
      >
        {tint === "ember" ? (
          <Navigation className="size-4" aria-hidden="true" />
        ) : (
          <Route className="size-4" aria-hidden="true" />
        )}
        {action}
      </span>
    </div>
  );
}

/**
 * The page's one picture: a real city's streets, staying in place while the story moves on. Rendered in its last
 * useful state (every run and the route drawn, nothing on top), so it is a finished map without scripts; the
 * motion module moves it between the states of `SCENES` and shows the overlays one at a time.
 * Decorative for assistive technology beyond its label: the words beside it say everything it shows.
 */
export function StreetStage({ copy, locale }: { copy: LandingCopy; locale: LandingLocale }) {
  const [focusX, focusY] = heroStreets.routeFocus;
  const share = locale === "fr" ? `${SHOWN_SHARE} %` : `${SHOWN_SHARE}%`;

  return (
    <div className="sticky top-0 h-[100svh] overflow-hidden">
      {/* The map waits, unseen, for the motion to set its first state; without scripts it simply shows, finished. */}
      <noscript>
        <style>{"[data-map]{opacity:1}"}</style>
      </noscript>
      <svg
        data-map
        role="img"
        aria-label={copy.hero.mapAlt}
        viewBox={`0 0 ${heroStreets.width} ${heroStreets.height}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full opacity-0 will-change-transform"
        style={{ transformOrigin: `${focusX}% ${focusY}%` }}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path data-streets d={heroStreets.streets} className="stroke-gold" strokeWidth={1.3} opacity={0.4} />
        {heroStreets.runs.map((run, index) => (
          <path key={index} data-run d={run} className="stroke-ember" strokeWidth={2.6} />
        ))}
        <path data-route d={heroStreets.route} stroke="#00388c" strokeWidth={6} />
        <path data-route d={heroStreets.route} className="stroke-route" strokeWidth={3.2} />
      </svg>
      {/* Keeps the words readable over the map: darker toward the side they sit on. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space via-space/55 to-space/10 lg:bg-gradient-to-r lg:via-space/60" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Where the planned route is brought to when no device frame is shown: clear of the words. */}
        <span data-anchor className="absolute top-[28%] left-1/2 lg:top-1/2 lg:left-[64%]" />
        <div
          data-overlay="counter"
          className="absolute top-[18%] right-6 flex flex-col items-end opacity-0 lg:top-1/2 lg:right-[12%] lg:-translate-y-1/2"
        >
          <p
            data-counter
            data-suffix={locale === "fr" ? " %" : "%"}
            className="text-8xl font-extrabold tracking-tight text-ember tabular-nums sm:text-9xl"
          >
            {share}
          </p>
          <p className="text-lg text-muted-foreground">{copy.stage.conquered}</p>
        </div>

        <div
          data-overlay="left"
          className="absolute top-[20%] right-6 flex flex-col items-end gap-2 opacity-0 lg:top-1/2 lg:right-[12%] lg:-translate-y-1/2"
        >
          <p className="text-5xl font-extrabold tracking-tight text-gold tabular-nums sm:text-7xl">{copy.stage.left}</p>
          <span className="h-1.5 w-56 overflow-hidden rounded-full bg-gold/25">
            <span className="block h-full rounded-full bg-ember" style={{ width: `${SHOWN_SHARE}%` }} />
          </span>
        </div>

        <div
          data-overlay="route-card"
          className="absolute top-[16%] right-6 w-72 opacity-0 lg:top-1/2 lg:right-[10%] lg:-translate-y-1/2"
        >
          <RouteCard meta={copy.stage.routeMeta} action={copy.stage.go} tint="ember" />
        </div>

        <div
          data-overlay="browser"
          className={`absolute top-[8%] left-1/2 flex aspect-[4/3] w-[92vw] max-w-[60rem] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-white/20 opacity-0 lg:top-1/2 lg:left-[62%] lg:aspect-[16/10] lg:w-[58vw] lg:-translate-y-1/2 ${DIM_OUTSIDE}`}
        >
          <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/10 bg-[oklch(0.2_0.02_265/0.95)] px-3">
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="ml-3 rounded-full bg-white/10 px-3 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
              {copy.stage.address}
            </span>
          </div>
          <div className="relative flex-1">
            <div className="absolute bottom-3 left-3 w-64 max-w-[70%]">
              <RouteCard meta={copy.stage.routeMeta} action={copy.stage.save} tint="route" />
            </div>
          </div>
        </div>

        <div
          data-overlay="phone"
          className={`absolute top-[6%] left-1/2 aspect-[9/19] h-[52svh] -translate-x-1/2 rounded-[2.4rem] border-2 border-white/25 opacity-0 lg:top-1/2 lg:left-[66%] lg:h-[78svh] lg:-translate-y-1/2 ${DIM_OUTSIDE}`}
        >
          <span className="absolute top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
          <div className="absolute inset-x-2.5 bottom-2.5">
            <RouteCard meta={copy.stage.routeMeta} action={copy.stage.go} tint="ember" />
          </div>
        </div>

        <div
          data-overlay="podium"
          className="absolute top-[12%] right-6 flex items-end gap-3 opacity-0 lg:top-1/2 lg:right-[12%] lg:-translate-y-1/2"
        >
          {PODIUM.map(({ place, height, tint, share: podiumShare }) => (
            <div key={place} className="flex w-24 flex-col items-center gap-2">
              <p className="text-center text-xs leading-tight text-muted-foreground">{copy.stage.podium[place - 1]}</p>
              <p className="text-lg font-bold tabular-nums">
                {locale === "fr" ? `${podiumShare} %` : `${podiumShare}%`}
              </p>
              <div
                className={`flex w-full items-start justify-center rounded-t-[1.125rem] pt-2 text-sm font-bold text-black/70 ${height} ${tint}`}
              >
                {place}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
