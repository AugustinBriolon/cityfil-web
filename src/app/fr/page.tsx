import type { Metadata } from "next";

import { landingCopy } from "@/components/landing/landing-copy";
import { LandingPage } from "@/components/landing/landing-page";
import { appUrl } from "@/lib/hosts/host-routing";

export const metadata: Metadata = {
  title: landingCopy.fr.metaTitle,
  description: landingCopy.fr.metaDescription,
  alternates: { canonical: "/fr", languages: { en: "/", fr: "/fr" } },
};

/** The home page in French: where most runners are. The rest of the web app stays in English for now. */
export default function FrenchHomePage() {
  return (
    <div lang="fr">
      <LandingPage locale="fr" signInHref={appUrl("/login", process.env.APP_HOST)} />
    </div>
  );
}
