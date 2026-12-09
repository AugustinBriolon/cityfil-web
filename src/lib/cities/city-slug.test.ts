import { describe, expect, it } from "vitest";

import { citySlugCandidates, departmentCode, isLatinName, slugify } from "./city-slug";

describe("city slugs", () => {
  it("writes names as lowercase ASCII words", () => {
    expect(slugify("Saint-Ouen-sur-Seine")).toBe("saint-ouen-sur-seine");
    expect(slugify("L'Haÿ-les-Roses")).toBe("l-hay-les-roses");
    expect(slugify("Œuilly")).toBe("oeuilly");
    expect(slugify("  Rueil–Malmaison ")).toBe("rueil-malmaison");
  });

  it("reads the département from an INSEE code", () => {
    expect(departmentCode("92025")).toBe("92");
    expect(departmentCode("2A004")).toBe("2A");
    expect(departmentCode("97411")).toBe("974");
    expect(departmentCode(null)).toBeNull();
    expect(departmentCode("NL0363")).toBeNull();
  });

  it("falls back to the département, then the OSM id", () => {
    expect(citySlugCandidates({ name: "Saint-Denis", inseeCode: "93066", osmRelationId: 7 })).toEqual([
      "saint-denis",
      "saint-denis-93",
      "saint-denis-7",
    ]);
    expect(citySlugCandidates({ name: "Amsterdam", osmRelationId: 47811 })).toEqual(["amsterdam", "amsterdam-47811"]);
  });

  it("names a city written in another script by its OSM id", () => {
    expect(isLatinName("L'Haÿ-les-Roses")).toBe(true);
    expect(isLatinName("서교동")).toBe(false);
    expect(isLatinName("123")).toBe(false);
    expect(citySlugCandidates({ name: "서교동", osmRelationId: 4321 })).toEqual(["ville-4321"]);
  });
});
