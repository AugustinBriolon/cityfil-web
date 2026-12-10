import { describe, expect, it } from "vitest";

import { manualSyncLimitMessage } from "./manual-sync-rate-limit";

describe("manualSyncLimitMessage", () => {
  it("rounds the wait up to whole minutes, never below one", () => {
    expect(manualSyncLimitMessage(5)).toContain("about 1 minute.");
    expect(manualSyncLimitMessage(61)).toContain("about 2 minutes.");
  });
});
