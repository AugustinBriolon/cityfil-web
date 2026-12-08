import { describe, expect, it } from "vitest";

import { landingCopy } from "./landing-copy";
import { landingJsonLd } from "./landing-json-ld";

describe("landingJsonLd", () => {
  it("describes the app as a free iPhone app at the page's own address", () => {
    const [app] = landingJsonLd("fr")["@graph"];
    expect(app).toMatchObject({
      "@type": "MobileApplication",
      url: "https://cityfil.run/fr",
      description: landingCopy.fr.hero.definition,
      operatingSystem: "iOS",
      offers: { price: "0" },
    });
    expect(landingJsonLd("en")["@graph"][0]).toMatchObject({ url: "https://cityfil.run" });
  });

  it("carries every answer the page shows", () => {
    const faq = landingJsonLd("en")["@graph"][1];
    expect(faq).toMatchObject({ "@type": "FAQPage" });
    expect(faq?.mainEntity?.map(({ name }) => name)).toEqual(
      landingCopy.en.answers.items.map(({ question }) => question),
    );
  });
});
