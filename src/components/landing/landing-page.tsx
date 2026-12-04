import { Crown, Flag, Medal } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AppStoreButton } from "@/components/brand/app-store-button";
import { CityfilLogo } from "@/components/brand/cityfil-logo";

import { landingCopy, type LandingLocale } from "./landing-copy";
import { LandingStage } from "./landing-stage";
import { StreetStage } from "./street-stage";

const LINK =
  "rounded-md text-sm text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
const TITLE_ICONS = [Flag, Medal, Crown] as const;

/** Public home: what Cityfil is, shown with a city's real streets and the app's own screens. */
export function LandingPage({ locale }: { locale: LandingLocale }) {
  const copy = landingCopy[locale];
  const home = locale === "fr" ? "/fr" : "/";

  return (
    <LandingStage>
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 pt-[max(1.25rem,env(safe-area-inset-top,0px))]">
        <Link
          href={home}
          aria-label="Cityfil"
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CityfilLogo className="text-base" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5">
          <Link href={locale === "fr" ? "/" : "/fr"} hrefLang={locale === "fr" ? "en" : "fr"} className={LINK}>
            {copy.nav.otherLocale}
          </Link>
          <Link href="/support" className={`${LINK} max-sm:hidden`}>
            {copy.nav.support}
          </Link>
          <Link href="/login" className={LINK}>
            {copy.nav.signIn}
          </Link>
        </nav>
      </header>

      <main>
        {/* One map for the whole story: it stays in place while the words scroll past and change what it shows. */}
        <section className="relative">
          <StreetStage copy={copy} locale={locale} />
          <div className="relative -mt-[100svh]">
            <div data-scene="hero" className="flex min-h-[100svh] items-end pb-16 lg:items-center lg:pb-0">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6">
                <h1
                  data-hero
                  className="max-w-2xl text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-7xl"
                >
                  {copy.hero.title}
                </h1>
                <p data-hero className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
                  {copy.hero.body}
                </p>
                <div data-hero className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <AppStoreButton />
                  <Link
                    href="/login"
                    className="inline-flex h-12 items-center rounded-md border border-white/25 px-5 text-sm font-semibold transition-colors duration-150 ease-out outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copy.nav.signIn}
                  </Link>
                </div>
                <p data-hero className="text-sm text-muted-foreground">
                  {copy.hero.facts}
                </p>
              </div>
            </div>
            {copy.scenes.map((scene) => (
              <article
                key={scene.id}
                data-scene={scene.id}
                className="flex min-h-[100svh] items-end pb-10 lg:items-center lg:pb-0"
              >
                <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                  <div className="glass-panel flex max-w-md flex-col gap-3 rounded-[1.625rem] p-6 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                    <p className="eyebrow text-ember">{scene.eyebrow}</p>
                    <h2 className="text-3xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
                      {scene.title}
                    </h2>
                    <p className="text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                      {scene.body}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="titles" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-28">
          <div className="flex flex-col gap-4">
            <p data-reveal className="eyebrow text-ember">
              {copy.titles.eyebrow}
            </p>
            <h2
              id="titles"
              data-reveal
              className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl"
            >
              {copy.titles.title}
            </h2>
            <p data-reveal className="text-lg text-muted-foreground">
              {copy.titles.body}
            </p>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {copy.titles.items.map((item, index) => {
              const Icon = TITLE_ICONS[index] ?? Flag;
              return (
                <li key={item.name} data-reveal className="flex flex-col gap-3 rounded-[1.5rem] bg-white/[0.07] p-6">
                  <Icon className="size-6 text-gold" aria-hidden="true" />
                  <h3 className="text-xl font-semibold tracking-tight">{item.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="answers" className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 pb-28">
          <h2 id="answers" data-reveal className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {copy.answers.title}
          </h2>
          <div className="flex flex-col gap-3">
            {copy.answers.items.map((item) => (
              <details key={item.question} data-reveal className="group rounded-[1.375rem] bg-white/[0.07] px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="text-2xl leading-none text-ember transition-transform duration-200 ease-out group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pt-3 leading-relaxed text-pretty text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-6 pb-28 text-center">
          <h2
            data-reveal
            className="max-w-2xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl"
          >
            {copy.closing.title}
          </h2>
          <p data-reveal className="text-lg text-muted-foreground">
            {copy.closing.body}
          </p>
          <div data-reveal>
            <AppStoreButton />
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-6 border-t border-border px-6 py-8 pb-[max(2rem,env(safe-area-inset-bottom,0px))]">
        <nav aria-label="Footer" className="flex flex-wrap gap-5">
          <Link href="/support" className={LINK}>
            {copy.footer.support}
          </Link>
          <Link href="/privacy" className={LINK}>
            {copy.footer.privacy}
          </Link>
          <Link href="/login" className={LINK}>
            {copy.footer.web}
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-5">
          <a href="https://www.openstreetmap.org/copyright" className={`${LINK} text-xs`}>
            Map data © OpenStreetMap contributors
          </a>
          <Image src="/brand/strava/powered-by-strava-white.svg" alt="Powered by Strava" width={130} height={13} />
          <p className="text-sm text-muted-foreground">© 2026 Cityfil</p>
        </div>
      </footer>
    </LandingStage>
  );
}
