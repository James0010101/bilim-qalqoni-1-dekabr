const crypto = require("crypto");

const ADMIN_USER = process.env.ADMIN_USER || "Admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "admin090";
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || "bilim-qalqoni-1-dekabr-2026-secret";
const SESSION_TTL = 12 * 3600;

function safeEq(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function createToken(username) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
  const payload = `${username}:${exp}`;
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("hex");
  return `${payload}:${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;
  const [username, expStr, sig] = parts;
  if (!safeEq(username, ADMIN_USER)) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(`${username}:${exp}`)
    .digest("hex");
  return safeEq(sig, expected);
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || "";
  raw.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function isAdmin(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ") && verifyToken(auth.slice(7).trim())) {
    return true;
  }
  const cookies = parseCookies(req);
  return verifyToken(cookies.admin_session);
}

function getJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

module.exports = {
  ADMIN_USER,
  ADMIN_PASS,
  SESSION_TTL,
  safeEq,
  createToken,
  isAdmin,
  getJsonBody
};

