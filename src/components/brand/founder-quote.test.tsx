import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FOUNDER_QUOTE, FounderQuote } from "./founder-quote";

describe("FounderQuote", () => {
  it.each(["en", "fr"] as const)("attributes the words to the founder (%s)", (locale) => {
    render(<FounderQuote locale={locale} />);
    const figure = screen.getByRole("figure");
    expect(figure.querySelector("blockquote")).toHaveTextContent(FOUNDER_QUOTE[locale].text);
    expect(figure.querySelector("figcaption")).toHaveTextContent(FOUNDER_QUOTE[locale].author);
  });
});
