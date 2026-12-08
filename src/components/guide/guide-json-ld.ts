import type { LandingLocale } from "@/components/landing/landing-copy";
import { SITE_URL } from "@/lib/site-url";

import { guideCopy } from "./guide-copy";

/** The guide as a schema.org HowTo: the same steps the page shows, in its language. */
export function guideJsonLd(locale: LandingLocale) {
  const copy = guideCopy[locale];
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: copy.title,
    description: copy.metaDescription,
    inLanguage: locale,
    url: `${SITE_URL}${copy.path}`,
    step: copy.steps.map(({ name, text }, index) => ({ "@type": "HowToStep", position: index + 1, name, text })),
  };
}
