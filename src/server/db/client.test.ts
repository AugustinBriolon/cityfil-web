import { describe, expect, it } from "vitest";

import { createDatabase, POOL_OPTIONS } from "./client";

describe("createDatabase", () => {
  it("opens a small pool that gives idle and unreachable connections up quickly", async () => {
    const database = createDatabase("postgres://user:secret@localhost:1/none");

    expect(database.$client.options).toMatchObject({
      max: POOL_OPTIONS.max,
      idle_timeout: POOL_OPTIONS.idle_timeout,
      connect_timeout: POOL_OPTIONS.connect_timeout,
    });
    await database.$client.end();
  });
});
