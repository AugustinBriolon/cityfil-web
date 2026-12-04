import { Crown, Flag, Medal } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AppStoreButton } from "@/components/brand/app-store-button";
import { CityfilLogo } from "@/components/brand/cityfil-logo";

import { HeroMap } from "./hero-map";
import { landingCopy, type LandingChapter, type LandingLocale } from "./landing-copy";
import { LandingStage } from "./landing-stage";

const LINK =
  "rounded-md text-sm text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
const TITLE_ICONS = [Flag, Medal, Crown] as const;

/** A phone-shaped frame around a real app capture. */
function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`relative aspect-[660/1434] overflow-hidden rounded-[2.4rem] border border-white/10 bg-black shadow-2xl shadow-black/60 ${className}`}
    >
      {children}
    </div>
  );
}

function Shot({
  locale,
  chapter,
  priority = false,
}: {
  locale: LandingLocale;
  chapter: LandingChapter;
  priority?: boolean;
}) {
  return (
    <Image
      src={`/marketing/${locale}/${chapter.shot}.webp`}
      alt={chapter.shotAlt}
      width={660}
      height={1434}
      sizes="(min-width: 1024px) 320px, 70vw"
      className="size-full object-cover"
      priority={priority}
    />
  );
}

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
        <section
          data-hero-section
          className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-16 sm:items-center sm:pb-0"
        >
          <div data-hero-map className="absolute inset-0 -z-10 flex items-center justify-center">
            <HeroMap
              label={copy.hero.mapAlt}
              className="h-full w-auto max-w-none min-w-full [mask-image:radial-gradient(70%_70%_at_50%_45%,#000_45%,transparent)] opacity-90"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-space via-space/70 to-transparent sm:bg-gradient-to-r" />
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
              <span className="text-sm text-muted-foreground">{copy.hero.facts}</span>
            </div>
            <ul data-hero className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1 w-6 rounded-full bg-ember" />
                {copy.legend.covered}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1 w-6 rounded-full bg-gold/60" />
                {copy.legend.remaining}
              </li>
            </ul>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-x-16 px-6 lg:grid-cols-[1fr_20rem]">
          <div className="flex flex-col">
            {copy.chapters.map((chapter) => (
              <article
                key={chapter.id}
                data-chapter={chapter.id}
                className="flex flex-col justify-center gap-5 py-16 lg:min-h-[85vh] lg:py-0"
              >
                <p data-reveal className="eyebrow text-ember">
                  {chapter.eyebrow}
                </p>
                <h2
                  data-reveal
                  className="max-w-xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl"
                >
                  {chapter.title}
                </h2>
                <p data-reveal className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
                  {chapter.body}
                </p>
                {chapter.id === "handoff" ? (
                  <Link
                    data-reveal
                    href="/login"
                    className="inline-flex min-h-12 w-fit items-center rounded-full bg-white/[0.08] px-5 text-sm font-semibold transition-colors duration-150 ease-out outline-none hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {copy.nav.signIn}
                  </Link>
                ) : null}
                {/* On a narrow screen each chapter carries its own capture; a wide one pins a single phone beside them. */}
                <PhoneFrame className="mt-4 w-[70%] max-w-xs self-center lg:hidden">
                  <Shot locale={locale} chapter={chapter} />
                </PhoneFrame>
              </article>
            ))}
          </div>
          <div className="relative max-lg:hidden">
            <div className="sticky top-[calc(50vh-21.7rem)]">
              <PhoneFrame className="w-80">
                {copy.chapters.map((chapter, index) => (
                  <div
                    key={chapter.id}
                    data-shot={chapter.id}
                    className={`absolute inset-0 ${index === 0 ? "" : "opacity-0"}`}
                    aria-hidden={index === 0 ? undefined : true}
                  >
                    <Shot locale={locale} chapter={chapter} priority={index === 0} />
                  </div>
                ))}
              </PhoneFrame>
            </div>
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
