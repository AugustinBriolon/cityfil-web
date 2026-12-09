import { expect, test } from "@playwright/test";

// The generator lists cities from the database, which E2E runs without: only the form's target is covered here.
test.describe("route generator", () => {
  test("sends a valid choice to the loop page and anything else back to the form", async ({ request }) => {
    const chosen = await request.get("/fr/generateur-parcours/aller?ville=colombes&distance=10", { maxRedirects: 0 });
    expect(chosen.status()).toBe(303);
    expect(chosen.headers()["location"]).toMatch(/\/fr\/courir\/colombes\/parcours-10-km$/);

    const invalid = await request.get("/fr/generateur-parcours/aller?ville=colombes&distance=42", { maxRedirects: 0 });
    expect(invalid.headers()["location"]).toMatch(/\/fr\/generateur-parcours$/);
  });
});
