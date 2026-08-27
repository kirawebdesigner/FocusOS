import { describe, expect, it } from "vitest";

import { formatDuration, formatMinutes, getRemainingSeconds } from "../lib/focus-utils";

describe("focus timer helpers", () => {
  it("formats minute and hour durations consistently", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(90)).toBe("01:30");
    expect(formatDuration(3661)).toBe("1:01:01");
  });

  it("derives remaining time from timestamps", () => {
    const startedAt = 1_000_000;
    expect(getRemainingSeconds(startedAt, 90 * 60, startedAt + 30_000)).toBe(5_370);
    expect(getRemainingSeconds(startedAt, 60, startedAt + 61_000)).toBe(0);
  });

  it("formats larger minute values for compact cards", () => {
    expect(formatMinutes(25)).toBe("25m");
    expect(formatMinutes(60)).toBe("1h");
    expect(formatMinutes(90)).toBe("1h 30m");
  });
});
