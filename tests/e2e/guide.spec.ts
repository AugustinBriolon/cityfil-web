import { expect, test } from "@playwright/test";

test.describe("run-every-street guide", () => {
  test("lays out the method, with a HowTo for crawlers", async ({ page }) => {
    await page.goto("/run-every-street");

    await expect(page).toHaveTitle("How to run every street in your city · Cityfil");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("How to run every street in your city");
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(6);
    const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(jsonLd).toMatchObject({ "@type": "HowTo", url: "https://cityfil.run/run-every-street" });
    expect(jsonLd.step).toHaveLength(6);
    await expect(page.getByRole("link", { name: /compared$/ })).toHaveAttribute("href", "/compare");
  });

  test("reads in French and is reached from the French home page", async ({ page }) => {
    await page.goto("/fr");
    await page.getByRole("contentinfo").getByRole("link", { name: "Courir toutes les rues" }).click();

    await expect(page).toHaveURL(/\/fr\/courir-toutes-les-rues$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Comment courir toutes les rues de sa ville");
    await expect(page.locator("main").locator("xpath=ancestor::*[@lang][1]")).toHaveAttribute("lang", "fr");
    await expect(page.getByRole("link", { name: "Read in English" })).toHaveAttribute("href", "/run-every-street");
  });

  test("sends the old French address to the new one for good", async ({ request }) => {
    const response = await request.get("/fr/run-every-street", { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()["location"]).toBe("/fr/courir-toutes-les-rues");
  });

  test("is listed for crawlers in both languages", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("<loc>https://cityfil.run/run-every-street</loc>");
    expect(sitemap).toContain("<loc>https://cityfil.run/fr/courir-toutes-les-rues</loc>");
  });
});
