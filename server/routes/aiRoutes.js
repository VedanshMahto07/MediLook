import express from "express";
import crypto from "crypto";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

// --- 1. Multi-Key Pool & Auto-Rotation ---
// Supports GEMINI_API_KEYS="key1,key2,key3" and/or GEMINI_API_KEY="key1"
let keyIndex = 0;
const keyCooldownUntil = new Map(); // key -> timestamp ms

function getApiKeys() {
  const rawList = [
    ...(process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(",") : []),
    process.env.GEMINI_API_KEY || "",
    process.env.VITE_GEMINI_API_KEY || "",
  ]
    .map((k) => k.trim())
    .filter(Boolean);

  return [...new Set(rawList)];
}

function getOrderedActiveKeys() {
  const keys = getApiKeys();
  if (keys.length === 0) {
    throw new Error("GEMINI_API_KEY (or GEMINI_API_KEYS) is missing in server environment (.env).");
  }

  const now = Date.now();
  const rotated = [];
  for (let i = 0; i < keys.length; i++) {
    const idx = (keyIndex + i) % keys.length;
    rotated.push(keys[idx]);
  }
  keyIndex = (keyIndex + 1) % keys.length;

  // Prefer keys not currently on cooldown; keep cooled-down keys at the end as last resort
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

// --- 2. Lightweight In-Memory Response Cache (saves quota on repeated lookups) ---
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_CACHE_ENTRIES = 300;
const responseCache = new Map();

function getCacheKey(contents) {
  // Only cache pure text/string prompts (skip multimodal image scans & long personal histories)
  if (typeof contents !== "string" || contents.length > 6000) return null;
  return crypto.createHash("sha256").update(contents).digest("hex");
}

function readCache(key) {
  if (!key) return null;
  const hit = responseCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return hit.text;
}

function writeCache(key, text) {
  if (!key || !text) return;
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    responseCache.delete(oldestKey);
  }
  responseCache.set(key, { text, expiresAt: Date.now() + CACHE_TTL_MS });
}

// --- 3. Per-IP Rate Limiter (protects against spam/bots on public deployment) ---
const RATE_WINDOW_MS = 60 * 1000;
const MAX_REQ_PER_MIN = 30;
const ipRequests = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= MAX_REQ_PER_MIN) {
    return false;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return true;
}

// POST /api/ai/generate
// Keeps Gemini API keys private on the server with multi-key rotation, caching, and rate limiting
router.post("/generate", optionalAuth, async (req, res) => {
  try {
    const clientIp = req.ip || req.headers["x-forwarded-for"] || "unknown";
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        error: "Too many AI requests from this connection. Please wait a minute and try again.",
      });
    }

    const { contents } = req.body;
    if (!contents) {
      return res.status(400).json({ error: "Prompt contents are required." });
    }

    const cacheKey = getCacheKey(contents);
    const cachedText = readCache(cacheKey);
    if (cachedText) {
      return res.json({ text: cachedText, cached: true });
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
          writeCache(cacheKey, text);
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
        keyCooldownUntil.set(apiKey, Date.now() + 60 * 1000);
      }
    }

    const status = lastError?.status || 429;
    return res.status(status).json({
      error: "All AI keys are temporarily rate-limited. Please try again in a minute.",
    });
  } catch (err) {
    console.error("[MediLook AI Proxy Error]", err);
    const status = err?.status || 500;
    return res.status(status).json({
      error: err?.message || "AI generation failed on server.",
    });
  }
});

export default router;
