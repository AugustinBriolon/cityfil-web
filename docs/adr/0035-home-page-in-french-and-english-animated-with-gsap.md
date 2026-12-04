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
- **GSAP for this page only** (`gsap` with ScrollTrigger, DrawSVG and CustomEase), in one hook,
  `use-landing-motion.ts`, hooked to the markup by `data-*` attributes. It is imported dynamically once the page has
  rendered: the words and buttons never wait for its 51 kB, and the map, unseen until its first state is set, fades
  in a moment later. Motion stays the library of the signed-in app. GSAP does not read CSS `cubic-bezier()` strings
  (an unknown ease silently becomes its default), so the app's reveal curve is registered with CustomEase.
- **One map tells the whole story.** A first version showed six chapters beside a pinned phone: six times the same
  block, and the product seen only through the iPhone although there is a web app. The page now keeps one full-screen
  map in place (`street-stage.tsx`, `position: sticky`) while short blocks of words scroll past. Each block moves the
  map to a state listed in `landing-scenes.ts`: the runs light up and a share counts to 34%, the streets left turn
  gold, a route is drawn, the same map enters a browser window (the web planner), then a phone, then gives way to a
  podium. States are destinations, not steps, so scrolling back replays them.
- **Only transforms, opacity and SVG stroke offsets move.** Scrolling is the browser's own: no smooth-scroll library,
  no pinning by script. `prefers-reduced-motion` gets the same states, applied at once. Overlays are placed by layout
  alone; GSAP animates their opacity and a `--overlay-scale` variable read by the CSS `scale` property, never their
  transform, which it would otherwise rebuild from their centring offsets and leave stale after a resize or rotation.
  After either, the current scene is applied again without animating.
- **Two layouts, chosen by shape, not width.** A `wide` variant (`globals.css`) puts the words on the left and the
  overlays in the remaining area whenever the screen is at least 1024 px wide, or 640 px wide and wider than 4:3, so
  a phone held sideways gets it too; otherwise the overlays use the top 44% of the screen and the words sit below. A
  `short` variant tightens type under 700 px of height. Overlays are sized from their area, so they never cover the
  words: checked at 320×568, 390×844, 667×375, 844×390, 768×1024, 1024×768, 1280×800 and 1920×1080.
- **The map is a real city.** `scripts/build-hero-streets.ts` turns a city's street lines into a static SVG file
  (`public/marketing/montreuil-streets.svg`, 10 kB gzipped, cached apart from the page) plus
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

- Measured on a production build: 24.7 kB of gzipped HTML (the street network inline was 43.5 kB, sent twice) and
  250 kB of gzipped scripts before the page is interactive, GSAP's 51 kB following, against 292 kB before this ADR.
- Without JavaScript the map shows finished (every run and the route) and none of the overlays; every block of words
  is there.
- Copy changes are made twice, once per language; the test fails if a scene exists in only one.
- The App Store button keeps Apple's English wording on the French page.
