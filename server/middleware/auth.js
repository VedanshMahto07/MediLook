import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production.");
  }
  return "medilook-dev-secret-change-in-prod";
};

export function signToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: "7d" });
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({ error: "Sign-in required to access this exclusive clinical feature." });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.userId || !mongoose.Types.ObjectId.isValid(String(decoded.userId))) {
      return res.status(401).json({ error: "Invalid session token. Please sign in again." });
    }

    const user = await User.findById(decoded.userId).select("-passwordHash -googleId -__v");

    if (!user) {
      return res.status(401).json({ error: "Account session no longer exists. Please sign in again." });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session. Please sign in again." });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      if (decoded?.userId && mongoose.Types.ObjectId.isValid(String(decoded.userId))) {
        const user = await User.findById(decoded.userId).select("-passwordHash -googleId -__v");
        if (user) {
          req.user = user;
        }
      }
    }
  } catch {
    // Guest fallback when token is missing/expired
  }
  next();
}
