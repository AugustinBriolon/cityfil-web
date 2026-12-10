import { expect, test } from "@playwright/test";

test.describe("security headers", () => {
  test("come with pages and API answers alike", async ({ request }) => {
    for (const path of ["/login", "/api/mobile/streets"]) {
      const headers = (await request.get(path)).headers();

      expect(headers["x-content-type-options"], path).toBe("nosniff");
      expect(headers["x-frame-options"], path).toBe("DENY");
      expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
      expect(headers["permissions-policy"], path).toContain("camera=()");
      expect(headers["content-security-policy-report-only"], path).toContain("frame-ancestors 'none'");
    }
  });

  // The policy only reports for now: this is what proves it can start refusing without breaking the globe.
  for (const path of ["/", "/login"]) {
    test(`the content security policy reports nothing on ${path}`, async ({ page }) => {
      const violations: string[] = [];
      page.on("console", (message) => {
        if (message.text().includes("Content Security Policy")) violations.push(message.text());
      });

      await page.goto(path);
      await page.waitForLoadState("networkidle");

      expect(violations).toEqual([]);
    });
  }
});
