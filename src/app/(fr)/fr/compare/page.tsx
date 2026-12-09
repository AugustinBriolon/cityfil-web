import type { Metadata } from "next";

import { ComparePage } from "@/components/compare/compare-page";
import { comparisonCopy } from "@/components/compare/comparison";
import { COMPARE_PAIR, pageAlternates } from "@/lib/language-alternates";

export const metadata: Metadata = {
  title: comparisonCopy.fr.metaTitle,
  description: comparisonCopy.fr.metaDescription,
  alternates: pageAlternates(COMPARE_PAIR, "fr"),
};

/** The comparison in French. */
export default function FrenchComparePage() {
  return <ComparePage locale="fr" />;
}
