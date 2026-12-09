import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { CityPageData } from "@/server/cities/public-city-pages";

import { cityCopy } from "./city-copy";
import { cityJsonLd } from "./city-json-ld";
import { CityPage } from "./city-page";
import { frenchSpacing } from "@/lib/typography/french-spacing";

const data: CityPageData = {
  city: {
    areaId: 91738,
    slug: "colombes",
    name: "Colombes",
    inseeCode: "92025",
    countryCode: "FR",
    streetLengthMeters: 110_700,
    streetCount: 402,
    runnerCount: 6,
    updatedAt: "2026-12-09T09:00:00.000Z",
    department: { code: "92", name: "Hauts-de-Seine", slug: "hauts-de-seine-92" },
    indexable: true,
  },
  communityShare: 0.25,
  runsToFinish: 12,
  streets: { kind: "neverRun", items: [{ name: "Rue Gabriel Péri", lengthMeters: 2_600 }] },
  neighbours: [{ slug: "la-garenne-colombes", name: "La Garenne-Colombes" }],
  board: {
    total: 2,
    entries: [
      { rank: 1, share: 0.4, displayName: "Grace" },
      { rank: 2, share: 0.1, displayName: null },
    ],
    founder: { displayName: null },
    conqueror: null,
    keeper: null,
  },
  guide: null,
};

describe("CityPage", () => {
  it("answers the search first: city, kilometres, streets, share and runs", () => {
    render(<CityPage data={data} webAppHref="/globe" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Courir à Colombes : 111 km de rues à découvrir",
    );
    expect(screen.getAllByText(/402 rues/).length).toBeGreaterThan(0);
    const facts = screen.getByRole("region", { name: "Les rues de Colombes en chiffres" });
    expect(facts.textContent).toMatch(/25,0\s%/);
    expect(within(facts).getByText("≈ 12")).toBeInTheDocument();
    expect(within(facts).getByText(/6 coureurs Cityfil/)).toBeInTheDocument();
  });

  it("names public runners only and marks vacant titles", () => {
    render(<CityPage data={data} webAppHref="/globe" />);
    expect(screen.getByText("Grace")).toBeInTheDocument();
    expect(screen.getAllByText("Coureur anonyme")).toHaveLength(2);
    expect(screen.getAllByText("À prendre")).toHaveLength(2);
  });

  it("links the neighbours and the département", () => {
    render(<CityPage data={data} webAppHref="/globe" />);
    expect(screen.getByRole("link", { name: "Courir à La Garenne-Colombes" })).toHaveAttribute(
      "href",
      "/fr/courir/la-garenne-colombes",
    );
    expect(screen.getByRole("link", { name: /Hauts-de-Seine/ })).toHaveAttribute(
      "href",
      "/fr/courir/departement/hauts-de-seine-92",
    );
  });

  it("shows a local guide, signed and dated, only when one is written", () => {
    const { unmount } = render(<CityPage data={data} webAppHref="/globe" />);
    expect(screen.queryByRole("heading", { name: "Où courir à Colombes" })).toBeNull();
    unmount();

    const guide = {
      author: "Augustin",
      updated: "2026-12-09",
      blocks: [
        { kind: "heading" as const, text: "Les quais" },
        { kind: "paragraph" as const, text: "Plats et éclairés." },
      ],
    };
    render(<CityPage data={{ ...data, guide }} webAppHref="/globe" />);
    expect(screen.getByRole("heading", { level: 2, name: "Où courir à Colombes" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Les quais" })).toBeInTheDocument();
    expect(screen.getByText("Par Augustin, mis à jour le 9 décembre 2026")).toBeInTheDocument();
  });

  it("folds the FAQ but keeps every answer in the page", () => {
    const { container } = render(<CityPage data={data} webAppHref="/globe" />);
    const folds = container.querySelectorAll("section[aria-labelledby=questions] details");
    expect(folds.length).toBe(cityCopy(data).faq.length);
    expect(folds[0]).not.toHaveAttribute("open");
    expect(folds[0]!.querySelector("summary h3")).toHaveTextContent(/Combien de kilomètres de rues/);
    expect(folds[0]!.textContent).toContain(frenchSpacing("Colombes compte 111 km de rues"));
  });

  it("keeps the whole title for crawlers while showing the city first", () => {
    render(<CityPage data={data} webAppHref="/globe" />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      frenchSpacing("Courir à Colombes : 111 km de rues à découvrir"),
    );
  });

  it("leads to the three suggested loops", () => {
    render(<CityPage data={data} webAppHref="/globe" />);
    expect(screen.getByRole("link", { name: frenchSpacing("Boucle de 10 km") })).toHaveAttribute(
      "href",
      "/fr/courir/colombes/parcours-10-km",
    );
  });

  it("describes the same FAQ and breadcrumb to crawlers", () => {
    const graph = cityJsonLd(data, cityCopy(data))["@graph"];
    const faq = graph.find((node) => node["@type"] === "FAQPage") as { mainEntity: unknown[] };
    expect(faq.mainEntity).toHaveLength(cityCopy(data).faq.length);
    const crumbs = graph.find((node) => node["@type"] === "BreadcrumbList") as { itemListElement: { name: string }[] };
    expect(crumbs.itemListElement.map(({ name }) => name)).toEqual(["Cityfil", "Courir", "Hauts-de-Seine", "Colombes"]);
  });
});
