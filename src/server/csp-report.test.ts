import { describe, expect, it } from "vitest";

import { readCspViolation } from "./csp-report";

const OWN = ["cityfil.run"];

function report(overrides: Record<string, string> = {}) {
  return {
    "csp-report": {
      "document-uri": "https://cityfil.run/globe?error=AccessDenied#top",
      "blocked-uri": "https://evil.example/steal?token=abc",
      "effective-directive": "connect-src",
      disposition: "report",
      ...overrides,
    },
  };
}

describe("readCspViolation", () => {
  it("keeps the page, what was blocked and the directive, without any query string", () => {
    expect(readCspViolation(report(), OWN)).toEqual({
      page: "/globe",
      blocked: "https://evil.example/steal",
      directive: "connect-src",
      disposition: "report",
    });
  });

  it("ignores a report about a page that is not ours, and anything that is not a report", () => {
    expect(readCspViolation(report({ "document-uri": "https://other.example/" }), OWN)).toBeNull();
    expect(readCspViolation(report({ "document-uri": "not a url" }), OWN)).toBeNull();
    expect(readCspViolation({ hello: "world" }, OWN)).toBeNull();
    expect(readCspViolation(null, OWN)).toBeNull();
  });

  it("falls back on the older directive field some browsers send", () => {
    const { "csp-report": inner } = report();
    const older = {
      "csp-report": { "document-uri": inner["document-uri"], "violated-directive": "script-src 'self'" },
    };

    expect(readCspViolation(older, OWN)).toMatchObject({ directive: "script-src 'self'", blocked: "" });
  });
});
