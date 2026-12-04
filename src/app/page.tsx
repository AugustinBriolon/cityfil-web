import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { landingCopy } from "@/components/landing/landing-copy";
import { LandingPage } from "@/components/landing/landing-page";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = {
  title: landingCopy.en.metaTitle,
  description: landingCopy.en.metaDescription,
  alternates: { canonical: "/", languages: { en: "/", fr: "/fr" } },
};

export default async function HomePage() {
  if (await getCurrentUser()) redirect("/globe");
  return <LandingPage locale="en" />;
}
