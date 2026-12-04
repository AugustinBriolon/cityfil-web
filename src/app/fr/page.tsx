import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { landingCopy } from "@/components/landing/landing-copy";
import { LandingPage } from "@/components/landing/landing-page";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = {
  title: landingCopy.fr.metaTitle,
  description: landingCopy.fr.metaDescription,
  alternates: { canonical: "/fr", languages: { en: "/", fr: "/fr" } },
};

/** The home page in French: where most runners are. The rest of the web app stays in English for now. */
export default async function FrenchHomePage() {
  if (await getCurrentUser()) redirect("/globe");
  return (
    <div lang="fr">
      <LandingPage locale="fr" />
    </div>
  );
}
