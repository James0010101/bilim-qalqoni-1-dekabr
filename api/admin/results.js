const { isAdmin } = require("../_lib/auth");
const { VALID_CLASSES, sbFetch, formatDateUz } = require("../_lib/supabase");

module.exports = async (req, res) => {
  if (!isAdmin(req)) {
    return res.status(401).json({ ok: false, error: "Ruxsat yo‘q" });
  }

  const classroom = String((req.query && req.query.classroom) || "").trim();
  const q = String((req.query && req.query.q) || "").trim();

  let query =
    "results?select=id,first_name,last_name,classroom,score,total,percent,created_at&order=id.desc";
  if (classroom && VALID_CLASSES.has(classroom)) {
    query += `&classroom=eq.${encodeURIComponent(classroom)}`;
  }
  if (q) {
    const safeQ = q.replace(/[%(),*]/g, "");
    if (safeQ) {
      query += `&or=(first_name.ilike.*${encodeURIComponent(safeQ)}*,last_name.ilike.*${encodeURIComponent(safeQ)}*)`;
    }
  }

  try {
    const rows = await sbFetch(query);
    const formatted = (rows || []).map((r) => ({
      ...r,
      created_at: formatDateUz(r.created_at)
    }));
    return res.status(200).json({ ok: true, results: formatted });
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message });
  }
};

