/**
 * Badge catalogue (ADR 0044). The family sets a badge's shape, the tier its material. Thresholds were set against
 * production on 2026-12-09 and only ever gain tiers: a badge once earned is never taken back.
 */
export const BADGE_TIERS = {
  /** Lifetime unique street km. */
  explorer: [10, 25, 50, 100, 250, 500, 1_000, 2_500],
  /** New street km in one UTC month; near the 50th, 75th and 90th percentile of a month with runs. */
  season: [5, 15, 30],
  /** Communes with at least `EXPLORED_COMMUNE_MIN_METERS` credited. */
  communes: [5, 10, 25, 50, 100],
} as const;

/** Upper bounds, in street km, of a finished city's size class; past the last one it is the largest class. */
export const CONQUEST_SIZE_CLASS_KM = [25, 100, 400] as const;

export type BadgeFamily = keyof typeof BADGE_TIERS | "conquest";

/** `tier` counts from 0; for a Conquest badge it is the city's size class. */
export type Badge = { id: string; family: BadgeFamily; tier: number };

export type BadgeStats = {
  uniqueMeters: number;
  communesExplored: number;
  /** The current season (`keeperSeason(now).id`) and its new street metres; null before any run that month. */
  season: { id: string; meters: number } | null;
  completedCities: ReadonlyArray<{ areaId: number; streetLengthMeters: number }>;
};

/** How many tiers a family has, so a client can place a tier on its material scale without its own copy. */
export function tierCount(family: BadgeFamily): number {
  return family === "conquest" ? CONQUEST_SIZE_CLASS_KM.length + 1 : BADGE_TIERS[family].length;
}

export function conquestSizeClass(streetLengthMeters: number): number {
  const index = CONQUEST_SIZE_CLASS_KM.findIndex((upperKm) => streetLengthMeters < upperKm * 1_000);
  return index === -1 ? CONQUEST_SIZE_CLASS_KM.length : index;
}

/** Every tier reached, lowest first: reaching 100 also holds 10, 25 and 50. */
function reachedTiers(family: keyof typeof BADGE_TIERS, value: number, idPrefix: string): Badge[] {
  return BADGE_TIERS[family].flatMap((threshold, tier) =>
    value >= threshold ? [{ id: `${idPrefix}:${threshold}`, family, tier }] : [],
  );
}

/** Badges the stats hold now. Season badges carry their month, so each month earns its own. */
export function earnedBadges(stats: BadgeStats): Badge[] {
  return [
    ...reachedTiers("explorer", stats.uniqueMeters / 1_000, "explorer"),
    ...(stats.season ? reachedTiers("season", stats.season.meters / 1_000, `season:${stats.season.id}`) : []),
    ...reachedTiers("communes", stats.communesExplored, "communes"),
    ...stats.completedCities.map((city) => ({
      id: `conquest:${city.areaId}`,
      family: "conquest" as const,
      tier: conquestSizeClass(city.streetLengthMeters),
    })),
  ];
}

/**
 * What a stored badge id says on its own: the family, and the tier wherever it is in the id. A Conquest badge's tier
 * depends on its city's size, so it comes back as its `areaId` for the caller to size. Null for an unknown id.
 */
export type ParsedBadgeId =
  { family: keyof typeof BADGE_TIERS; tier: number; seasonId: string | null } | { family: "conquest"; areaId: number };

export function parseBadgeId(id: string): ParsedBadgeId | null {
  const parts = id.split(":");
  const [family] = parts;
  if (family === "conquest" && parts.length === 2) {
    const areaId = Number(parts[1]);
    return Number.isInteger(areaId) && areaId > 0 ? { family, areaId } : null;
  }
  if (family !== "explorer" && family !== "communes" && family !== "season") return null;
  const seasonId = family === "season" ? (parts[1] ?? null) : null;
  if (parts.length !== (family === "season" ? 3 : 2)) return null;
  const tier = (BADGE_TIERS[family] as readonly number[]).indexOf(Number(parts.at(-1)));
  return tier === -1 ? null : { family, tier, seasonId };
}

/** The tier a runner is working towards in a family, and how far along they are; null once the top tier is held. */
export type NextBadge = {
  family: keyof typeof BADGE_TIERS;
  tier: number;
  tierCount: number;
  threshold: number;
  value: number;
};

/** The next tier of each tiered family, so the app shows progress without its own copy of the thresholds. */
export function nextBadges(stats: Pick<BadgeStats, "uniqueMeters" | "communesExplored" | "season">): NextBadge[] {
  const values = {
    explorer: stats.uniqueMeters / 1_000,
    season: (stats.season?.meters ?? 0) / 1_000,
    communes: stats.communesExplored,
  } satisfies Record<keyof typeof BADGE_TIERS, number>;
  return (Object.keys(values) as Array<keyof typeof BADGE_TIERS>).flatMap((family) => {
    const value = values[family];
    const tier = BADGE_TIERS[family].findIndex((threshold) => value < threshold);
    const tiers = BADGE_TIERS[family];
    return tier === -1 ? [] : [{ family, tier, tierCount: tiers.length, threshold: tiers[tier]!, value }];
  });
}
