import Link from "next/link";

import { BackLink } from "@/components/app/back-link";
import { JsonLd } from "@/components/app/json-ld";
import { AppStoreButton } from "@/components/brand/app-store-button";
import { CityfilLogo } from "@/components/brand/cityfil-logo";
import type { LandingLocale } from "@/components/landing/landing-copy";

import { guideCopy } from "./guide-copy";
import { guideJsonLd } from "./guide-json-ld";

const LINK_CLASS =
  "text-foreground underline underline-offset-4 outline-none hover:text-ember focus-visible:ring-2 focus-visible:ring-ring";
const SECTION_TITLE = "text-2xl font-semibold tracking-tight";
const BODY = "text-base leading-relaxed text-muted-foreground";

/** How to run every street of a city: a method that works with any tool, and where Cityfil does a step. */
export function GuidePage({ locale }: { locale: LandingLocale }) {
  const copy = guideCopy[locale];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-12 px-6 pt-[max(3rem,env(safe-area-inset-top,0px))] pb-[max(3rem,env(safe-area-inset-bottom,0px))] sm:pt-[max(4rem,env(safe-area-inset-top,0px))]">
      <JsonLd data={guideJsonLd(locale)} />
      <header className="flex items-center justify-between gap-4">
        <CityfilLogo className="text-base" />
        <BackLink href={copy.home.href} label={copy.home.label} />
      </header>

      <div className="flex flex-col gap-3">
        <p className="eyebrow text-ember">{copy.eyebrow}</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">{copy.title}</h1>
        <p className={BODY}>{copy.intro}</p>
        <p className="text-sm">
          <Link href={copy.other.href} hrefLang={copy.other.hrefLang} lang={copy.other.hrefLang} className={LINK_CLASS}>
            {copy.other.label}
          </Link>
        </p>
      </div>

      <section aria-labelledby="steps" className="flex flex-col gap-6">
        <h2 id="steps" className={SECTION_TITLE}>
          {copy.stepsTitle}
        </h2>
        <ol className="flex flex-col gap-6">
          {copy.steps.map((step, index) => (
            <li key={step.name} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ember/15 text-sm font-semibold text-ember"
              >
                {index + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-semibold tracking-tight">{step.name}</h3>
                <p className={BODY}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="time" className="flex flex-col gap-3">
        <h2 id="time" className={SECTION_TITLE}>
          {copy.timeTitle}
        </h2>
        <p className={BODY}>{copy.timeText}</p>
      </section>

      <section aria-labelledby="tools" className="flex flex-col gap-4">
        <h2 id="tools" className={SECTION_TITLE}>
          {copy.toolsTitle}
        </h2>
        <ul className="flex flex-col gap-3">
          {copy.tools.map((tool) => (
            <li key={tool.name} className={BODY}>
              <a href={tool.href} className={`${LINK_CLASS} font-semibold`}>
                {tool.name}
              </a>
              {/* French sets a space before the colon. */}
              {locale === "fr" ? " : " : ": "}
              {tool.text}
            </li>
          ))}
        </ul>
        <p className={BODY}>
          <Link href={copy.compare.href} className={LINK_CLASS}>
            {copy.compare.label}
          </Link>
        </p>
      </section>

      <div>
        <AppStoreButton locale={locale} />
      </div>
    </main>
  );
}
