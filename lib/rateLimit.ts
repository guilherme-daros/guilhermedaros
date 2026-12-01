import { headers } from "next/headers";

/**
 * Resolve the caller's IP address from request headers.
 * Safe to call from any server action or route handler.
 */
export async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    return (
      h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      h.get("x-real-ip") ??
      "unknown"
    );
  } catch {
    return "unknown";
  }
}

/**
 * In-process fixed-window rate limiter with per-entry expiry and bounded store size.
 * Works per-deployment instance (no Redis required).
 */

type RateLimitEntry = { count: number; expiresAt: number };
const MAX_STORE_SIZE = 5_000;
const store = new Map<string, RateLimitEntry>();

export interface RateLimitOptions {
  /** Max number of requests allowed within the window */
  limit: number;
  /** Window size in milliseconds */
  windowMs: number;
}

function purgeExpired(now: number): void {
  for (const [key, entry] of store.entries()) {
    if (now >= entry.expiresAt) {
      store.delete(key);
    }
  }
}

/**
 * Returns true when the key has exceeded the rate limit, false otherwise.
 */
export function isRateLimited(key: string, options: RateLimitOptions): boolean {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now >= entry.expiresAt) {
    if (!entry && store.size >= MAX_STORE_SIZE) {
      purgeExpired(now);
      if (store.size >= MAX_STORE_SIZE) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) {
          store.delete(oldestKey);
        }
      }
    }
    store.set(key, { count: 1, expiresAt: now + options.windowMs });
    return false;
  }

  entry.count += 1;
  return entry.count > options.limit;
}

/**
 * Clears the rate-limit store (intended for unit tests).
 */
export function resetRateLimiter(): void {
  store.clear();
}

// Periodically clean up expired entries to prevent memory growth
if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    purgeExpired(Date.now());
  }, 60_000);
  timer.unref?.();
}
