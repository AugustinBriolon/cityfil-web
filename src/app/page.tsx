import type { Metadata } from "next";

import { landingCopy } from "@/components/landing/landing-copy";
import { LandingPage } from "@/components/landing/landing-page";
import { appUrl } from "@/lib/hosts/host-routing";

export const metadata: Metadata = {
  title: landingCopy.en.metaTitle,
  description: landingCopy.en.metaDescription,
  alternates: { canonical: "/", languages: { en: "/", fr: "/fr" } },
};

export default function HomePage() {
  return <LandingPage locale="en" signInHref={appUrl("/login", process.env.APP_HOST)} />;
}
