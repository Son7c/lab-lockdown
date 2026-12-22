const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 30;
const MAX_TRACKED_KEYS = 2000;

interface RateLimitBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateLimitBucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first.slice(0, 64);
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }

  return "local-client";
}

function pruneOldBuckets(now: number): void {
  if (buckets.size <= MAX_TRACKED_KEYS) {
    return;
  }

  for (const [key, bucket] of buckets.entries()) {
    const active = bucket.timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

export function checkRateLimit(
  key: string,
  now: number = Date.now(),
): RateLimitResult {
  pruneOldBuckets(now);

  const existing = buckets.get(key);
  const recent = existing
    ? existing.timestamps.filter((ts) => now - ts < WINDOW_MS)
    : [];

  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterMs = Math.max(1000, WINDOW_MS - (now - oldest));
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - recent.length),
    retryAfterSec: 0,
  };
}
