import type { Metadata } from "next";

import { ComparePage } from "@/components/compare/compare-page";
import { comparisonCopy } from "@/components/compare/comparison";

export const metadata: Metadata = {
  title: comparisonCopy.fr.metaTitle,
  description: comparisonCopy.fr.metaDescription,
  alternates: { canonical: "/fr/compare", languages: { en: "/compare", fr: "/fr/compare" } },
};

/** The comparison in French, marked as such for readers and crawlers: the root layout says English. */
export default function FrenchComparePage() {
  return (
    <div lang="fr">
      <ComparePage locale="fr" />
    </div>
  );
}
