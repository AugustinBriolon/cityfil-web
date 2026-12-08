import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { FOUNDER_QUOTE } from "@/components/brand/founder-quote";

import robots from "./robots";
import sitemap from "./sitemap";

describe("crawler files", () => {
  it("opens the public pages and keeps signed-in pages and the API out", () => {
    const { rules, sitemap: sitemapUrl } = robots();
    expect(rules).toEqual([expect.objectContaining({ userAgent: "*", allow: "/" })]);
    expect([rules].flat()[0]?.disallow).toEqual(expect.arrayContaining(["/api/", "/admin", "/account"]));
    expect(sitemapUrl).toBe("https://cityfil.run/sitemap.xml");
  });

  it("lists the public pages, both languages of the home page linked to each other", () => {
    const entries = sitemap();
    expect(entries.map(({ url }) => url)).toEqual([
      "https://cityfil.run",
      "https://cityfil.run/fr",
      "https://cityfil.run/run-every-street",
      "https://cityfil.run/fr/run-every-street",
      "https://cityfil.run/compare",
      "https://cityfil.run/fr/compare",
      "https://cityfil.run/support",
      "https://cityfil.run/privacy",
    ]);
    expect(entries[1]?.alternates?.languages).toEqual({ en: "https://cityfil.run", fr: "https://cityfil.run/fr" });
  });

  it("quotes the founder in llms.txt word for word", () => {
    // llms.txt is a static file: this catches the quote drifting from the one the pages show.
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`"${FOUNDER_QUOTE.en.text}"`);
  });
});
