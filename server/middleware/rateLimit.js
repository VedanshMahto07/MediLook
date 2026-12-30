import mongoose from "mongoose";
import RateLimit from "../models/RateLimit.js";

const MAX_MEMORY_BUCKETS = 5000;
const memoryBuckets = new Map();

export function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function consumeMemoryBucket(bucketKey, windowMs) {
  const now = Date.now();
  const existing = memoryBuckets.get(bucketKey);

  if (!existing || existing.expireAt <= now) {
    if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
      const oldestKey = memoryBuckets.keys().next().value;
      memoryBuckets.delete(oldestKey);
    }
    const fresh = { count: 1, expireAt: now + windowMs };
    memoryBuckets.set(bucketKey, fresh);
    return { count: 1, resetMs: windowMs };
  }

  existing.count += 1;
  return { count: existing.count, resetMs: Math.max(1000, existing.expireAt - now) };
}

export async function checkAndConsumeRateLimit({ key, maxRequests, windowMs }) {
  const now = Date.now();
  const windowBucket = Math.floor(now / windowMs);
  const windowEnd = new Date((windowBucket + 1) * windowMs);
  const fullKey = `${key}:${windowBucket}`;

  if (mongoose.connection.readyState === 1) {
    try {
      const doc = await RateLimit.findOneAndUpdate(
        { key: fullKey },
        {
          $inc: { count: 1 },
          $setOnInsert: { expireAt: windowEnd },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      ).lean();

      const count = doc?.count || 1;
      const resetMs = Math.max(1000, windowEnd.getTime() - now);
      return {
        allowed: count <= maxRequests,
        remaining: Math.max(0, maxRequests - count),
        resetSeconds: Math.ceil(resetMs / 1000),
      };
    } catch {
      // Fall back cleanly to bounded in-memory limiter if Mongo write fails
    }
  }

  const mem = consumeMemoryBucket(fullKey, windowMs);
  return {
    allowed: mem.count <= maxRequests,
    remaining: Math.max(0, maxRequests - mem.count),
    resetSeconds: Math.ceil(mem.resetMs / 1000),
  };
}

/**
 * Express middleware factory for tiered MongoDB-backed rate limiting.
 */
export function createRateLimiter({
  prefix,
  maxRequests,
  windowMs,
  keyGenerator,
  message = "Too many requests. Please wait a moment and try again.",
}) {
  return async (req, res, next) => {
    try {
      const identity = keyGenerator ? keyGenerator(req) : getClientIp(req);
      const result = await checkAndConsumeRateLimit({
        key: `${prefix}:${identity}`,
        maxRequests,
        windowMs,
      });

      res.setHeader("X-RateLimit-Limit", String(maxRequests));
      res.setHeader("X-RateLimit-Remaining", String(result.remaining));

      if (!result.allowed) {
        res.setHeader("Retry-After", String(result.resetSeconds));
        return res.status(429).json({ error: message });
      }

      next();
    } catch {
      // Fail open rather than breaking legitimate traffic if limiter throws unexpectedly
      next();
    }
  };
}
