const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const WEEKS_SHOWN = 8;

/** One runner as the launch metrics see them: when they joined and when they ran afterwards. */
export type LaunchCohortEntry = {
  joinedAt: Date;
  /** Every activity, including the Strava history imported at sign-up. */
  runCount: number;
  /** Start dates of the runs dated on or after `joinedAt`, so imported history never counts as retention. */
  runDatesSinceJoining: readonly Date[];
};

/** How many of the runners old enough to be measured ran in the window. */
export type Retention = { ran: number; eligible: number };

export type LaunchWeek = { start: Date; signups: number; activeRunners: number };

export type LaunchMetrics = {
  signupsLast7Days: number;
  /** Runners whose Strava import brought at least one run: the sign-up actually worked. */
  imported: Retention;
  /** Ran in their first 7 days after joining. */
  week1: Retention;
  /** Ran between day 28 and day 35 after joining: still using Cityfil a month in. */
  week5: Retention;
  /** Rolling 7-day windows ending now, newest first. */
  weeks: LaunchWeek[];
};

export function launchMetrics(cohort: readonly LaunchCohortEntry[], now: Date = new Date()): LaunchMetrics {
  const weeks = Array.from({ length: WEEKS_SHOWN }, (_, index) => {
    const end = now.getTime() - index * WEEK_MS;
    const start = end - WEEK_MS;
    return {
      start: new Date(start),
      signups: cohort.filter((entry) => within(entry.joinedAt, start, end)).length,
      activeRunners: cohort.filter((entry) => entry.runDatesSinceJoining.some((date) => within(date, start, end)))
        .length,
    };
  });

  return {
    signupsLast7Days: weeks[0].signups,
    imported: { ran: cohort.filter((entry) => entry.runCount > 0).length, eligible: cohort.length },
    week1: retention(cohort, now, 0, 7),
    week5: retention(cohort, now, 28, 35),
    weeks,
  };
}

function retention(cohort: readonly LaunchCohortEntry[], now: Date, fromDay: number, toDay: number): Retention {
  const eligible = cohort.filter((entry) => now.getTime() - entry.joinedAt.getTime() >= toDay * DAY_MS);
  const ran = eligible.filter((entry) => {
    const start = entry.joinedAt.getTime() + fromDay * DAY_MS;
    return entry.runDatesSinceJoining.some((date) => within(date, start, start + (toDay - fromDay) * DAY_MS));
  });
  return { ran: ran.length, eligible: eligible.length };
}

function within(date: Date, startMs: number, endMs: number): boolean {
  return date.getTime() >= startMs && date.getTime() < endMs;
}
