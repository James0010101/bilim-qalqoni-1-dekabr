const VALID_CLASSES = new Set([
  "7-A", "7-B",
  "8-A", "8-B",
  "9-A", "9-B",
  "10-A", "10-B",
  "11-A", "11-B",
  "Ustoz"
]);

function getConfig() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";
  if (!url || !key) {
    const err = new Error(
      "Supabase sozlanmagan (SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY kerak)"
    );
    err.statusCode = 503;
    throw err;
  }
  return { url, key };
}

async function sbFetch(path, options = {}) {
  const { url, key } = getConfig();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const err = new Error(
      (data && data.message) || `Supabase xatosi (${res.status})`
    );
    err.statusCode = res.status;
    throw err;
  }
  return data;
}

function formatDateUz(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    // Asia/Tashkent UTC+5
    const t = new Date(d.getTime() + 5 * 3600 * 1000);
    return t.toISOString().replace("T", " ").slice(0, 19);
  } catch {
    return String(iso);
  }
}

module.exports = { VALID_CLASSES, sbFetch, formatDateUz };

