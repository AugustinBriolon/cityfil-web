import type { Metadata } from "next";

import { guideCopy } from "@/components/guide/guide-copy";
import { GuidePage } from "@/components/guide/guide-page";
import { GUIDE_PAIR, pageAlternates } from "@/lib/language-alternates";

export const metadata: Metadata = {
  title: guideCopy.en.metaTitle,
  description: guideCopy.en.metaDescription,
  alternates: pageAlternates(GUIDE_PAIR, "en"),
};

export default function EnglishGuidePage() {
  return <GuidePage locale="en" />;
}
