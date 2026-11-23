const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_TRACKED_KEYS = 2000;

interface AttemptRecord {
  count: number;
  resetAt: number;
}

export interface RateLimitStatus {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class LoginRateLimiter {
  private readonly records = new Map<string, AttemptRecord>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;

  constructor(
    maxAttempts: number = MAX_FAILED_ATTEMPTS,
    windowMs: number = WINDOW_MS
  ) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  private pruneExpired(nowMs: number) {
    if (this.records.size < MAX_TRACKED_KEYS) {
      return;
    }

    for (const [key, record] of this.records.entries()) {
      if (record.resetAt <= nowMs) {
        this.records.delete(key);
      }
    }

    // If still above cap, remove oldest entries to bound memory usage.
    while (this.records.size >= MAX_TRACKED_KEYS) {
      const oldestKey = this.records.keys().next().value;
      if (oldestKey === undefined) break;
      this.records.delete(oldestKey);
    }
  }

  check(key: string, nowMs: number = Date.now()): RateLimitStatus {
    const existing = this.records.get(key);
    if (!existing || existing.resetAt <= nowMs) {
      if (existing) {
        this.records.delete(key);
      }
      return {
        allowed: true,
        remaining: this.maxAttempts,
        retryAfterSeconds: 0,
      };
    }

    const remaining = Math.max(0, this.maxAttempts - existing.count);
    const allowed = existing.count < this.maxAttempts;
    const retryAfterSeconds = allowed
      ? 0
      : Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000));

    return { allowed, remaining, retryAfterSeconds };
  }

  recordFailure(key: string, nowMs: number = Date.now()): RateLimitStatus {
    this.pruneExpired(nowMs);

    const existing = this.records.get(key);
    if (!existing || existing.resetAt <= nowMs) {
      const next: AttemptRecord = {
        count: 1,
        resetAt: nowMs + this.windowMs,
      };
      this.records.set(key, next);
      return this.check(key, nowMs);
    }

    existing.count += 1;
    this.records.set(key, existing);
    return this.check(key, nowMs);
  }

  clear(key: string) {
    this.records.delete(key);
  }
}

export const loginRateLimiter = new LoginRateLimiter();

export function extractClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "unknown";
}
