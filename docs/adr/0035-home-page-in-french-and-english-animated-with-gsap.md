# 35. The home page in French and English, animated with GSAP

Date: 2026-12-04

## Status

Accepted.

## Context

The public home page was four English sections with one fade. Most runners Cityfil is built for are in
Île-de-France, the iPhone app and its App Store page are in French and English, and the page said little about
what the app does. The rest of the web app animates with Motion (`motion/react`), which has no scroll timeline
tied to SVG stroke drawing.

## Decision

- **Two pages, `/` in English and `/fr` in French**, from one component and one copy file
  (`src/components/landing/landing-copy.ts`), with `hreflang` alternates and a link to the other language. A test
  keeps both languages scene for scene. This is the one exception to "UI copy is in English": the signed-in web
  app stays English until it has a real translation layer.
- **The page is complete without motion.** The server renders every block of words, title and answer in its final state;
  motion only starts things from an earlier state. A unit test renders the page with the motion module mocked out.
- **GSAP for this page only** (`gsap`, `@gsap/react`, with ScrollTrigger and DrawSVG), in one module,
  `use-landing-motion.ts`, hooked to the markup by `data-*` attributes. Motion stays the library of the signed-in app.
  The hook is called by the component that owns the scoped root: a child's effects run before its parent's ref is set.
- **One map tells the whole story.** A first version showed six chapters beside a pinned phone: six times the same
  block, and the product seen only through the iPhone although there is a web app. The page now keeps one full-screen
  map in place (`street-stage.tsx`, `position: sticky`) while short blocks of words scroll past. Each block moves the
  map to a state listed in `landing-scenes.ts`: the runs light up and a share counts to 34%, the streets left turn
  gold, a route is drawn, the same map enters a browser window (the web planner), then a phone, then gives way to a
  podium. States are destinations, not steps, so scrolling back replays them.
- **Only transforms, opacity and SVG stroke offsets move.** Scrolling is the browser's own: no smooth-scroll library,
  no pinning by script. `prefers-reduced-motion` gets the same states, applied at once.
- **The map is a real city.** `scripts/build-hero-streets.ts` turns a city's street lines into one SVG path, plus
  seeded walks along connected streets: nine drawn as runs, one as the planned route. The streets are Montreuil's
  (© OpenStreetMap contributors, credited in the footer); the walks, the 34%, the route's figures and the podium are
  made up, and deterministic.
- **One real device, one real screen.** The phone scene shows Apple's iPhone 17 Pro Max product bezel (Cosmic Orange,
  the closest to ember) around a raw capture of the app's ready route, `store-work/raw69/{fr,en}/03-route.png`. The
  bezel's screen opening is exactly 1320 × 2868 at (75, 66), the capture's size, so the capture is pasted unscaled,
  cut to the bezel's own screen shape (its rounded corners), under the unaltered bezel and the result exported as `public/marketing/{fr,en}/iphone-route.webp` (1100 px wide,
  WebP quality 92, served as is: the image optimizer's second compression blurred the app's text). Apple's product images may show an app in its marketing but must not be altered; only the screen is ours.
  The bezel comes from the frames Koubou caches in `~/.koubou/frames/<version>/`. A drawn phone was tried first and
  read as a toy next to the real thing. The browser window stays drawn in markup: its screen is the live map.

## Consequences

- Measured on a production build: the page loads 213 kB of gzipped scripts, against 292 kB before.
- Without JavaScript the map shows finished (every run and the route) and none of the overlays; every block of words
  is there.
- Copy changes are made twice, once per language; the test fails if a scene exists in only one.
- The App Store button keeps Apple's English wording on the French page.
