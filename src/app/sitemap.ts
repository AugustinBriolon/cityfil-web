import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

const HOME_LANGUAGES = { en: SITE_URL, fr: `${SITE_URL}/fr` };

/** The public pages a visitor can land on without an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, alternates: { languages: HOME_LANGUAGES } },
    { url: `${SITE_URL}/fr`, alternates: { languages: HOME_LANGUAGES } },
    { url: `${SITE_URL}/support` },
    { url: `${SITE_URL}/privacy` },
  ];
}
