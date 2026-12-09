import { describe, expect, it } from "vitest";

import { parseCityGuide } from "./city-guide";

const GUIDE = `---
auteur: Augustin
mis_a_jour: 2026-12-09
---

Le parc Pierre-Lagravère longe la Seine
sur deux kilomètres.

## Les quais

Plats, éclairés, idéals le soir.
`;

describe("parseCityGuide", () => {
  it("reads the header, paragraphs and subheadings", () => {
    expect(parseCityGuide(GUIDE)).toEqual({
      author: "Augustin",
      updated: "2026-12-09",
      blocks: [
        { kind: "paragraph", text: "Le parc Pierre-Lagravère longe la Seine sur deux kilomètres." },
        { kind: "heading", text: "Les quais" },
        { kind: "paragraph", text: "Plats, éclairés, idéals le soir." },
      ],
    });
  });

  it("says what is wrong with a broken file", () => {
    expect(() => parseCityGuide("Pas d'en-tête")).toThrow("header");
    expect(() => parseCityGuide("---\nmis_a_jour: 2026-12-09\n---\nTexte")).toThrow("auteur");
    expect(() => parseCityGuide("---\nauteur: A\nmis_a_jour: hier\n---\nTexte")).toThrow("mis_a_jour");
    expect(() => parseCityGuide("---\nauteur: A\nmis_a_jour: 2026-12-09\n---\n## Seul titre")).toThrow("no text");
  });

  it("keeps markup as plain text", () => {
    const guide = parseCityGuide("---\nauteur: A\nmis_a_jour: 2026-12-09\n---\n<script>alert(1)</script>");
    expect(guide.blocks[0]).toEqual({ kind: "paragraph", text: "<script>alert(1)</script>" });
  });
});
