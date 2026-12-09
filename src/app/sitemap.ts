import type { MetadataRoute } from "next";

import { CITIES_PATH, GENERATOR_PATH } from "@/components/city/city-copy";
import { COMPARE_PAIR, GUIDE_PAIR, HOME_PAIR, languageAlternates, type PagePair } from "@/lib/language-alternates";
import { SITE_URL } from "@/lib/site-url";

/** Both languages of a page, each listing the whole hreflang set. */
function pairEntries(pair: PagePair): MetadataRoute.Sitemap {
  const languages = languageAlternates(pair, SITE_URL);
  return [
    { url: languages.en, alternates: { languages } },
    { url: languages.fr, alternates: { languages } },
  ];
}

/** The public pages a visitor can land on without an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pairEntries(HOME_PAIR),
    ...pairEntries(GUIDE_PAIR),
    ...pairEntries(COMPARE_PAIR),
    { url: `${SITE_URL}/support` },
    { url: `${SITE_URL}/privacy` },
    { url: `${SITE_URL}${CITIES_PATH}` },
    { url: `${SITE_URL}${GENERATOR_PATH}` },
  ];
}
