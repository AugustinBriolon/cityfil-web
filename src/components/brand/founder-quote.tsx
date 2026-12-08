import { cn } from "@/lib/utils";

import { SITE_URL } from "@/lib/site-url";

const FOUNDER_NAME = "Augustin";

function quote(text: string, role: string) {
  return { text, role, author: `${FOUNDER_NAME}, ${role}` };
}

/** Why Cityfil exists, in its founder's own words. He approved both languages: do not reword them for him. */
export const FOUNDER_QUOTE = {
  en: quote(
    "Most runners I know have one loop and run it for years. Cityfil is built to break it: you give a distance, it sends you down the streets you've never run.",
    "founder of Cityfil",
  ),
  fr: quote(
    "La plupart des coureurs que je connais ont une boucle, et la refont pendant des années. Cityfil est fait pour la casser : tu donnes une distance, il t'envoie dans les rues que tu n'as jamais courues.",
    "fondateur de Cityfil",
  ),
};

/** The same quote as a schema.org Quotation, so answer engines can cite it with its author. */
export function founderQuoteJsonLd(locale: keyof typeof FOUNDER_QUOTE) {
  const { text, role } = FOUNDER_QUOTE[locale];
  return {
    "@type": "Quotation",
    text,
    inLanguage: locale,
    creator: {
      "@type": "Person",
      name: FOUNDER_NAME,
      jobTitle: role,
      worksFor: { "@type": "Organization", name: "Cityfil", url: SITE_URL },
    },
  };
}

/** The quote as a figure, so readers and crawlers both see who said it. `className` sizes the words. */
export function FounderQuote({ locale, className }: { locale: keyof typeof FOUNDER_QUOTE; className?: string }) {
  const { text, author } = FOUNDER_QUOTE[locale];
  return (
    <figure className="flex flex-col gap-4">
      <blockquote className={cn("border-l-2 border-ember pl-5 leading-snug font-medium text-pretty", className)}>
        <p>{text}</p>
      </blockquote>
      <figcaption className="pl-5 text-sm text-muted-foreground">{author}</figcaption>
    </figure>
  );
}
