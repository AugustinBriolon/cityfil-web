import { founderQuoteJsonLd } from "@/components/brand/founder-quote";
import { IOS_APP_STORE_URL } from "@/lib/ios-app-store";
import { SITE_URL } from "@/lib/site-url";

import { landingCopy, type LandingLocale } from "./landing-copy";

/** The home page as schema.org entities: the app, its answers and its founder's quote, in the words the page already shows. */
export function landingJsonLd(locale: LandingLocale) {
  const copy = landingCopy[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MobileApplication",
        name: "Cityfil",
        url: locale === "fr" ? `${SITE_URL}/fr` : SITE_URL,
        description: copy.hero.definition,
        inLanguage: locale,
        operatingSystem: "iOS",
        applicationCategory: "SportsApplication",
        downloadUrl: IOS_APP_STORE_URL,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: copy.answers.items.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
      founderQuoteJsonLd(locale),
      // A tuple, so each entry keeps its own type for callers that read one by position.
    ] as const,
  };
}
