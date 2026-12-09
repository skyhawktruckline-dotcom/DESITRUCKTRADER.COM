// Small in-memory fixed-window rate limiter. State lives in this process only (one Railway instance),
// which is enough for the password-reset endpoints. Keys are hashed by the caller when they hold PII.
type Bucket = { count: number; resetAt: number };

const MAX_KEYS = 20_000;

export function createRateLimiter(limit: number, windowMs: number) {
  const buckets = new Map<string, Bucket>();

  function sweep(now: number) {
    for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
    // Hard cap so a flood of distinct keys cannot grow memory without bound: drop the oldest entries.
    if (buckets.size > MAX_KEYS) {
      let excess = buckets.size - MAX_KEYS;
      for (const key of buckets.keys()) {
        buckets.delete(key);
        if (--excess <= 0) break;
      }
    }
  }

  return {
    /** Counts one hit. Returns true if the caller is still within the limit. */
    hit(key: string, now = Date.now()): boolean {
      if (buckets.size > MAX_KEYS / 2) sweep(now);
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      bucket.count += 1;
      return bucket.count <= limit;
    },
    reset() {
      buckets.clear();
    },
  };
}

/** Best-effort client IP behind Railway's proxy. */
export function clientIp(headers: Headers): string {
  const direct = headers.get("cf-connecting-ip") ?? headers.get("x-real-ip");
  if (direct) return direct.trim().slice(0, 64);
  const forwarded = (headers.get("x-forwarded-for") ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  // The proxy appends the real peer last; earlier entries can be supplied by the client.
  return (forwarded[forwarded.length - 1] ?? "unknown").slice(0, 64);
}
