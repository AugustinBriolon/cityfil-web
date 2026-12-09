import { describe, expect, it } from "vitest";

import { cityBadgeSvg } from "./city-badge";

describe("cityBadgeSvg", () => {
  it("names Cityfil and the city, with the figure on the right", () => {
    const svg = cityBadgeSvg({ label: "Colombes", value: "36,5 % couru" });
    expect(svg).toContain(">Cityfil · Colombes</text>");
    expect(svg).toContain(">36,5 % couru</text>");
    expect(svg).toMatch(/^<svg[^>]+width="\d+" height="24"/);
  });

  it("escapes names so no city can break or script the image", () => {
    const svg = cityBadgeSvg({ label: `L'Haÿ <script>&"`, value: "1 km" });
    expect(svg).toContain("L&apos;Haÿ &lt;script&gt;&amp;&quot;");
    expect(svg).not.toContain("<script>");
  });
});
