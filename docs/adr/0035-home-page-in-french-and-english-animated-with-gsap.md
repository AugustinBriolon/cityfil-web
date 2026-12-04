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
  keeps both languages chapter for chapter. This is the one exception to "UI copy is in English": the signed-in web
  app stays English until it has a real translation layer.
- **The page is complete without motion.** The server renders every chapter, title and answer in its final state;
  motion only starts things from an earlier state. A unit test renders the page with the motion module mocked out.
- **GSAP for this page only** (`gsap`, `@gsap/react`, with ScrollTrigger and DrawSVG), in one module,
  `use-landing-motion.ts`, hooked to the markup by `data-*` attributes. Motion stays the library of the signed-in app.
  The hook is called by the component that owns the scoped root: a child's effects run before its parent's ref is set.
- **Only transforms, opacity and SVG stroke offsets move.** Scrolling is the browser's own: no smooth-scroll library,
  no pinning by script (the phone is `position: sticky`). `prefers-reduced-motion` keeps the phone capture in step
  with the chapter being read and drops every other effect.
- **The hero is a real city.** `scripts/build-hero-streets.ts` turns a city's street lines into one SVG path, plus a
  few seeded walks along connected streets drawn as runs. The streets are Montreuil's (© OpenStreetMap contributors,
  credited in the footer); the runs are made up and deterministic.
- **App captures per language** in `public/marketing/{en,fr}/`, taken from the app, converted to WebP at 660 px.

## Consequences

- Measured on a production build: the page loads 213 kB of gzipped scripts, against 292 kB before.
- Without JavaScript on a wide screen the pinned phone only shows the first capture; every chapter's text is there.
- Copy changes are made twice, once per language; the test fails if a chapter exists in only one.
- The App Store button keeps Apple's English wording on the French page.
