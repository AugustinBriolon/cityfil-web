import { describe, expect, it } from "vitest";

import { runUploadBodySchema } from "./upload-body";

const validPoint = { lat: 48.9, lng: 2.25, time: 1_700_000_000_000, altitude: 40 };

describe("runUploadBodySchema", () => {
  it("accepts fractional GPS timestamps by truncating them", () => {
    const parsed = runUploadBodySchema.safeParse({
      clientRunId: "run-abcd-12",
      name: "Cityfil · Colombes",
      segments: [
        [
          { ...validPoint, time: 1_700_000_000_000.7 },
          { ...validPoint, lat: 48.901, time: 1_700_000_001_234.2, altitude: null },
        ],
      ],
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.segments[0]?.[0]?.time).toBe(1_700_000_000_000);
    expect(parsed.data.segments[0]?.[1]?.time).toBe(1_700_000_001_234);
  });

  it("turns non-finite altitude into null instead of rejecting the run", () => {
    const parsed = runUploadBodySchema.safeParse({
      clientRunId: "run-abcd-12",
      name: "Cityfil",
      segments: [
        [
          { ...validPoint, altitude: Number.NaN },
          { ...validPoint, lat: 48.901, altitude: Number.POSITIVE_INFINITY },
        ],
      ],
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.segments[0]?.[0]?.altitude).toBeNull();
    expect(parsed.data.segments[0]?.[1]?.altitude).toBeNull();
  });

  it("still rejects a body with too few points", () => {
    const parsed = runUploadBodySchema.safeParse({
      clientRunId: "run-abcd-12",
      name: "Cityfil",
      segments: [[{ ...validPoint }]],
    });
    expect(parsed.success).toBe(false);
  });

  it("refuses a run dated in the future or lasting days, which no phone records", () => {
    const body = (first: number, last: number) => ({
      clientRunId: "run-abcd-12",
      name: "Cityfil",
      segments: [
        [
          { ...validPoint, time: first },
          { ...validPoint, lat: 48.901, time: last },
        ],
      ],
    });
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    expect(runUploadBodySchema.safeParse(body(now - 3_600_000, now)).success).toBe(true);
    // A phone clock a few hours ahead must not cost the runner their run.
    expect(runUploadBodySchema.safeParse(body(now + 2 * 3_600_000, now + 3 * 3_600_000)).success).toBe(true);
    expect(runUploadBodySchema.safeParse(body(now + 2 * day, now + 2 * day + 3_600_000)).success).toBe(false);
    expect(runUploadBodySchema.safeParse(body(now - 3 * day, now)).success).toBe(false);
  });
});
