import { describe, expect, it } from "vitest";

import { GET } from "./route";

const go = (query: string) => GET(new Request(`https://cityfil.run/fr/generateur-parcours/aller?${query}`));

describe("route generator redirect", () => {
  it("sends the visitor to the loop they chose", () => {
    const response = go("ville=colombes&distance=10");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("https://cityfil.run/fr/courir/colombes/parcours-10-km");
  });

  it("sends anything else back to the form, never off the site", () => {
    for (const query of ["ville=colombes&distance=12", "ville=//evil.example&distance=10", "distance=10"]) {
      expect(go(query).headers.get("location")).toBe("https://cityfil.run/fr/generateur-parcours");
    }
  });
});
