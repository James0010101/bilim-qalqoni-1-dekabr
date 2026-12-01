const { getJsonBody } = require("./_lib/auth");
const { VALID_CLASSES, sbFetch } = require("./_lib/supabase");

const TOTAL_QUESTIONS = 15;

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const data = getJsonBody(req);
  if (!data) {
    return res.status(400).json({ ok: false, error: "Noto‘g‘ri ma’lumot" });
  }

  const firstName = String(data.firstName || "").trim().slice(0, 60);
  const lastName = String(data.lastName || "").trim().slice(0, 60);
  const classroom = String(data.classroom || "").trim();
  const score = Number(data.score);

  if (!firstName || !lastName) {
    return res.status(400).json({ ok: false, error: "Ism va familiya majburiy" });
  }
  if (!VALID_CLASSES.has(classroom)) {
    return res.status(400).json({ ok: false, error: "Sinf noto‘g‘ri tanlangan" });
  }
  if (!Number.isInteger(score) || score < 0 || score > TOTAL_QUESTIONS) {
    return res.status(400).json({ ok: false, error: "Ball noto‘g‘ri" });
  }

  const percent = Math.round((score / TOTAL_QUESTIONS) * 100);

  try {
    const inserted = await sbFetch("results", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        classroom,
        score,
        total: TOTAL_QUESTIONS,
        percent
      })
    });
    const row = Array.isArray(inserted) ? inserted[0] : inserted;
    return res.status(201).json({ ok: true, id: row ? row.id : null });
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message });
  }
};

