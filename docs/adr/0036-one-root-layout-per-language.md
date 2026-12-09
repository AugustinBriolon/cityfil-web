# 36. One root layout per language

Date: 2026-12-09

## Status

Accepted.

## Context

French pages (`/fr`, `/fr/compare`, `/fr/run-every-street`) were served as `<html lang="en">` with a
`<div lang="fr">` inside, because the single root layout could not know the page's language. Bing reads the document
language, and Bing feeds ChatGPT and Copilot search; screen readers read the French copy with an English voice.
Reading the path in the root layout (a header set by `proxy.ts`) would make every page dynamic and lose static
rendering. The SEO/GEO brief (`docs/marketing/seo-geo-brief.md`, phase 0) also asked for `x-default` hreflang links.

## Decision

- **Two root layouts in route groups**: `src/app/(en)/layout.tsx` and `src/app/(fr)/layout.tsx`. Both render
  `RootShell` (`src/app/root-shell.tsx`) with their language and share its metadata and viewport. Every English or
  untranslated route lives under `(en)`; French routes live under `(fr)/fr`. API routes, crawler files and icons stay
  at `src/app`.
- **The site-wide share image is named in the shared metadata.** With no top-level layout, `app/opengraph-image.tsx`
  still serves `/opengraph-image` but no longer reaches pages by file convention.
- **Language pairs are declared once** (`src/lib/language-alternates.ts`): each pair gives a page's canonical and its
  `en`, `fr` and `x-default` (English) alternates, for page metadata and the sitemap alike.

## Consequences

- Moving between an English and a French page is a full page load (Next.js does this between root layouts). The two
  languages only link to each other from a language switch, so nothing is lost.
- A new French page goes under `(fr)/fr`; a new English one under `(en)`. Both groups must never resolve to the same
  path.
- Imports of server actions use the group in their path (`@/app/(en)/plan/actions`).
