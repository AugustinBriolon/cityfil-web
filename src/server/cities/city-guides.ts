import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { parseCityGuide, type CityGuide } from "@/lib/cities/city-guide";

/** One `{slug}.md` per city, written by hand (ADR 0039). Shipped with the city page (`next.config.ts`). */
export const CITY_GUIDES_DIR = join(process.cwd(), "content/city-guides");

const SLUG = /^[a-z0-9-]+$/;

/** The city's guide, or null when nobody has written one yet. */
export async function readCityGuide(slug: string): Promise<CityGuide | null> {
  if (!SLUG.test(slug)) return null;
  try {
    return parseCityGuide(await readFile(join(CITY_GUIDES_DIR, `${slug}.md`), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
