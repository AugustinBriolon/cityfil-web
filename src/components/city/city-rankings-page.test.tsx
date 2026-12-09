import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { CityListing } from "@/server/cities/public-city-pages";

import { CityRankingsPage } from "./city-rankings-page";

const paris = {
  areaId: 1,
  slug: "paris",
  name: "Paris",
  inseeCode: "75056",
  countryCode: "FR",
  streetLengthMeters: 1_531_000,
  streetCount: 4797,
  runnerCount: 8,
  updatedAt: "2026-12-09T00:00:00.000Z",
  department: null,
  indexable: true,
} satisfies CityListing;

describe("CityRankingsPage", () => {
  it("ranks cities with links to their pages", () => {
    render(
      <CityRankingsPage
        data={{
          mostRun: [{ city: paris, share: 0.365 }],
          largest: [paris],
          mostRunners: [paris],
          asOf: "2026-12-09T00:00:00.000Z",
        }}
      />,
    );
    expect(screen.getByRole("table", { name: /part de leurs rues/ })).toHaveTextContent("Paris36,5 %");
    expect(screen.getAllByRole("link", { name: "Paris" })[0]).toHaveAttribute("href", "/fr/courir/paris");
  });

  it("says why a table is empty instead of showing bare headers", () => {
    render(
      <CityRankingsPage
        data={{ mostRun: [], largest: [paris], mostRunners: [paris], asOf: "2026-12-09T00:00:00.000Z" }}
      />,
    );
    expect(screen.getByText(/ce classement s’ouvre à partir de là/)).toBeInTheDocument();
    expect(screen.queryByRole("table", { name: /part de leurs rues/ })).toBeNull();
  });
});
