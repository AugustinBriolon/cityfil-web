import type { Metadata } from "next";

import { ComparePage } from "@/components/compare/compare-page";
import { comparisonCopy } from "@/components/compare/comparison";
import { COMPARE_PAIR, pageAlternates } from "@/lib/language-alternates";

export const metadata: Metadata = {
  title: comparisonCopy.en.metaTitle,
  description: comparisonCopy.en.metaDescription,
  alternates: pageAlternates(COMPARE_PAIR, "en"),
};

export default function EnglishComparePage() {
  return <ComparePage locale="en" />;
}
