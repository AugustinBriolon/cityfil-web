import { beforeEach, describe, expect, it } from "vitest";

import type { CoverageRepository } from "@/server/repositories/coverage-repository";

import { createInMemoryConquestRepository } from "@tests/fakes/in-memory-conquest-repository";
import { createInMemoryCoverageRepository } from "@tests/fakes/in-memory-coverage-repository";
import { createInMemoryRepositories } from "@tests/fakes/in-memory-repositories";
import { createInMemoryRunnerStatsRepository } from "@tests/fakes/in-memory-runner-stats-repository";

import { createRunnerBoardService } from "./runner-board-service";

const NOW = new Date("2026-12-10T10:00:00Z");
const RENNES = 7;

function setup() {
  const repositories = createInMemoryRepositories();
  const conquests = createInMemoryConquestRepository();
  const runnerStats = createInMemoryRunnerStatsRepository();
  const { coverage: base } = createInMemoryCoverageRepository(repositories.activityRows);
  const coverage: CoverageRepository = {
    ...base,
    async findCityOnProfile(_userId, areaId) {
      return areaId === RENNES ? { name: "Rennes", totalMeters: 180_000 } : null;
    },
  };
  const service = createRunnerBoardService({
    users: repositories.users,
    conquests,
    coverage,
    runnerStats,
    now: () => NOW,
  });

  async function runner(
    name: string,
    uniqueKm: number,
    options: { public?: boolean; seasonKm?: number; noStats?: boolean } = {},
  ) {
    const user = await repositories.accounts.createWithUser(
      { displayName: name, avatarUrl: null },
      {
        athleteId: String(repositories.accountRows.size + 1),
        accessTokenEncrypted: "a",
        refreshTokenEncrypted: "r",
        tokenExpiresAt: NOW,
      },
    );
    if (options.public) await repositories.users.updateVisibility(user.id, "public");
    if (options.noStats) return user;
    await runnerStats.upsertStats({
      userId: user.id,
      uniqueMeters: uniqueKm * 1_000,
      communesExplored: 3,
      citiesCompleted: 0,
      seasonId: "2026-12",
      seasonMeters: (options.seasonKm ?? 0) * 1_000,
    });
    return user;
  }

  return { repositories, conquests, runnerStats, service, runner };
}

