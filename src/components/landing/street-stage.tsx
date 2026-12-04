import { Navigation, Route } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import type { LandingCopy, LandingLocale } from "./landing-copy";
import { heroStreets } from "./hero-streets";
import { IphoneShot } from "./iphone-shot";
import { SHOWN_SHARE } from "./landing-scenes";
import { Podium } from "./podium";

// Everything outside a device frame is dimmed by the frame's own shadow, so what is inside reads as its screen.
const DIM_OUTSIDE = "shadow-[0_0_0_200vmax_rgb(7_8_15/0.86)]";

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
 * One thing shown over the map, centred in the stage's free area. Only its opacity and its own `scale` property
 * (through `--overlay-scale`) are animated: its position is plain layout, so it follows the window when resized.
 */
function Overlay({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      data-overlay={id}
      className="absolute inset-0 flex [scale:var(--overlay-scale,1)] items-center justify-center opacity-0"
    >
      {children}
    </div>
  );
}

/**
 * The page's one picture: a real city's streets, staying in place while the story moves on. Rendered in its last
 * useful state (every run and the route drawn, nothing on top), so it is a finished map without scripts; the
 * motion module moves it between the states of `SCENES` and shows the overlays one at a time.
 *
 * Layout: on a phone held upright the overlays use the top of the screen and the words sit below; wherever the
 * screen is wider than tall (`wide`), the words sit on the left and the overlays get the rest. Overlays are sized
 * from that free area, so they never cover the words and never leave the screen.
 *
 * Decorative for assistive technology beyond its label: the words beside it say everything it shows.
 */
export function StreetStage({ copy, locale }: { copy: LandingCopy; locale: LandingLocale }) {
  const [focusX, focusY] = heroStreets.routeFocus;
  // French keeps the sign on the number's line with a narrow no-break space.
  const percent = (share: number) => (locale === "fr" ? `${share}\u202f%` : `${share}%`);
  const viewBox = `0 0 ${heroStreets.width} ${heroStreets.height}`;

  return (
    <div className="sticky top-0 h-[100svh] overflow-hidden">
      {/* The map waits, unseen, for the motion to set its first state; without scripts it simply shows, finished. */}
      <noscript>
        <style>{"[data-map]{opacity:1}"}</style>
      </noscript>
      {/*
        Two layers under one moving wrapper: the 851 streets are a static image, cached apart from the page and
        only ever faded or moved, while the handful of lines that get drawn sit in their own small layer.
      */}
      <div
        data-map
        role="img"
        aria-label={copy.hero.mapAlt}
        className="absolute inset-0 opacity-0"
        style={{ transformOrigin: `${focusX}% ${focusY}%` }}
      >
        <Image data-streets src={heroStreets.streetsSrc} alt="" fill unoptimized className="object-cover opacity-40" />
        <svg
          aria-hidden="true"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {heroStreets.runs.map((run, index) => (
            <path key={index} data-run d={run} className="stroke-ember" strokeWidth={2.6} />
          ))}
          <path data-route d={heroStreets.route} stroke="#00388c" strokeWidth={6} />
          <path data-route d={heroStreets.route} className="stroke-route" strokeWidth={3.2} />
        </svg>
      </div>
      {/* Keeps the words readable over the map: darker toward the side they sit on. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space via-space/55 to-space/10 wide:bg-gradient-to-r wide:via-space/60" />

      {/* The free area: top of an upright phone, right of the words elsewhere. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[44svh] px-4 pt-16 wide:inset-y-0 wide:right-0 wide:left-[max(48%,min(30rem,52%))] wide:h-auto wide:px-8 wide:pt-16 wide:pb-8 short:pt-12"
      >
        <div className="relative size-full">
          {/* Where the planned route is brought to when no device frame is shown. */}
          <span data-anchor className="absolute top-1/2 left-1/2" />

          <Overlay id="counter">
            <div className="flex flex-col items-center text-center">
              <p
                data-counter
                data-suffix={locale === "fr" ? "\u202f%" : "%"}
                className="text-7xl font-extrabold tracking-tight text-ember tabular-nums sm:text-8xl xl:text-9xl"
              >
                {percent(SHOWN_SHARE)}
              </p>
              <p className="text-base text-muted-foreground sm:text-lg">{copy.stage.conquered}</p>
            </div>
          </Overlay>

          <Overlay id="left">
            <div className="flex flex-col items-center gap-3 text-center">
              <p className="text-4xl font-extrabold tracking-tight text-balance text-gold tabular-nums sm:text-5xl xl:text-6xl">
                {copy.stage.left}
              </p>
              <span className="h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-gold/25">
                <span className="block h-full rounded-full bg-ember" style={{ width: `${SHOWN_SHARE}%` }} />
              </span>
            </div>
          </Overlay>

          <Overlay id="route-card">
            <div className="w-72 max-w-full">
              <RouteCard meta={copy.stage.routeMeta} action={copy.stage.go} tint="ember" />
            </div>
          </Overlay>

          <Overlay id="browser">
            {/* As tall as the area allows, as wide as 16:10 asks, never wider than the area. */}
            <div
              className={`flex aspect-[16/10] h-full max-h-[34rem] max-w-full flex-col overflow-hidden rounded-2xl border border-white/20 ${DIM_OUTSIDE}`}
            >
              <div className="flex h-8 shrink-0 items-center gap-2 border-b border-white/10 bg-[oklch(0.2_0.02_265/0.95)] px-3">
                <span className="size-2.5 rounded-full bg-white/25" />
                <span className="size-2.5 rounded-full bg-white/25" />
                <span className="size-2.5 rounded-full bg-white/25" />
                <span className="ml-3 truncate rounded-full bg-white/10 px-3 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
                  {copy.stage.address}
                </span>
              </div>
              <div className="relative flex-1">
                <div className="absolute bottom-3 left-3 w-64 max-w-[calc(100%-1.5rem)] short:origin-bottom-left short:scale-90">
                  <RouteCard meta={copy.stage.routeMeta} action={copy.stage.save} tint="route" />
                </div>
              </div>
            </div>
          </Overlay>

          <Overlay id="phone">
            <div className="relative h-full max-h-[52rem]">
              {/* The phone's own glass: everything around it dims, as the map does around the browser window. */}
              <span className="absolute inset-x-[2%] inset-y-[0.7%] rounded-[16%/7.8%] shadow-[0_0_0_200vmax_rgb(7_8_15/0.8),0_40px_80px_-24px_rgb(0_0_0/0.9)]" />
              <IphoneShot locale={locale} />
            </div>
          </Overlay>

          <Overlay id="podium">
            <div className="origin-center [@media(max-height:620px)]:scale-75">
              <Podium
                city={copy.stage.city}
                standing={copy.stage.standing}
                runners={[
                  { name: copy.stage.podium[0] ?? "", share: percent(78) },
                  { name: copy.stage.podium[1] ?? "", share: percent(61) },
                  { name: copy.stage.podium[2] ?? "", share: percent(SHOWN_SHARE), isYou: true },
                ]}
              />
            </div>
          </Overlay>
        </div>
      </div>
    </div>
  );
}
