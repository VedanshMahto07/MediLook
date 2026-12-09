import dns from "node:dns/promises";

const BLOCKED_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "localhost",
  "invalid",
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "guerrillamail.info",
  "yopmail.com",
  "throwawaymail.com",
  "trashmail.com",
  "fakeinbox.com",
  "getnada.com",
  "dispostable.com",
  "sharklasers.com",
  "maildrop.cc",
]);

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function validateRealEmail(rawEmail) {
  const email = (rawEmail || "").trim().toLowerCase();

  if (!EMAIL_REGEX.test(email)) {
    return { valid: false, error: "Please enter a valid email address." };
  }

  const domain = email.split("@")[1];
  if (!domain || BLOCKED_DOMAINS.has(domain)) {
    return {
      valid: false,
      error: "Test or disposable email domains (such as example.com) are not permitted. Please use a real email address.",
    };
  }

  // Verify the domain actually exists on the internet (MX record first, OS DNS lookup fallback)
  try {
    const mxRecords = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => setTimeout(() => reject(new Error("DNS timeout")), 3500)),
    ]);

    if (Array.isArray(mxRecords) && mxRecords.length > 0) {
      return { valid: true, email };
    }
    return {
      valid: false,
      error: `No active mail server found for "${domain}". Please use a real email provider (e.g., Gmail, Outlook, Yahoo).`,
    };
  } catch (mxErr) {
    // If c-ares MX query is refused locally on Windows, fall back to OS DNS lookup
    if (mxErr?.code === "ENOTFOUND" || mxErr?.code === "ENODATA") {
      return {
        valid: false,
        error: `The email domain "${domain}" does not exist. Please enter a valid email address.`,
      };
    }

    try {
      await dns.lookup(domain);
      return { valid: true, email };
    } catch {
      return {
        valid: false,
        error: `The email domain "${domain}" does not appear to be valid. Please use a real email address.`,
      };
    }
  }
}