describe("createRunnerBoardService", () => {
  let world: ReturnType<typeof setup>;

  beforeEach(() => {
    world = setup();
  });

  describe("getBoard", () => {
    it("ranks every runner on unique street km; only those the viewer may open carry an id or a name", async () => {
      const ada = await world.runner("Ada", 60);
      const pub = await world.runner("Grace", 480, { public: true });
      await world.runner("Hidden Hopper", 270);
      const rival = await world.runner("Rival", 200);
      await world.conquests.insertRivalry(RENNES, ada.id, rival.id);

      const board = await world.service.getBoard(ada.id, "alltime", "everyone", 50);

      expect(board.entries).toEqual([
        { rank: 1, meters: 480_000, isYou: false, profileId: pub.id, displayName: "Grace", avatarUrl: null },
        { rank: 2, meters: 270_000, isYou: false, profileId: null, displayName: null, avatarUrl: null },
        { rank: 3, meters: 200_000, isYou: false, profileId: rival.id, displayName: "Rival", avatarUrl: null },
        { rank: 4, meters: 60_000, isYou: true, profileId: ada.id, displayName: "Ada", avatarUrl: null },
      ]);
      expect(board.you).toMatchObject({ rank: 4, isYou: true });
      expect(board.total).toBe(4);
      expect(JSON.stringify(board)).not.toContain("Hidden Hopper");
    });

    it("ranks the season on this month's new streets; a row from an earlier month counts 0", async () => {
      const ada = await world.runner("Ada", 60, { seasonKm: 4 });
      const grace = await world.runner("Grace", 480, { seasonKm: 9 });
      world.runnerStats.stats.set(grace.id, { ...world.runnerStats.stats.get(grace.id)!, seasonId: "2026-11" });

      const board = await world.service.getBoard(ada.id, "season", "everyone", 50);

      expect(board.seasonId).toBe("2026-12");
      expect(board.entries.map((entry) => [entry.isYou, entry.meters])).toEqual([
        [true, 4_000],
        [false, 0],
      ]);
    });

    it("keeps an opted-out runner off everyone's board, and gives an opted-out viewer no place", async () => {
      const ada = await world.runner("Ada", 60);
      const grace = await world.runner("Grace", 480, { public: true });
      await world.repositories.users.updateRankingPreferences(grace.id, { appearInRankings: false });

      expect((await world.service.getBoard(ada.id, "alltime", "everyone", 50)).entries).toHaveLength(1);
      const hers = await world.service.getBoard(grace.id, "alltime", "everyone", 50);
      expect(hers.you).toBeNull();
      expect(hers.entries.map((entry) => entry.meters)).toEqual([60_000]);
    });

    it("ranks only the viewer and their rivals, from any city, with scope rivals", async () => {
      const ada = await world.runner("Ada", 60);
      const rival = await world.runner("Rival", 200);
      await world.runner("Stranger", 480, { public: true });
      await world.conquests.insertRivalry(99, rival.id, ada.id);

      const board = await world.service.getBoard(ada.id, "alltime", "rivals", 50);

      expect(board.entries.map((entry) => entry.displayName)).toEqual(["Rival", "Ada"]);
    });
  });

  describe("getProfile", () => {
    it("opens a public runner's stats, ranks, badges and titles", async () => {
      const ada = await world.runner("Ada", 60);
      const grace = await world.runner("Grace", 480, { public: true, seasonKm: 9 });
      await world.runnerStats.insertBadgesIfAbsent(
        grace.id,
        ["explorer:250", `conquest:${RENNES}`, "season:2026-12:5"],
        NOW,
      );
      await world.conquests.insertConquestIfAbsent({
        userId: grace.id,
        areaId: RENNES,
        completedAt: NOW,
        completionDistanceMeters: 200_000,
      });

      const profile = await world.service.getProfile(ada.id, grace.id);

      expect(profile).toMatchObject({
        profileId: grace.id,
        isYou: false,
        isPublic: true,
        displayName: "Grace",
        stats: { uniqueMeters: 480_000, seasonId: "2026-12", seasonMeters: 9_000 },
        ranks: { season: { rank: 1, total: 2 }, alltime: { rank: 1, total: 2 } },
        nextBadges: [
          { family: "explorer", tier: 5, tierCount: 8, threshold: 500, value: 480 },
          { family: "season", tier: 1, tierCount: 3, threshold: 15, value: 9 },
          { family: "communes", tier: 0, tierCount: 5, threshold: 5, value: 3 },
        ],
        titles: [
          { areaId: RENNES, cityName: "Rennes", title: "founder" },
          { areaId: RENNES, cityName: "Rennes", title: "conqueror" },
        ],
      });
      expect(profile!.badges).toEqual([
        expect.objectContaining({ id: "explorer:250", family: "explorer", tier: 4, tierCount: 8, areaId: null }),
        expect.objectContaining({
          id: `conquest:${RENNES}`,
          family: "conquest",
          tier: 2,
          tierCount: 4,
          cityName: "Rennes",
        }),
        expect.objectContaining({ id: "season:2026-12:5", family: "season", tier: 0, seasonId: "2026-12" }),
      ]);
    });

    it("shows a runner with no stats yet the first tier of each family", async () => {
      const newcomer = await world.runner("Newcomer", 0, { noStats: true });

      const profile = await world.service.getProfile(newcomer.id, newcomer.id);

      expect(profile).toMatchObject({ isYou: true, stats: null, badges: [] });
      expect(profile!.nextBadges).toEqual([
        { family: "explorer", tier: 0, tierCount: 8, threshold: expect.any(Number), value: 0 },
        { family: "season", tier: 0, tierCount: 3, threshold: expect.any(Number), value: 0 },
        { family: "communes", tier: 0, tierCount: 5, threshold: 5, value: 0 },
      ]);
    });

    it("answers null alike for a private stranger and for a runner who does not exist", async () => {
      const ada = await world.runner("Ada", 60);
      const hopper = await world.runner("Hopper", 270);

      expect(await world.service.getProfile(ada.id, hopper.id)).toBeNull();
      expect(await world.service.getProfile(ada.id, "00000000-0000-4000-8000-000000000000")).toBeNull();
    });

    it("opens a private rival, and one's own private profile, offering to go public", async () => {
      const ada = await world.runner("Ada", 60);
      const rival = await world.runner("Rival", 200);
      await world.conquests.insertRivalry(RENNES, ada.id, rival.id);

      expect(await world.service.getProfile(ada.id, rival.id)).toMatchObject({ displayName: "Rival" });
      expect(await world.service.getProfile(ada.id, ada.id)).toMatchObject({ isYou: true, isPublic: false });
    });

    it("hides an opted-out runner from others; they still see their own profile, without ranks", async () => {
      const ada = await world.runner("Ada", 60);
      const grace = await world.runner("Grace", 480, { public: true });
      await world.repositories.users.updateRankingPreferences(grace.id, { appearInRankings: false });

      expect(await world.service.getProfile(ada.id, grace.id)).toBeNull();
      expect(await world.service.getProfile(grace.id, grace.id)).toMatchObject({ isYou: true, ranks: null });
    });
  });
});
