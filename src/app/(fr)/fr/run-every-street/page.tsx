import type { Metadata } from "next";

import { guideCopy } from "@/components/guide/guide-copy";
import { GuidePage } from "@/components/guide/guide-page";
import { GUIDE_PAIR, pageAlternates } from "@/lib/language-alternates";

export const metadata: Metadata = {
  title: guideCopy.fr.metaTitle,
  description: guideCopy.fr.metaDescription,
  alternates: pageAlternates(GUIDE_PAIR, "fr"),
};

/** The guide in French, marked as such for readers and crawlers: the root layout says English. */
export default function FrenchGuidePage() {
  return <GuidePage locale="fr" />;
}
