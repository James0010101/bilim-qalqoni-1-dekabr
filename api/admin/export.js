const XLSX = require("xlsx");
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
    const rows = (await sbFetch(query)) || [];
    const sheetData = [
      [
        "№",
        "Ism",
        "Familiya",
        "Sinf",
        "To‘g‘ri javoblar",
        "Jami savollar",
        "Foiz (%)",
        "Sana va vaqt"
      ],
      ...rows.map((r, idx) => [
        idx + 1,
        r.first_name,
        r.last_name,
        r.classroom,
        r.score,
        r.total,
        r.percent,
        formatDateUz(r.created_at)
      ])
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws["!cols"] = [
      { wch: 6 },
      { wch: 20 },
      { wch: 22 },
      { wch: 10 },
      { wch: 18 },
      { wch: 15 },
      { wch: 12 },
      { wch: 22 }
    ];
    XLSX.utils.book_append_sheet(wb, ws, "Natijalar");

    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    const filename = `bilim_qalqoni_${classroom || "barcha"}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(buf);
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message });
  }
};

