import type { Metadata } from "next";

import { landingCopy } from "@/components/landing/landing-copy";
import { LandingPage } from "@/components/landing/landing-page";
import { appUrl } from "@/lib/hosts/host-routing";
import { HOME_PAIR, pageAlternates } from "@/lib/language-alternates";

export const metadata: Metadata = {
  title: landingCopy.fr.metaTitle,
  description: landingCopy.fr.metaDescription,
  alternates: pageAlternates(HOME_PAIR, "fr"),
};

/** The home page in French: where most runners are. The rest of the web app stays in English for now. */
export default function FrenchHomePage() {
  return <LandingPage locale="fr" signInHref={appUrl("/login", process.env.APP_HOST)} />;
}
