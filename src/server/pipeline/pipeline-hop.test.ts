import { describe, expect, it } from "vitest";

import {
  MAX_HOP_DELIVERIES,
  openPipelineHop,
  planAfterCitiesHop,
  retryPipelineHop,
  sealPipelineHop,
  signPipelineHop,
  verifyPipelineHop,
} from "./pipeline-hop";

const SECRET = "s".repeat(40);
const BODY = JSON.stringify({ kind: "cities", userId: "b6619536-23ed-4515-b295-29de7215f482", hop: 3 });

describe("pipeline hop signature", () => {
  it("accepts the body it signed until it expires", () => {
    const signature = signPipelineHop(SECRET, BODY, 1_000);
    expect(verifyPipelineHop(SECRET, BODY, signature, 2_000)).toBe(true);
    expect(verifyPipelineHop(SECRET, BODY, signature, 1_000 + 26 * 60 * 60 * 1000)).toBe(false);
  });

  it("rejects another body, another secret, and missing or malformed signatures", () => {
    const signature = signPipelineHop(SECRET, BODY, 1_000);
    expect(verifyPipelineHop(SECRET, BODY.replace("cities", "import"), signature, 2_000)).toBe(false);
    expect(verifyPipelineHop("t".repeat(40), BODY, signature, 2_000)).toBe(false);
    expect(verifyPipelineHop(SECRET, BODY, null, 2_000)).toBe(false);
    expect(verifyPipelineHop(SECRET, BODY, "nope", 2_000)).toBe(false);
  });
});

describe("pipeline queue message", () => {
  const hop = { kind: "cities" as const, userId: "b6619536-23ed-4515-b295-29de7215f482", hop: 3 };

  it("opens the hop it sealed, a day later still", () => {
    const message = sealPipelineHop(SECRET, hop, 1_000);
    expect(openPipelineHop(SECRET, message, 1_000 + 24 * 60 * 60 * 1000)).toEqual(hop);
  });

  it("drops expired, forged, retargeted and malformed messages", () => {
    const message = sealPipelineHop(SECRET, hop, 1_000);
    expect(openPipelineHop(SECRET, message, 1_000 + 26 * 60 * 60 * 1000)).toBeNull();
    expect(openPipelineHop("t".repeat(40), message, 2_000)).toBeNull();
    const otherUser = { ...message, body: message.body.replace(hop.userId, "a6619536-23ed-4515-b295-29de7215f482") };
    expect(openPipelineHop(SECRET, otherUser, 2_000)).toBeNull();
    expect(openPipelineHop(SECRET, hop, 2_000)).toBeNull();
    expect(openPipelineHop(SECRET, null, 2_000)).toBeNull();
    const notAHop = JSON.stringify({ kind: "delete", userId: hop.userId, hop: 0 });
    expect(
      openPipelineHop(SECRET, { body: notAHop, signature: signPipelineHop(SECRET, notAHop, 1_000) }, 2_000),
    ).toBeNull();
  });
});

describe("retryPipelineHop", () => {
  it("waits twice as long after each failed delivery, then gives the hop up", () => {
    expect([1, 2, 3, 4].map(retryPipelineHop)).toEqual([
      { afterSeconds: 30 },
      { afterSeconds: 60 },
      { afterSeconds: 120 },
      { afterSeconds: 240 },
    ]);
    expect(retryPipelineHop(MAX_HOP_DELIVERIES)).toEqual({ acknowledge: true });
  });
});

describe("planAfterCitiesHop", () => {
  const idle = {
    discoveryContinues: false,
    stillMatching: false,
    matchingProgressed: false,
    importWaiting: false,
    importRunning: false,
    importSlotFree: true,
  };

  it("notifies once nothing is left", () => {
    expect(planAfterCitiesHop(idle)).toEqual({ continueCities: false, startImport: false, notify: true });
  });

  it("starts an import beside geocoding that still continues", () => {
    expect(planAfterCitiesHop({ ...idle, discoveryContinues: true, importWaiting: true })).toEqual({
      continueCities: true,
      startImport: true,
      notify: false,
    });
  });

  it("starts another import while a slot is free, none once all are taken, and waits before notifying", () => {
    expect(planAfterCitiesHop({ ...idle, importWaiting: true, importRunning: true })).toEqual({
      continueCities: false,
      startImport: true,
      notify: false,
    });
    expect(
      planAfterCitiesHop({ ...idle, importWaiting: true, importRunning: true, importSlotFree: false }).startImport,
    ).toBe(false);
    expect(planAfterCitiesHop({ ...idle, importRunning: true }).notify).toBe(false);
  });

  it("keeps matching while runs get matched, and stops without notifying once a hop matches none", () => {
    expect(planAfterCitiesHop({ ...idle, stillMatching: true, matchingProgressed: true }).continueCities).toBe(true);
    expect(planAfterCitiesHop({ ...idle, stillMatching: true })).toEqual({
      continueCities: false,
      startImport: false,
      notify: false,
    });
  });
});
