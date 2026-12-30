import express from "express";
import crypto from "node:crypto";
import mongoose from "mongoose";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { optionalAuth } from "../middleware/auth.js";
import { checkAndConsumeRateLimit, getClientIp } from "../middleware/rateLimit.js";
import AiCache from "../models/AiCache.js";

const router = express.Router();

// --- 1. Multi-Key Pool & Auto-Rotation (Server-only env vars) ---
let keyIndex = 0;
const MAX_COOLDOWN_ENTRIES = 50;
const keyCooldownUntil = new Map();

function getApiKeys() {
  const rawList = [
    ...(process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(",") : []),
    process.env.GEMINI_API_KEY || "",
  ]
    .map((k) => k.trim())
    .filter(Boolean);

  return [...new Set(rawList)];
}

function setKeyCooldown(apiKey, ms) {
  const now = Date.now();
  for (const [k, exp] of keyCooldownUntil.entries()) {
    if (exp <= now) keyCooldownUntil.delete(k);
  }
  if (keyCooldownUntil.size >= MAX_COOLDOWN_ENTRIES) {
    const oldestKey = keyCooldownUntil.keys().next().value;
    keyCooldownUntil.delete(oldestKey);
  }
  keyCooldownUntil.set(apiKey, now + ms);
}

function getOrderedActiveKeys() {
  const keys = getApiKeys();
  if (keys.length === 0) {
    throw new Error("GEMINI_API_KEY (or GEMINI_API_KEYS) is missing in server environment.");
  }

  const now = Date.now();
  const rotated = [];
  for (let i = 0; i < keys.length; i++) {
    const idx = (keyIndex + i) % keys.length;
    rotated.push(keys[idx]);
  }
  keyIndex = (keyIndex + 1) % keys.length;

  const ready = rotated.filter((k) => (keyCooldownUntil.get(k) || 0) <= now);
  const cooling = rotated.filter((k) => (keyCooldownUntil.get(k) || 0) > now);
  return [...ready, ...cooling];
}

function isQuotaError(err) {
  const msg = String(err?.message || "").toLowerCase();
  return (
    err?.status === 429 ||
    msg.includes("429") ||
    msg.includes("quota") ||
    msg.includes("resource_exhausted") ||
    msg.includes("rate limit")
  );
}

// --- 2. Two-Tier SHA-256 Cache (Bounded L1 Memory + MongoDB TTL L2) ---
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_CACHE_ENTRIES = 300;
const responseCache = new Map();

function getCacheKey(contents, noCache) {
  if (noCache) return null;
  // Only cache repeatable, non-PII text prompts (skip multimodal scans & personal histories)
  if (typeof contents !== "string" || contents.length === 0 || contents.length > 6000) {
    return null;
  }
  if (/\b(patient:|clinical profile:|allergies:|chronic conditions:)/i.test(contents)) {
    return null;
  }
  return crypto.createHash("sha256").update(contents).digest("hex");
}

function writeMemoryCache(key, text) {
  if (!key || !text) return;
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    responseCache.delete(oldestKey);
  }
  responseCache.set(key, { text, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function readCache(key) {
  if (!key) return null;

  // L1 bounded in-memory lookup
  const memHit = responseCache.get(key);
  if (memHit) {
    if (Date.now() <= memHit.expiresAt) {
      return memHit.text;
    }
    responseCache.delete(key);
  }

  // L2 MongoDB TTL lookup
  if (mongoose.connection.readyState === 1) {
    try {
      const dbHit = await AiCache.findOne({ key, expireAt: { $gt: new Date() } }).lean();
      if (dbHit?.text) {
        writeMemoryCache(key, dbHit.text);
        return dbHit.text;
      }
    } catch {
      // Non-fatal cache miss on DB error
    }
  }

  return null;
}

async function writeCache(key, text) {
  if (!key || !text) return;
  writeMemoryCache(key, text);

  if (mongoose.connection.readyState === 1) {
    try {
      await AiCache.findOneAndUpdate(
        { key },
        { key, text, expireAt: new Date(Date.now() + CACHE_TTL_MS) },
        { upsert: true, setDefaultsOnInsert: true }
      );
    } catch {
      // Non-fatal cache write failure
    }
  }
}

// POST /api/ai/generate
// Checks SHA-256 cache BEFORE consuming rate-limit or Gemini API quota
router.post("/generate", optionalAuth, async (req, res) => {
  try {
    const { contents, noCache } = req.body || {};
    if (!contents) {
      return res.status(400).json({ error: "Prompt contents are required." });
    }

    const cacheKey = getCacheKey(contents, Boolean(noCache));
    const cachedText = await readCache(cacheKey);
    if (cachedText) {
      return res.json({ text: cachedText, cached: true });
    }

    // Tier 2: Stricter per-user / per-IP AI rate limit (20 req/min)
    const identity = req.user?._id ? `user:${req.user._id}` : `ip:${getClientIp(req)}`;
    const rateResult = await checkAndConsumeRateLimit({
      key: `ai:${identity}`,
      maxRequests: 20,
      windowMs: 60 * 1000,
    });

    res.setHeader("X-RateLimit-Limit", "20");
    res.setHeader("X-RateLimit-Remaining", String(rateResult.remaining));

    if (!rateResult.allowed) {
      res.setHeader("Retry-After", String(rateResult.resetSeconds));
      return res.status(429).json({
        error: "Too many AI requests. Please wait a minute and try again.",
      });
    }

    const orderedKeys = getOrderedActiveKeys();
    const modelPriority = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
    let lastError = null;

    for (const apiKey of orderedKeys) {
      const genAI = new GoogleGenerativeAI(apiKey);
      let keyHitQuota = false;

      for (const modelName of modelPriority) {
        try {
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await model.generateContent(contents);
          const text = result.response.text();
          await writeCache(cacheKey, text);
          return res.json({ text });
        } catch (err) {
          lastError = err;
          if (isQuotaError(err)) {
            keyHitQuota = true;
            console.warn(`[MediLook AI Proxy] Quota limit on ${modelName}, trying next fallback...`);
            continue;
          }
          throw err;
        }
      }

      if (keyHitQuota) {
        setKeyCooldown(apiKey, 60 * 1000);
      }
    }

    const status = lastError?.status === 429 ? 429 : 503;
    return res.status(status).json({
      error: "AI service is temporarily busy. Please try again in a minute.",
    });
  } catch (err) {
    console.error("[MediLook AI Proxy Error]", err);
    return res.status(500).json({
      error: "Unable to process AI request right now. Please try again.",
    });
  }
});

export default router;
