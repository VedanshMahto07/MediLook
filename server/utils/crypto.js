import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function getEncryptionKey() {
  const rawSecret = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!rawSecret) {
    if (process.env.VERCEL || process.env.NODE_ENV === "production") {
      throw new Error("ENCRYPTION_KEY or JWT_SECRET must be configured in production.");
    }
    return crypto.createHash("sha256").update("medilook-local-dev-key").digest();
  }
  return crypto.createHash("sha256").update(rawSecret).digest();
}

/**
 * Encrypts sensitive strings at rest using AES-256-GCM.
 * Output format: base64(iv):base64(authTag):base64(ciphertext)
 */
export function encryptSecret(plaintext) {
  if (typeof plaintext !== "string" || !plaintext) {
    throw new Error("Plaintext secret must be a non-empty string.");
  }
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

/**
 * Decrypts an AES-256-GCM payload produced by encryptSecret.
 */
export function decryptSecret(payload) {
  if (typeof payload !== "string" || !payload.includes(":")) {
    throw new Error("Invalid encrypted secret format.");
  }
  const parts = payload.split(":");
  if (parts.length !== 3) {
    throw new Error("Malformed encrypted secret payload.");
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivB64, "base64");
  const authTag = Buffer.from(tagB64, "base64");
  const encrypted = Buffer.from(dataB64, "base64");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
