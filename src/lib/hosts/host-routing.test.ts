import { describe, expect, it } from "vitest";

import { appUrl, hostRedirect } from "./host-routing";

const APP = "app.cityfil.run";
const go = (url: string, appHost: string | undefined = APP) => hostRedirect(new URL(url), appHost)?.toString() ?? null;
const inert = (url: string, appHost: string | undefined) => hostRedirect(new URL(url), appHost);

describe("appUrl", () => {
  it("points straight at the app host once it is set, and stays relative otherwise", () => {
    expect(appUrl("/login", APP)).toBe("https://app.cityfil.run/login");
    expect(appUrl("/login", undefined)).toBe("/login");
  });
});

describe("hostRedirect", () => {
  it("changes nothing until the app host is configured", () => {
    expect(inert("https://cityfil.run/globe", undefined)).toBeNull();
    expect(inert("https://cityfil.run/globe", "cityfil.run")).toBeNull();
  });

  it("sends app pages on the bare domain to the app host, query included", () => {
    expect(go("https://cityfil.run/plan?city=12")).toBe("https://app.cityfil.run/plan?city=12");
    expect(go("https://www.cityfil.run/login")).toBe("https://app.cityfil.run/login");
    expect(go("https://cityfil.run/admin/login")).toBe("https://app.cityfil.run/admin/login");
  });

  it("keeps the landing, API, invites, shares and app links on the bare domain", () => {
    for (const path of ["/", "/fr", "/privacy", "/api/mobile/me", "/invite/abc", "/share/1/2", "/.well-known/x"]) {
      expect(go(`https://cityfil.run${path}`)).toBeNull();
    }
    expect(go("https://cityfil.run/planet")).toBeNull();
  });

  it("opens the globe at the app host's root and sends site pages back to the site", () => {
    expect(go("https://app.cityfil.run/")).toBe("https://app.cityfil.run/globe");
    expect(go("https://app.cityfil.run/privacy")).toBe("https://cityfil.run/privacy");
    expect(go("https://app.cityfil.run/globe")).toBeNull();
    expect(go("https://app.cityfil.run/api/auth/callback/strava")).toBeNull();
  });

  it("leaves previews and local development alone", () => {
    expect(go("https://cityfil-git-main.vercel.app/globe")).toBeNull();
    expect(go("http://localhost:3000/login")).toBeNull();
  });
});
