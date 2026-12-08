import { founderQuoteJsonLd } from "@/components/brand/founder-quote";
import type { LandingLocale } from "@/components/landing/landing-copy";
import { SITE_URL } from "@/lib/site-url";

import { COMPARED_APPS, COMPARISON_CHECKED_ON, comparisonCopy } from "./comparison";

/** The comparison as a schema.org article: what it is about, in which language, and how fresh its facts are. */
export function comparisonJsonLd(locale: LandingLocale) {
  const copy = comparisonCopy[locale];
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: copy.title,
    description: copy.metaDescription,
    inLanguage: locale,
    url: `${SITE_URL}${copy.path}`,
    // The facts are only as fresh as the day the other apps' pages were last read.
    dateModified: COMPARISON_CHECKED_ON,
    author: { "@type": "Organization", name: "Cityfil", url: SITE_URL },
    about: COMPARED_APPS.map((name) => ({ "@type": "SoftwareApplication", name })),
    hasPart: founderQuoteJsonLd(locale),
  };
}
