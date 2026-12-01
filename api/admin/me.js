const { ADMIN_USER, isAdmin } = require("../_lib/auth");

module.exports = async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({ ok: false, error: "Ruxsat yo‘q" });
  }
  return res.status(200).json({ ok: true, username: ADMIN_USER });
};

