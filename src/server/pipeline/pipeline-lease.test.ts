import { describe, expect, it, vi } from "vitest";

import type { PipelineLeaseRepository } from "@/server/repositories/pipeline-lease-repository";

import { chainOf, runLeasedHop } from "./pipeline-lease";

function leaseStore() {
  const held = new Set<string>();
  const leases: PipelineLeaseRepository = {
    acquire: vi.fn(async (userId, chain) => {
      if (held.has(`${userId}:${chain}`)) return false;
      held.add(`${userId}:${chain}`);
      return true;
    }),
    renew: vi.fn(async (userId, chain) => void held.add(`${userId}:${chain}`)),
    release: vi.fn(async (userId, chain) => void held.delete(`${userId}:${chain}`)),
  };
  return { leases, held };
}

const userId = "8c0e3f8e-6b7a-4f4e-9d47-6a1f0f3f6e11";

describe("chainOf", () => {
  it("puts street imports in the cities chain", () => {
    expect([chainOf("history"), chainOf("cities"), chainOf("import")]).toEqual(["history", "cities", "cities"]);
  });
});

describe("runLeasedHop", () => {
  it("drops a first hop while another chain holds the lease", async () => {
    const { leases } = leaseStore();
    const step = vi.fn(async (next: (kind: "cities") => void) => next("cities"));
    const dispatch = vi.fn();

    expect(await runLeasedHop(leases, { kind: "cities", userId, hop: 0 }, dispatch, step)).toBe("ran");
    expect(await runLeasedHop(leases, { kind: "cities", userId, hop: 0 }, dispatch, step)).toBe("skipped");

    expect(step).toHaveBeenCalledTimes(1);
  });

  it("keeps the lease while the chain goes on and gives it back when it ends", async () => {
    const { leases, held } = leaseStore();

    await runLeasedHop(leases, { kind: "cities", userId, hop: 0 }, vi.fn(), async (next) => next("import"));
    expect(held.has(`${userId}:cities`)).toBe(true);

    await runLeasedHop(leases, { kind: "import", userId, hop: 1 }, vi.fn(), async () => {});
    expect(held.has(`${userId}:cities`)).toBe(false);
  });

  it("gives the history lease back when history hands over to the cities chain", async () => {
    const { leases, held } = leaseStore();

    await runLeasedHop(leases, { kind: "history", userId, hop: 3 }, vi.fn(), async (next) => next("cities"));

    expect(held.has(`${userId}:history`)).toBe(false);
  });

  it("never stops a later hop, even when its lease expired", async () => {
    const { leases } = leaseStore();
    await leases.acquire(userId, "cities", 1);
    const step = vi.fn(async () => {});

    expect(await runLeasedHop(leases, { kind: "cities", userId, hop: 5 }, vi.fn(), step)).toBe("ran");
    expect(step).toHaveBeenCalled();
  });

  it("frees a failed first hop's lease so the queue's retry can run it", async () => {
    const { leases, held } = leaseStore();
    const failing = async () => {
      throw new Error("Overpass down");
    };

    await expect(runLeasedHop(leases, { kind: "cities", userId, hop: 0 }, vi.fn(), failing)).rejects.toThrow();

    expect(held.size).toBe(0);
  });
});
