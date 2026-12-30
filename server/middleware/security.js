const BLOCKED_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const BOT_USER_AGENT_REGEX =
  /(headlesschrome|puppeteer|playwright|selenium|scrapy|python-requests|aiohttp|httpx|go-http-client|java\/|libwww-perl|nikto|sqlmap|masscan|zgrab|curl\/|wget\/)/i;

/**
 * Recursively strips MongoDB operators ($...) and prototype-pollution keys
 * from incoming request payloads.
 */
export function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value && typeof value === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (BLOCKED_PROTO_KEYS.has(key) || key.startsWith("$") || key.includes(".")) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  if (req.params && typeof req.params === "object") {
    req.params = sanitizeValue(req.params);
  }
  if (req.query && typeof req.query === "object") {
    const sanitizedQuery = sanitizeValue(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in sanitizedQuery)) {
        delete req.query[key];
      } else {
        req.query[key] = sanitizedQuery[key];
      }
    }
  }
  next();
}

export function getAllowedOrigins() {
  const configured = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const origins = new Set(["https://medilook.vercel.app", ...configured]);

  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`);
  }

  if (!process.env.VERCEL && process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:5173");
    origins.add("http://127.0.0.1:5173");
    origins.add("http://localhost:4173");
    origins.add("http://localhost:3000");
  }

  return origins;
}

export function isOriginAllowed(origin) {
  if (!origin) return false;
  if (getAllowedOrigins().has(origin)) return true;
  // Allow Vercel preview deployments for this project
  if (/^https:\/\/medilook(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin)) {
    return true;
  }
  return false;
}

export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(self), geolocation=()");
  if (req.path.startsWith("/api")) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
  }
  next();
}

export function botAndOriginGuard(req, res, next) {
  // Allow health probes without strict browser headers
  if (req.path === "/health" || req.path === "/api/health") {
    return next();
  }

  const userAgent = String(req.headers["user-agent"] || "").trim();
  if (!userAgent || BOT_USER_AGENT_REGEX.test(userAgent)) {
    return res.status(403).json({ error: "Automated or headless client requests are blocked." });
  }

  const secFetchSite = String(req.headers["sec-fetch-site"] || "").toLowerCase();
  if (secFetchSite === "cross-site") {
    return res.status(403).json({ error: "Cross-site API requests are not permitted." });
  }

  const origin = req.headers.origin;
  if (origin && !isOriginAllowed(origin)) {
    return res.status(403).json({ error: "Origin not allowed by MediLook security policy." });
  }

  next();
}
