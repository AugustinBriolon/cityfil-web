import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parseCityGuide } from "@/lib/cities/city-guide";

import { CITY_GUIDES_DIR, readCityGuide } from "./city-guides";

const guideFiles = readdirSync(CITY_GUIDES_DIR).filter((file) => file.endsWith(".md") && file !== "README.md");

describe("city guides", () => {
  it.each(guideFiles)("%s follows the guide format", (file) => {
    expect(file).toMatch(/^(_modele|[a-z0-9-]+)\.md$/);
    expect(() => parseCityGuide(readFileSync(join(CITY_GUIDES_DIR, file), "utf8"))).not.toThrow();
  });

  it("answers null for a city without a guide, and never reads outside the folder", async () => {
    await expect(readCityGuide("ville-sans-guide")).resolves.toBeNull();
    await expect(readCityGuide("../README")).resolves.toBeNull();
    await expect(readCityGuide("_modele")).resolves.toBeNull();
  });
});
