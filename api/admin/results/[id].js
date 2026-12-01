const { isAdmin } = require("../../_lib/auth");
const { sbFetch } = require("../../_lib/supabase");

module.exports = async (req, res) => {
  if (req.method !== "DELETE") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  if (!isAdmin(req)) {
    return res.status(401).json({ ok: false, error: "Ruxsat yo‘q" });
  }

  const id = Number(req.query && req.query.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ ok: false, error: "Noto‘g‘ri ID" });
  }

  try {
    await sbFetch(`results?id=eq.${id}`, { method: "DELETE" });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message });
  }
};

