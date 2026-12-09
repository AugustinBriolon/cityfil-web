import { describe, expect, it } from "vitest";

import { estimateImport, selectCommunes } from "./bulk-import";

const communes = [
  { osmRelationId: 1, name: "Petiteville", population: 4_000 },
  { osmRelationId: 2, name: "Colombes", population: 86_534 },
  { osmRelationId: 3, name: "Nanterre", population: 96_000 },
  { osmRelationId: 2, name: "Colombes", population: 86_534 },
  { osmRelationId: 4, name: "Sans population", population: null },
  { osmRelationId: 5, name: "Déjà importée", population: 50_000 },
];

describe("bulk import", () => {
  it("keeps communes above the threshold, not yet imported, largest first, each once", () => {
    expect(selectCommunes(communes, 20_000, new Set([5])).map(({ name }) => name)).toEqual(["Nanterre", "Colombes"]);
  });

  it("estimates street length and storage from population", () => {
    const estimate = estimateImport([{ osmRelationId: 2, name: "Colombes", population: 100_000 }]);
    expect(estimate).toEqual({ communes: 1, residents: 100_000, streetKm: 120, bytes: 1_560_000 });
  });
});
