import { describe, expect, it } from "vitest";

import { GUIDE_PAIR, HOME_PAIR, languageAlternates, pageAlternates } from "./language-alternates";

describe("language alternates", () => {
  it("points x-default at the English page", () => {
    expect(languageAlternates(GUIDE_PAIR)).toEqual({
      en: "/run-every-street",
      fr: "/fr/courir-toutes-les-rues",
      "x-default": "/run-every-street",
    });
  });

  it("writes the home page as the bare origin in absolute URLs", () => {
    expect(languageAlternates(HOME_PAIR, "https://cityfil.run")).toEqual({
      en: "https://cityfil.run",
      fr: "https://cityfil.run/fr",
      "x-default": "https://cityfil.run",
    });
  });

  it("makes each language its own canonical", () => {
    expect(pageAlternates(HOME_PAIR, "fr").canonical).toBe("/fr");
    expect(pageAlternates(HOME_PAIR, "en").canonical).toBe("/");
  });
});
