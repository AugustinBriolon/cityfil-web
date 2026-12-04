import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { globePalette } from "@/components/globe/globe-palette";

import { iosPalette } from "./ios-palette";

const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
const darkTheme = css.slice(css.indexOf(".dark {"));

function token(name: string): string | undefined {
  return new RegExp(`--${name}:\\s*([^;]+);`).exec(darkTheme)?.[1]?.trim().toLowerCase();
}

describe("web tokens follow the iOS palette", () => {
  it.each([
    ["ember", iosPalette.ember],
    ["gold", iosPalette.gold],
    ["heat", iosPalette.heat],
    ["route", iosPalette.route],
    ["silver", iosPalette.silver],
    ["bronze", iosPalette.bronze],
    ["layer-covered", iosPalette.ember],
    ["layer-remaining", iosPalette.gold],
  ])("--%s is %s", (name, expected) => {
    expect(token(name)).toBe(expected);
  });

  it("draws streets on the map in the same colors as the phone", () => {
    expect(globePalette.coveredStreet).toBe(iosPalette.ember);
    expect(globePalette.remainingStreet).toBe(iosPalette.gold);
    expect(globePalette.route).toBe(iosPalette.route);
  });
});
