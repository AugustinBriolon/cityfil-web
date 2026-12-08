import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-url";

const HOME_LANGUAGES = { en: SITE_URL, fr: `${SITE_URL}/fr` };
const GUIDE_LANGUAGES = { en: `${SITE_URL}/run-every-street`, fr: `${SITE_URL}/fr/run-every-street` };
const COMPARE_LANGUAGES = { en: `${SITE_URL}/compare`, fr: `${SITE_URL}/fr/compare` };

/** The public pages a visitor can land on without an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, alternates: { languages: HOME_LANGUAGES } },
    { url: `${SITE_URL}/fr`, alternates: { languages: HOME_LANGUAGES } },
    { url: `${SITE_URL}/run-every-street`, alternates: { languages: GUIDE_LANGUAGES } },
    { url: `${SITE_URL}/fr/run-every-street`, alternates: { languages: GUIDE_LANGUAGES } },
    { url: `${SITE_URL}/compare`, alternates: { languages: COMPARE_LANGUAGES } },
    { url: `${SITE_URL}/fr/compare`, alternates: { languages: COMPARE_LANGUAGES } },
    { url: `${SITE_URL}/support` },
    { url: `${SITE_URL}/privacy` },
  ];
}
