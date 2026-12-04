import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { landingCopy, type LandingLocale } from "./landing-copy";
import { LandingPage } from "./landing-page";

// The page must be complete with no animation at all: its motion is left out here on purpose.
vi.mock("./use-landing-motion", () => ({ useLandingMotion: () => {} }));

const locales: LandingLocale[] = ["en", "fr"];

describe("LandingPage", () => {
  it.each(locales)("shows every chapter, title and answer without any motion (%s)", (locale) => {
    const copy = landingCopy[locale];
    render(<LandingPage locale={locale} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(copy.hero.title);
    for (const chapter of copy.chapters) {
      expect(screen.getByRole("heading", { level: 2, name: chapter.title })).toBeVisible();
    }
    for (const title of copy.titles.items)
      expect(screen.getByRole("heading", { level: 3, name: title.name })).toBeVisible();
    for (const answer of copy.answers.items) expect(screen.getByText(answer.question)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: copy.hero.mapAlt })).toBeInTheDocument();
  });

  it("offers the App Store at the top and at the bottom, and the other language", () => {
    render(<LandingPage locale="fr" />);
    expect(screen.getAllByRole("link", { name: "Download on the App Store" })).toHaveLength(2);
    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute("href", "/");
  });

  it("credits the map data", () => {
    render(<LandingPage locale="en" />);
    expect(screen.getByRole("link", { name: /OpenStreetMap contributors/ })).toHaveAttribute(
      "href",
      "https://www.openstreetmap.org/copyright",
    );
  });
});

describe("landing copy", () => {
  it("tells the same story in both languages, chapter for chapter", () => {
    expect(landingCopy.fr.chapters.map(({ id, shot }) => [id, shot])).toEqual(
      landingCopy.en.chapters.map(({ id, shot }) => [id, shot]),
    );
    expect(landingCopy.fr.answers.items).toHaveLength(landingCopy.en.answers.items.length);
    expect(landingCopy.fr.titles.items).toHaveLength(landingCopy.en.titles.items.length);
  });

  it.each(locales)("has an app capture on disk for every chapter (%s)", (locale) => {
    for (const { shot } of landingCopy[locale].chapters) {
      expect(existsSync(resolve(process.cwd(), `public/marketing/${locale}/${shot}.webp`)), `${locale}/${shot}`).toBe(
        true,
      );
    }
  });
});
