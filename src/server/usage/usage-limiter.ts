import type { UsageRepository } from "@/server/repositories/usage-repository";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Caps per subject, set several times above what the apps do on their own (ADR 0049). A cap that is not
 * `enforced` only reports who passes it: it is being measured on real traffic before it refuses anyone.
 */
export const USAGE_LIMITS = {
  // The app re-sends every waiting run when it opens, so one run stuck in the queue uses several a day.
  runUpload: { max: 30, windowMs: DAY_MS, enforced: true },
  cityLink: { max: 5, windowMs: DAY_MS, enforced: true },
  manualSync: { max: 5, windowMs: 15 * MINUTE_MS, enforced: true },
  adminSignIn: { max: 5, windowMs: 15 * MINUTE_MS, enforced: true },
  cityLookup: { max: 60, windowMs: HOUR_MS, enforced: false },
  cityPlan: { max: 60, windowMs: HOUR_MS, enforced: false },
  streets: { max: 120, windowMs: HOUR_MS, enforced: false },
} as const;

export type UsageAction = keyof typeof USAGE_LIMITS;
export type UsageDecision = { ok: true } | { ok: false; retryAfterSeconds: number };
export type UsageLimiter = (subjectKey: string, action: UsageAction) => Promise<UsageDecision>;

type Dependencies = {
  usage: UsageRepository;
  now: () => Date;
  report?: (message: string, detail: unknown) => void;
};

export function createUsageLimiter({ usage, now, report = console.warn }: Dependencies): UsageLimiter {
  return async (subjectKey, action) => {
    const { max, windowMs, enforced } = USAGE_LIMITS[action];
    const at = now();
    try {
      const use = await usage.record(subjectKey, action, at, new Date(at.getTime() - windowMs));
      if (use.count <= max) return { ok: true };
      report("Usage cap passed", { action, subjectKey, count: use.count, enforced });
      if (!enforced) return { ok: true };
      await usage.forget(use.id);
      const retryAfterMs = use.oldestAt.getTime() + windowMs - at.getTime();
      return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
    } catch (error) {
      // A counting failure must never lock runners out of the app.
      report("Usage could not be counted", { action, error });
      return { ok: true };
    }
  };
}
