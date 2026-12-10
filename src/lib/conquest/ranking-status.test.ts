import { describe, expect, it } from "vitest";

import { parseRankingStatus } from "./ranking-status";

describe("parseRankingStatus", () => {
  it.each(["ranked", "held", "excluded"])("reads %s", (status) => {
    expect(parseRankingStatus(status)).toBe(status);
  });

  it.each(["banned", "", null, undefined, 1])("refuses %j", (value) => {
    expect(parseRankingStatus(value)).toBeNull();
  });
});
