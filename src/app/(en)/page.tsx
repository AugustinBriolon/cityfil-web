import type { Metadata } from "next";

import { landingCopy } from "@/components/landing/landing-copy";
import { LandingPage } from "@/components/landing/landing-page";
import { appUrl } from "@/lib/hosts/host-routing";
import { HOME_PAIR, pageAlternates } from "@/lib/language-alternates";

export const metadata: Metadata = {
  title: landingCopy.en.metaTitle,
  description: landingCopy.en.metaDescription,
  alternates: pageAlternates(HOME_PAIR, "en"),
};

export default function HomePage() {
  return <LandingPage locale="en" signInHref={appUrl("/login", process.env.APP_HOST)} />;
}
