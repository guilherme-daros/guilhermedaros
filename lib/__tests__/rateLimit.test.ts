import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { isRateLimited, resetRateLimiter } from "../rateLimit";

describe("rateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetRateLimiter();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("enforces multi-minute windows past the 60-second cleanup interval", () => {
    const opts = { limit: 2, windowMs: 10 * 60 * 1000 };

    expect(isRateLimited("contact:10.0.0.1", opts)).toBe(false);
    expect(isRateLimited("contact:10.0.0.1", opts)).toBe(false);
    expect(isRateLimited("contact:10.0.0.1", opts)).toBe(true);

    // Advance 2 minutes (past 60s periodic cleanup) — still inside 10-min window
    vi.advanceTimersByTime(2 * 60 * 1000);
    expect(isRateLimited("contact:10.0.0.1", opts)).toBe(true);

    // Advance past full 10-minute window — resets cleanly
    vi.advanceTimersByTime(9 * 60 * 1000);
    expect(isRateLimited("contact:10.0.0.1", opts)).toBe(false);
  });

  it("bounds memory growth by evicting oldest entries when store reaches capacity", () => {
    const opts = { limit: 1, windowMs: 60_000 };

    for (let i = 0; i < 5_005; i += 1) {
      expect(isRateLimited(`ip:${i}`, opts)).toBe(false);
    }

    // Oldest key (ip:0) was evicted when exceeding 5,000 entries, so it starts fresh
    expect(isRateLimited("ip:0", opts)).toBe(false);
    // Most recent key (ip:5004) is still tracked and rate-limited on second hit
    expect(isRateLimited("ip:5004", opts)).toBe(true);
  });
});
