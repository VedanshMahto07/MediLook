import express from "express";
import mongoose from "mongoose";
import ScanRecord from "../models/ScanRecord.js";
import MedRoutine from "../models/MedRoutine.js";
import DoctorChat from "../models/DoctorChat.js";
import HealthLog from "../models/HealthLog.js";
import { requireAuth } from "../middleware/auth.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

const vaultLimiter = createRateLimiter({
  prefix: "vault",
  maxRequests: 60,
  windowMs: 60 * 1000,
  keyGenerator: (req) => `user:${req.user?._id || "anon"}`,
  message: "Too many Medical Vault requests. Please wait a moment and try again.",
});

function parsePagination(query, defaultLimit = 20, maxLimit = 50) {
  const page = Math.max(1, Number.parseInt(query?.page, 10) || 1);
  const rawLimit = Number.parseInt(query?.limit, 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildPaginationMeta(page, limit, total) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Every Vault / Sync route strictly requires a signed-in Clinical Member
router.use(requireAuth);
router.use(vaultLimiter);

// --- 1. PRESCRIPTION, LAB & RADIOLOGY SCANS ---
router.get("/scans", async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 20, 50);
    const filter = { userId: req.user._id };

    if (typeof req.query?.q === "string" && req.query.q.trim()) {
      const safeRegex = new RegExp(escapeRegex(req.query.q.trim().slice(0, 80)), "i");
      filter.$or = [
        { fileName: safeRegex },
        { documentType: safeRegex },
        { doctorOrClinic: safeRegex },
        { overallSummary: safeRegex },
      ];
    }

    const [scans, total] = await Promise.all([
      ScanRecord.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ScanRecord.countDocuments(filter),
    ]);

    return res.json({
      scans,
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (err) {
    console.error("[Vault Get Scans Error]", err);
    return res.status(500).json({ error: "Failed to load saved scan records." });
  }
});

router.post("/scans", async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || payload.isValid === false) {
      return res.status(400).json({ error: "Only valid clinical scan results can be saved." });
    }

    const saved = await ScanRecord.create({
      userId: req.user._id,
      fileName: payload.fileName || "Scanned Medical Document",
      documentType: payload.documentType || "Clinical Document",
      documentDate: payload.documentDate || null,
      doctorOrClinic: payload.doctorOrClinic || null,
      patientDetails: payload.patientDetails || {},
      overallSummary: payload.overallSummary || "",
      radiologyFindings: payload.radiologyFindings || null,
      prescribedMedicines: payload.prescribedMedicines || [],
      labBiomarkers: payload.labBiomarkers || [],
      followUpTestsAdvised: payload.followUpTestsAdvised || [],
      lifestyleAndDietAdvice: payload.lifestyleAndDietAdvice || [],
      crossDrugInteractions: payload.crossDrugInteractions || [],
      safetyPrecautions: payload.safetyPrecautions || [],
      questionsForDoctor: payload.questionsForDoctor || [],
    });

    return res.status(201).json({ scan: saved });
  } catch (err) {
    console.error("[Vault Save Scan Error]", err);
    return res.status(500).json({ error: "Failed to save scan record." });
  }
});

router.delete("/scans/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid scan record ID." });
    }
    const deleted = await ScanRecord.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: "Scan record not found." });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error("[Vault Delete Scan Error]", err);
    return res.status(500).json({ error: "Failed to delete scan record." });
  }
});

// --- 2. MEDCLOCK 24H ROUTINE ---
router.get("/medclock", async (req, res) => {
  try {
    const routine = await MedRoutine.findOne({ userId: req.user._id });
    return res.json({
      medications: routine?.medications || [],
      updatedAt: routine?.updatedAt || null,
    });
  } catch (err) {
    console.error("[Vault Get MedClock Error]", err);
    return res.status(500).json({ error: "Failed to fetch saved MedClock routine." });
  }
});

router.put("/medclock", async (req, res) => {
  try {
    const { medications } = req.body;
    if (!Array.isArray(medications)) {
      return res.status(400).json({ error: "Medications array is required." });
    }

    const routine = await MedRoutine.findOneAndUpdate(
      { userId: req.user._id },
      { userId: req.user._id, medications },
      { upsert: true, new: true, runValidators: true }
    );

    return res.json({
      medications: routine.medications,
      updatedAt: routine.updatedAt,
    });
  } catch (err) {
    console.error("[Vault Save MedClock Error]", err);
    return res.status(500).json({ error: "Failed to sync MedClock routine." });
  }
});

// --- 3. AI DOCTOR CONSULTATION HISTORY ---
router.get("/doctor-history", async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 30, 50);
    const filter = { userId: req.user._id };
    const [history, total] = await Promise.all([
      DoctorChat.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit),
      DoctorChat.countDocuments(filter),
    ]);
    return res.json({
      history,
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (err) {
    console.error("[Vault Get Doctor History Error]", err);
    return res.status(500).json({ error: "Failed to load AI Doctor consultation history." });
  }
});

router.post("/doctor-history", async (req, res) => {
  try {
    const { question, aiResponse } = req.body || {};
    if (
      typeof question !== "string" ||
      typeof aiResponse !== "string" ||
      !question.trim() ||
      !aiResponse.trim()
    ) {
      return res.status(400).json({ error: "Question and AI response are required." });
    }

    const entry = await DoctorChat.create({
      userId: req.user._id,
      question,
      aiResponse,
    });

    return res.status(201).json({ entry });
  } catch (err) {
    console.error("[Vault Save Doctor History Error]", err);
    return res.status(500).json({ error: "Failed to save consultation message." });
  }
});

router.delete("/doctor-history", async (req, res) => {
  try {
    await DoctorChat.deleteMany({ userId: req.user._id });
    return res.json({ success: true });
  } catch (err) {
    console.error("[Vault Clear Doctor History Error]", err);
    return res.status(500).json({ error: "Failed to clear consultation history." });
  }
});

// --- 4. HEALTH TOOLS CALCULATION LOGS ---
router.get("/health-logs", async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, 20, 50);
    const filter = { userId: req.user._id };
    const [logs, total] = await Promise.all([
      HealthLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      HealthLog.countDocuments(filter),
    ]);
    return res.json({
      logs,
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (err) {
    console.error("[Vault Get Health Logs Error]", err);
    return res.status(500).json({ error: "Failed to load saved health metrics." });
  }
});

router.post("/health-logs", async (req, res) => {
  try {
    const { toolType, summaryValue, status, inputs, metrics } = req.body || {};
    if (
      typeof toolType !== "string" ||
      typeof summaryValue !== "string" ||
      !toolType.trim() ||
      !summaryValue.trim()
    ) {
      return res.status(400).json({ error: "toolType and summaryValue are required." });
    }

    const log = await HealthLog.create({
      userId: req.user._id,
      toolType,
      summaryValue,
      status: status || "",
      inputs: inputs || {},
      metrics: metrics || {},
    });

    return res.status(201).json({ log });
  } catch (err) {
    console.error("[Vault Save Health Log Error]", err);
    return res.status(500).json({ error: "Failed to save health metric." });
  }
});

router.delete("/health-logs/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid health metric log ID." });
    }
    const deleted = await HealthLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ error: "Health metric log not found." });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error("[Vault Delete Health Log Error]", err);
    return res.status(500).json({ error: "Failed to delete health metric." });
  }
});

export default router;
