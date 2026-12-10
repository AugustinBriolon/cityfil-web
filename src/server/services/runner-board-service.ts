import {
  conquestSizeClass,
  nextBadges,
  parseBadgeId,
  tierCount,
  type BadgeFamily,
  type NextBadge,
} from "@/lib/conquest/badges";
import { keeperSeason, pickCityTitles } from "@/lib/conquest/city-titles";
import { rankDescending } from "@/lib/conquest/ranking";
import { rankRunnersByMeters, type RankedRunnerMeters, type RunnerMeters } from "@/lib/conquest/runner-score";
import {
  canSeeRunner,
  DEFAULT_PROFILE_VISIBILITY,
  parseProfileVisibility,
  withoutHidden,
  type RankingScope,
} from "@/lib/conquest/visibility";
import type { RunnerStats, User } from "@/server/db/schema";
import type { ConquestRepository } from "@/server/repositories/conquest-repository";
import type { CoverageRepository } from "@/server/repositories/coverage-repository";
import type { RunnerStatsRepository } from "@/server/repositories/runner-stats-repository";
import type { UserRepository } from "@/server/repositories/user-repository";

export type Board = "season" | "alltime";

/**
 * One line of the global board. `profileId` is set only when the viewer may open that profile; otherwise the line
 * carries no name, avatar or id, so a private runner cannot be traced back (ADR 0044).
 */
export type BoardEntry = {
  rank: number;
  meters: number;
  isYou: boolean;
  profileId: string | null;
  displayName: string | null;
  avatarUrl: string | null;
};

export type RunnerBoard = {
  board: Board;
  scope: RankingScope;
  seasonId: string;
  /** Latest refresh among the ranked runners; null before any. */
  updatedAt: string | null;
  total: number;
  entries: BoardEntry[];
  /** Null when the viewer opted out of rankings. */
  you: BoardEntry | null;
};

export type ProfileBadge = {
  id: string;
  family: BadgeFamily;
  tier: number;
  /** Tiers in the family, for the client's material scale. */
  tierCount: number;
  unlockedAt: string;
  seasonId: string | null;
  areaId: number | null;
  cityName: string | null;
};

export type ProfileTitle = { areaId: number; cityName: string; title: "founder" | "conqueror" | "keeper" };

export type RunnerProfile = {
  profileId: string;
  isYou: boolean;
  isPublic: boolean;
  displayName: string;
  avatarUrl: string | null;
  stats: {
    uniqueMeters: number;
    communesExplored: number;
    citiesCompleted: number;
    seasonId: string;
    seasonMeters: number;
    updatedAt: string;
  } | null;
  /** Null for a runner who opted out of rankings. */
  ranks: { season: { rank: number; total: number }; alltime: { rank: number; total: number } } | null;
  titles: ProfileTitle[];
  badges: ProfileBadge[];
  /** The next tier of each tiered family, for progress; empty before the runner's first refresh. */
  nextBadges: NextBadge[];
};

export type RunnerBoardService = {
  getBoard: (viewerId: string, board: Board, scope: RankingScope, limit: number) => Promise<RunnerBoard>;
  /** Null when the runner does not exist or the viewer may not see them: the same answer, so ids cannot be probed. */
  getProfile: (viewerId: string, profileId: string) => Promise<RunnerProfile | null>;
};

type Dependencies = {
  users: UserRepository;
  conquests: ConquestRepository;
  coverage: CoverageRepository;
  runnerStats: RunnerStatsRepository;
  now?: () => Date;
};

/** A row from an earlier month has no metres in this one. */
function metersOn(board: Board, row: RunnerStats, seasonId: string): number {
  if (board === "alltime") return row.uniqueMeters;
  return row.seasonId === seasonId ? row.seasonMeters : 0;
}

function canOpen(viewerId: string, target: User, rivalIds: ReadonlySet<string>): boolean {
  const visibility = parseProfileVisibility(target.profileVisibility) ?? DEFAULT_PROFILE_VISIBILITY;
  return canSeeRunner({ viewerId, targetId: target.id, rivalIds, visibility });
}

