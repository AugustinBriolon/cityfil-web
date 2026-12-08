import type { Metadata } from "next";

import { guideCopy } from "@/components/guide/guide-copy";
import { GuidePage } from "@/components/guide/guide-page";

export const metadata: Metadata = {
  title: guideCopy.en.metaTitle,
  description: guideCopy.en.metaDescription,
  alternates: { canonical: "/run-every-street", languages: { en: "/run-every-street", fr: "/fr/run-every-street" } },
};

export default function EnglishGuidePage() {
  return <GuidePage locale="en" />;
}
