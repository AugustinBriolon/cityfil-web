import { describe, expect, it } from "vitest";

import { parseArticle, parseInlines } from "./article";

const SOURCE = `---
titre: Combien de temps pour courir Paris ?
description: 1 531 km de rues, 154 sorties.
auteur: Augustin
publie_le: 2026-12-09
brouillon: oui
requete: courir toutes les rues de paris
---

Paris compte [1 531 km de rues](/fr/courir/paris).

## Le calcul

| Sortie | Sorties |
|---|---|
| 10 km | 154 |

- Une [boucle](https://cityfil.run/fr/generateur-parcours) par semaine
- Trois ans
`;

describe("parseArticle", () => {
  it("reads the header and every kind of block", () => {
    const article = parseArticle("courir-paris", SOURCE);
    expect(article).toMatchObject({
      slug: "courir-paris",
      title: "Combien de temps pour courir Paris\u202f?",
      author: "Augustin",
      published: "2026-12-09",
      updated: "2026-12-09",
      draft: true,
      query: "courir toutes les rues de paris",
    });
    expect(article.blocks.map((block) => block.kind)).toEqual(["paragraph", "heading", "table", "list"]);
    expect(article.blocks[2]).toEqual({ kind: "table", header: ["Sortie", "Sorties"], rows: [["10\u00a0km", "154"]] });
  });

  it("names what is missing or broken", () => {
    expect(() => parseArticle("x", SOURCE.replace("titre: Combien de temps pour courir Paris ?\n", ""))).toThrow(
      "titre",
    );
    expect(() => parseArticle("x", SOURCE.replace("publie_le: 2026-12-09", "publie_le: hier"))).toThrow("publie_le");
  });
});

describe("parseInlines", () => {
  it("turns links into links and keeps the rest as text", () => {
    expect(parseInlines("Voir [Paris](/fr/courir/paris) ici")).toEqual([
      { kind: "text", text: "Voir " },
      { kind: "link", text: "Paris", href: "/fr/courir/paris" },
      { kind: "text", text: " ici" },
    ]);
  });

  it("refuses links that could run code or leave through a protocol-relative address", () => {
    expect(() => parseInlines("[x](javascript:alert(1))")).toThrow("must start with");
    expect(() => parseInlines("[x](//evil.example)")).toThrow("must start with");
    expect(() => parseInlines("[x](http://insecure.example)")).toThrow("must start with");
  });
});
