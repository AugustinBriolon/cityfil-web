import type { Metadata } from "next";

import { guideCopy } from "@/components/guide/guide-copy";
import { GuidePage } from "@/components/guide/guide-page";

export const metadata: Metadata = {
  title: guideCopy.fr.metaTitle,
  description: guideCopy.fr.metaDescription,
  alternates: {
    canonical: "/fr/run-every-street",
    languages: { en: "/run-every-street", fr: "/fr/run-every-street" },
  },
};

/** The guide in French, marked as such for readers and crawlers: the root layout says English. */
export default function FrenchGuidePage() {
  return (
    <div lang="fr">
      <GuidePage locale="fr" />
    </div>
  );
}
