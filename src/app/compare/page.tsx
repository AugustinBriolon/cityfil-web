import type { Metadata } from "next";

import { ComparePage } from "@/components/compare/compare-page";
import { comparisonCopy } from "@/components/compare/comparison";

export const metadata: Metadata = {
  title: comparisonCopy.en.metaTitle,
  description: comparisonCopy.en.metaDescription,
  alternates: { canonical: "/compare", languages: { en: "/compare", fr: "/fr/compare" } },
};

export default function EnglishComparePage() {
  return <ComparePage locale="en" />;
}
