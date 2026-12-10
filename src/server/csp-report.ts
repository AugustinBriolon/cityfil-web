import { z } from "zod";

/** Browsers send far less; anything bigger is not a report. */
export const MAX_CSP_REPORT_BYTES = 8_192;

const reportSchema = z.object({
  "csp-report": z.object({
    "document-uri": z.string().max(2_000),
    "blocked-uri": z.string().max(2_000).optional(),
    "effective-directive": z.string().max(100).optional(),
    "violated-directive": z.string().max(200).optional(),
    disposition: z.string().max(20).optional(),
  }),
});

export type CspViolation = { page: string; blocked: string; directive: string; disposition: string };

/** A host and path, without the query string or fragment: those can carry what a visitor typed. */
function withoutQuery(uri: string): string {
  return uri.split(/[?#]/, 1)[0]!.slice(0, 200);
}

/** What is worth logging from a browser's report, or null when it is not one about a page of ours. */
export function readCspViolation(body: unknown, ownHosts: readonly string[]): CspViolation | null {
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) return null;
  const report = parsed.data["csp-report"];
  const page = URL.canParse(report["document-uri"]) ? new URL(report["document-uri"]) : null;
  if (!page || !ownHosts.includes(page.host)) return null;
  return {
    page: page.pathname.slice(0, 200),
    blocked: withoutQuery(report["blocked-uri"] ?? ""),
    directive: report["effective-directive"] ?? report["violated-directive"] ?? "",
    disposition: report.disposition ?? "",
  };
}
