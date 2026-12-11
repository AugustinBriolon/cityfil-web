import { afterEach, describe, expect, it, vi } from "vitest";

import { formatPipelineEvent, logPipelineEvent } from "./pipeline-log";

afterEach(() => vi.restoreAllMocks());

describe("pipeline events", () => {
  it("are one JSON line each, searchable by event name", () => {
    const line = formatPipelineEvent({ event: "pipeline_import_idle", userId: "a" });

    expect(JSON.parse(line)).toEqual({ event: "pipeline_import_idle", userId: "a" });
  });

  it("log a reached cap as an error and the rest as info", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    logPipelineEvent({ event: "pipeline_cap_reached", kind: "cities", hop: 401, userId: "a" });
    logPipelineEvent({ event: "pipeline_hop", kind: "cities", hop: 2, userId: "a", outcome: "ran", ms: 40 });

    expect(error).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledTimes(1);
  });
});
