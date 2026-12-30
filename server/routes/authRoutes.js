import express from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import EmailOtp from "../models/EmailOtp.js";
import ScanRecord from "../models/ScanRecord.js";
import MedRoutine from "../models/MedRoutine.js";
import DoctorChat from "../models/DoctorChat.js";
import HealthLog from "../models/HealthLog.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import { validateRealEmail } from "../utils/emailValidator.js";
import { sendOtpEmail } from "../utils/mailer.js";

const router = express.Router();

const authStrictLimiter = createRateLimiter({
  prefix: "auth-strict",
  maxRequests: 15,
  windowMs: 15 * 60 * 1000,
  message: "Too many authentication attempts. Please wait 15 minutes and try again.",
});

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || "",
    authProvider: user.authProvider || "local",
    membershipTier: user.membershipTier,
    clinicalProfile: user.clinicalProfile || {
      age: "",
      bloodGroup: "",
      allergies: "",
      chronicConditions: "",
    },
    createdAt: user.createdAt,
  };
}

// POST /api/auth/send-otp (Validates real domain + sends 6-digit OTP email)
router.post("/send-otp", authStrictLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your full name (at least 2 characters)." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }

    const existing = await User.findOne({ email: emailCheck.email });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const [passwordHash, otpHash] = await Promise.all([
      bcrypt.hash(password, 10),
      bcrypt.hash(otpCode, 10),
    ]);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await EmailOtp.findOneAndUpdate(
      { email: emailCheck.email },
      {
        email: emailCheck.email,
        name: name.trim(),
        passwordHash,
        otpHash,
        attempts: 0,
        expiresAt,
      },
      { upsert: true, new: true }
    );

    await sendOtpEmail(emailCheck.email, name.trim(), otpCode);
    return res.json({
      success: true,
      email: emailCheck.email,
      message: `A 6-digit verification code has been sent to ${emailCheck.email}.`,
    });
  } catch (err) {
    console.error("[Auth Send OTP Error]", err);
    return res.status(500).json({
      error: "Unable to send verification code. Please try again.",
    });
  }
});

// POST /api/auth/verify-otp (Verifies 6-digit code & creates verified account)
router.post("/verify-otp", authStrictLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanOtp = typeof otp === "string" ? otp.trim() : "";

    if (!normalizedEmail || !/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ error: "Please enter the 6-digit verification code." });
    }

    const record = await EmailOtp.findOne({ email: normalizedEmail });
    if (!record || record.expiresAt < new Date()) {
      return res.status(400).json({ error: "Verification code expired. Please request a new code." });
    }

    if (record.attempts >= 5) {
      await EmailOtp.deleteOne({ _id: record._id });
      return res.status(429).json({ error: "Too many incorrect attempts. Please request a new code." });
    }

    const matches = await bcrypt.compare(cleanOtp, record.otpHash);
    if (!matches) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ error: "Incorrect verification code. Please check your inbox and try again." });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      await EmailOtp.deleteOne({ _id: record._id });
      return res.status(409).json({ error: "Account already exists. Please sign in." });
    }

    const user = await User.create({
      name: record.name,
      email: record.email,
      passwordHash: record.passwordHash,
      authProvider: "local",
    });

    await EmailOtp.deleteOne({ _id: record._id });

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("[Auth Verify OTP Error]", err);
    return res.status(500).json({ error: "Verification failed. Please try again." });
  }
});

// POST /api/auth/register (Direct fallback with strict email domain validation)
router.post("/register", authStrictLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const emailCheck = await validateRealEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }

    const existing = await User.findOne({ email: emailCheck.email });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: emailCheck.email,
      passwordHash,
    });

    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("[Auth Register Error]", err);
    return res.status(500).json({ error: "Unable to create account right now. Please try again." });
  }
});

// POST /api/auth/login
router.post("/login", authStrictLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (!user.passwordHash) {
      return res.status(401).json({ error: "This account was created with Google. Please click Continue with Google." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = signToken(user._id);
    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("[Auth Login Error]", err);
    return res.status(500).json({ error: "Unable to sign in right now. Please try again." });
  }
});

// POST /api/auth/google (Verifies Google Identity Services ID Token)
router.post("/google", authStrictLimiter, async (req, res) => {
  try {
    const { credential } = req.body || {};
    if (typeof credential !== "string" || !credential.trim()) {
      return res.status(400).json({ error: "Google credential token is required." });
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const payload = await verifyRes.json();

    if (!verifyRes.ok || payload.error_description || payload.email_verified !== "true") {
      return res.status(401).json({ error: "Invalid or expired Google sign-in token." });
    }

    const expectedClientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
    if (expectedClientId && payload.aud !== expectedClientId) {
      return res.status(401).json({ error: "Google token client mismatch." });
    }

    const email = payload.email.trim().toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        authProvider: "google",
        googleId: payload.sub,
        avatar: payload.picture || "",
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      if (!user.avatar && payload.picture) user.avatar = payload.picture;
      await user.save();
    }

    const token = signToken(user._id);
    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("[Auth Google Error]", err);
    return res.status(500).json({ error: "Google Sign-In failed on the server." });
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res) => {
  try {
    const [scanCount, doctorCount, medRoutine, healthLogCount] = await Promise.all([
      ScanRecord.countDocuments({ userId: req.user._id }),
      DoctorChat.countDocuments({ userId: req.user._id }),
      MedRoutine.findOne({ userId: req.user._id }),
      HealthLog.countDocuments({ userId: req.user._id }),
    ]);

    return res.json({
      user: sanitizeUser(req.user),
      stats: {
        savedScans: scanCount,
        doctorConsultations: doctorCount,
        medClockCount: medRoutine?.medications?.length || 0,
        healthLogs: healthLogCount,
      },
    });
  } catch (err) {
    console.error("[Auth Me Error]", err);
    return res.status(500).json({ error: "Unable to load profile details." });
  }
});

// PUT /api/auth/profile
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const { name, age, bloodGroup, allergies, chronicConditions } = req.body || {};

    if (typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 80) {
      req.user.name = name.trim();
    }

    req.user.clinicalProfile = {
      age: typeof age === "string" ? age.slice(0, 20) : req.user.clinicalProfile?.age ?? "",
      bloodGroup: typeof bloodGroup === "string" ? bloodGroup.slice(0, 20) : req.user.clinicalProfile?.bloodGroup ?? "",
      allergies: typeof allergies === "string" ? allergies.slice(0, 500) : req.user.clinicalProfile?.allergies ?? "",
      chronicConditions:
        typeof chronicConditions === "string"
          ? chronicConditions.slice(0, 500)
          : req.user.clinicalProfile?.chronicConditions ?? "",
    };

    await req.user.save();
    return res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    console.error("[Profile Update Error]", err);
    return res.status(500).json({ error: "Failed to update clinical profile." });
  }
});

export default router;
