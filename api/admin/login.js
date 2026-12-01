const {
  ADMIN_USER,
  ADMIN_PASS,
  SESSION_TTL,
  safeEq,
  createToken,
  getJsonBody
} = require("../_lib/auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const data = getJsonBody(req);
  if (!data) {
    return res.status(400).json({ ok: false, error: "Ma’lumot yuborilmadi" });
  }
  const username = String(data.username || "");
  const password = String(data.password || "");

  if (safeEq(username, ADMIN_USER) && safeEq(password, ADMIN_PASS)) {
    const token = createToken(ADMIN_USER);
    res.setHeader(
      "Set-Cookie",
      `admin_session=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${SESSION_TTL}`
    );
    return res.status(200).json({ ok: true, username: ADMIN_USER });
  }
  return res.status(401).json({ ok: false, error: "Login yoki parol noto‘g‘ri" });
};