export function createRunnerBoardService({
  users,
  conquests,
  coverage,
  runnerStats,
  now = () => new Date(),
}: Dependencies): RunnerBoardService {
  /** Runners still in rankings, with their metres on that board. */
  async function rankedField(board: Board, seasonId: string) {
    const [rows, hidden] = await Promise.all([runnerStats.listStats(), users.listHiddenFromRankingIds()]);
    const visible = withoutHidden(rows, hidden);
    const field: RunnerMeters[] = visible.map((row) => ({
      userId: row.userId,
      meters: metersOn(board, row, seasonId),
    }));
    return { rows: visible, field, hidden };
  }

  async function titlesOf(userId: string, hidden: ReadonlySet<string>): Promise<ProfileTitle[]> {
    const season = keeperSeason(now());
    const held = await conquests.listConquestsForUser(userId);
    const titles = await Promise.all(
      held.map(async ({ areaId }) => {
        const [conquestRows, seasonRows, city] = await Promise.all([
          conquests.listConquestsForArea(areaId),
          coverage.listSeasonCoveredMeters(areaId, season.start, season.end),
          coverage.findCityOnProfile(userId, areaId),
        ]);
        const picked = pickCityTitles(
          withoutHidden(conquestRows, hidden),
          new Map(withoutHidden(seasonRows, hidden).map((row) => [row.userId, row.meters])),
        );
        const cityName = city?.name ?? "";
        const titles: ProfileTitle[] = [];
        if (picked.founderUserId === userId) titles.push({ areaId, cityName, title: "founder" });
        if (picked.conquerorUserIds[0] === userId) titles.push({ areaId, cityName, title: "conqueror" });
        if (picked.keeperUserId === userId) titles.push({ areaId, cityName, title: "keeper" });
        return titles;
      }),
    );
    return titles.flat();
  }

  async function badgesOf(userId: string): Promise<ProfileBadge[]> {
    const toBadge = async (row: { badgeId: string; unlockedAt: Date }): Promise<ProfileBadge | null> => {
      const parsed = parseBadgeId(row.badgeId);
      if (!parsed) return null;
      const base = { id: row.badgeId, unlockedAt: row.unlockedAt.toISOString(), tierCount: tierCount(parsed.family) };
      if (parsed.family !== "conquest") return { ...base, ...parsed, areaId: null, cityName: null };
      const city = await coverage.findCityOnProfile(userId, parsed.areaId);
      return {
        ...base,
        family: "conquest",
        tier: conquestSizeClass(city?.totalMeters ?? 0),
        seasonId: null,
        areaId: parsed.areaId,
        cityName: city?.name ?? null,
      };
    };
    const badges = await Promise.all((await runnerStats.listBadges(userId)).map(toBadge));
    return badges.filter((badge): badge is ProfileBadge => badge !== null);
  }

  return {
    async getBoard(viewerId, board, scope, limit) {
      const seasonId = keeperSeason(now()).id;
      const [{ rows, field, hidden }, rivalIds] = await Promise.all([
        rankedField(board, seasonId),
        conquests.listAllRivalIds(viewerId),
      ]);
      const rivalSet = new Set(rivalIds);
      const inScope = field.filter(
        (runner) => scope === "everyone" || runner.userId === viewerId || rivalSet.has(runner.userId),
      );
      let top: RankedRunnerMeters[];
      let you: RankedRunnerMeters | null;
      let total: number;
      if (hidden.has(viewerId)) {
        // An opted-out viewer sees the others but holds no place, as on city boards (ADR 0033).
        const ranked = rankDescending(inScope, (runner) => runner.meters);
        [top, you, total] = [ranked.slice(0, limit), null, ranked.length];
      } else {
        ({ top, you, total } = rankRunnersByMeters(inScope, viewerId, limit));
      }

      const shown = [...top, ...(you ? [you] : [])];
      const profiles = new Map((await users.findByIds(shown.map((runner) => runner.userId))).map((u) => [u.id, u]));
      const toEntry = ({ userId, rank, meters }: RankedRunnerMeters): BoardEntry => {
        const profile = profiles.get(userId);
        const open = profile !== undefined && canOpen(viewerId, profile, rivalSet);
        return {
          rank,
          meters,
          isYou: userId === viewerId,
          profileId: open ? userId : null,
          displayName: open ? profile.displayName : null,
          avatarUrl: open ? profile.avatarUrl : null,
        };
      };
      const latest = rows.reduce<Date | null>(
        (max, row) => (max === null || row.updatedAt > max ? row.updatedAt : max),
        null,
      );
      return {
        board,
        scope,
        seasonId,
        updatedAt: latest?.toISOString() ?? null,
        total,
        entries: top.map(toEntry),
        you: you ? toEntry(you) : null,
      };
    },

    async getProfile(viewerId, profileId) {
      const [target, rivalIds, hidden] = await Promise.all([
        users.findById(profileId),
        conquests.listAllRivalIds(viewerId),
        users.listHiddenFromRankingIds(),
      ]);
      const isYou = profileId === viewerId;
      if (!target || !canOpen(viewerId, target, new Set(rivalIds))) return null;
      // Opted out means absent from rankings for everyone else, profile included (ADR 0033).
      if (hidden.has(profileId) && !isYou) return null;

      const seasonId = keeperSeason(now()).id;
      const [stats, titles, badges, season, alltime] = await Promise.all([
        runnerStats.findStats(profileId),
        titlesOf(profileId, hidden),
        badgesOf(profileId),
        rankedField("season", seasonId),
        rankedField("alltime", seasonId),
      ]);
      const rankOn = (field: readonly RunnerMeters[]) => {
        const { you, total } = rankRunnersByMeters(field, profileId, 1);
        return { rank: you.rank, total };
      };
      const visibility = parseProfileVisibility(target.profileVisibility) ?? DEFAULT_PROFILE_VISIBILITY;
      return {
        profileId,
        isYou,
        isPublic: visibility === "public",
        displayName: target.displayName,
        avatarUrl: target.avatarUrl,
        stats: stats
          ? {
              uniqueMeters: stats.uniqueMeters,
              communesExplored: stats.communesExplored,
              citiesCompleted: stats.citiesCompleted,
              seasonId,
              seasonMeters: metersOn("season", stats, seasonId),
              updatedAt: stats.updatedAt.toISOString(),
            }
          : null,
        ranks: hidden.has(profileId) ? null : { season: rankOn(season.field), alltime: rankOn(alltime.field) },
        titles,
        badges,
        // A runner with no stats yet still sees the first tier of each family: what there is to earn.
        nextBadges: nextBadges(
          stats
            ? {
                uniqueMeters: stats.uniqueMeters,
                communesExplored: stats.communesExplored,
                season: { id: seasonId, meters: metersOn("season", stats, seasonId) },
              }
            : { uniqueMeters: 0, communesExplored: 0, season: null },
        ),
      };
    },
  };
}
