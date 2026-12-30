import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import vaultRoutes from "./routes/vaultRoutes.js";
import {
  securityHeaders,
  botAndOriginGuard,
  sanitizeInput,
  isOriginAllowed,
} from "./middleware/security.js";
import { createRateLimiter } from "./middleware/rateLimit.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1);
app.disable("x-powered-by");

// HTTP security headers across all responses
app.use(securityHeaders);

// Strict CORS allowlist
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isOriginAllowed(origin)) {
        return callback(null, true);
      }
      const err = new Error("CORS origin not allowed");
      err.status = 403;
      return callback(err);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Bot & origin guard for API endpoints
app.use("/api", botAndOriginGuard);

// Tier 1: Global per-IP burst protection across all API endpoints (120 req/min)
const globalApiLimiter = createRateLimiter({
  prefix: "global",
  maxRequests: 120,
  windowMs: 60 * 1000,
  message: "Too many requests from this IP. Please slow down and try again shortly.",
});
app.use("/api", globalApiLimiter);

// Multimodal AI endpoint allows base64 medical scans up to 12 MB
app.use("/api/ai", express.json({ limit: "12mb" }), sanitizeInput, aiRoutes);

// Vault scan archive allows up to 256 KB structured JSON
app.use("/api/vault/scans", express.json({ limit: "256kb" }));

// Strict 64 KB JSON body limit for all other API endpoints
app.use(express.json({ limit: "64kb" }));
app.use(sanitizeInput);

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "MediLook Backend API",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/vault", vaultRoutes);

// Global error handler (sanitizes 413, 400 JSON syntax errors, 403 CORS, and 500 internal errors)
app.use((err, _req, res, _next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Payload too large. Please reduce the request size." });
  }
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON request body." });
  }
  if (err?.status === 403) {
    return res.status(403).json({ error: "Request blocked by security policy." });
  }
  console.error("[MediLook Server Error]", err);
  return res.status(500).json({ error: "An unexpected server error occurred." });
});

function startServer() {
  app.listen(PORT, () => {
    console.log(`[MediLook Server] Running on http://localhost:${PORT}`);
  });
  connectDB();
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
