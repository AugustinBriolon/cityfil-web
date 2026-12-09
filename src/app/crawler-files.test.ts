import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { FOUNDER_QUOTE } from "@/components/brand/founder-quote";

import robots from "./robots";
import sitemap from "./sitemap";

describe("crawler files", () => {
  it("opens the public pages and keeps signed-in pages and the API out", () => {
    const { rules, sitemap: sitemapUrl } = robots();
    const groups = [rules].flat();
    expect(groups.map(({ userAgent }) => userAgent)).toEqual(["*", expect.arrayContaining(["GPTBot", "ClaudeBot"])]);
    for (const group of groups) {
      expect(group.allow).toBe("/");
      expect(group.disallow).toEqual(expect.arrayContaining(["/api/", "/admin", "/account", "/globe"]));
    }
    expect(sitemapUrl).toEqual(["https://cityfil.run/sitemap.xml", "https://cityfil.run/fr/courir/sitemap.xml"]);
  });

  it("lists the public pages, both languages of the home page linked to each other", async () => {
    const entries = await sitemap();
    expect(entries.map(({ url }) => url)).toEqual([
      "https://cityfil.run",
      "https://cityfil.run/fr",
      "https://cityfil.run/run-every-street",
      "https://cityfil.run/fr/courir-toutes-les-rues",
      "https://cityfil.run/compare",
      "https://cityfil.run/fr/compare",
      "https://cityfil.run/support",
      "https://cityfil.run/privacy",
      "https://cityfil.run/fr/courir",
      "https://cityfil.run/fr/generateur-parcours",
      "https://cityfil.run/fr/blog",
      "https://cityfil.run/fr/presse",
    ]);
    expect(entries[1]?.alternates?.languages).toEqual({
      en: "https://cityfil.run",
      fr: "https://cityfil.run/fr",
      "x-default": "https://cityfil.run",
    });
  });

  it("quotes the founder in llms.txt word for word", () => {
    // llms.txt is a static file: this catches the quote drifting from the one the pages show.
    expect(readFileSync("public/llms.txt", "utf8")).toContain(`"${FOUNDER_QUOTE.en.text}"`);
  });
});
