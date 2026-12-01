const $ = (id) => document.getElementById(id);

function showDashboard(show) {
  $("loginCard").classList.toggle("hidden", show);
  $("dashboard").classList.toggle("hidden", !show);
  $("logoutBtn").classList.toggle("hidden", !show);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function checkAuth() {
  try {
    const res = await fetch("/api/admin/me");
    if (res.ok) {
      showDashboard(true);
      await loadResults();
    } else {
      showDashboard(false);
    }
  } catch {
    showDashboard(false);
  }
}

async function loadResults() {
  const classroom = $("classFilter").value;
  const q = $("searchInput").value.trim();
  const params = new URLSearchParams();
  if (classroom) params.set("classroom", classroom);
  if (q) params.set("q", q);

  const res = await fetch(`/api/admin/results?${params.toString()}`);
  if (res.status === 401) {
    showDashboard(false);
    return;
  }
  const data = await res.json();
  const rows = data.results || [];

  // KPI
  $("kpiTotal").textContent = rows.length;
  if (rows.length > 0) {
    const avg = (rows.reduce((s, r) => s + r.score, 0) / rows.length).toFixed(1);
    const perfect = rows.filter((r) => r.score === r.total).length;
    $("kpiAvg").textContent = `${avg} / 15`;
    $("kpiPerfect").textContent = perfect;
  } else {
    $("kpiAvg").textContent = "0 / 15";
    $("kpiPerfect").textContent = "0";
  }

  const tbody = $("resultsBody");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-dim)">Hozircha natijalar topilmadi</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (r, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(r.first_name)}</td>
        <td>${escapeHtml(r.last_name)}</td>
        <td><span class="badge-class">${escapeHtml(r.classroom)}</span></td>
        <td><strong>${r.score}</strong> / ${r.total}</td>
        <td>${r.percent}%</td>
        <td style="color:var(--text-muted)">${escapeHtml(r.created_at)}</td>
        <td>
          <button type="button" class="btn btn-ghost" data-del="${r.id}" style="padding:4px 8px;font-size:12px">O‘chirish</button>
        </td>
      </tr>
    `
    )
    .join("");

  tbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-del");
      if (!confirm("Ushbu natijani o‘chirishni tasdiqlaysizmi?")) return;
      const delRes = await fetch(`/api/admin/results/${id}`, { method: "DELETE" });
      if (delRes.ok) loadResults();
    });
  });
}

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errBox = $("loginError");
  errBox.classList.add("hidden");

  const username = $("username").value.trim();
  const password = $("password").value;

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      showDashboard(true);
      await loadResults();
    } else {
      errBox.textContent = data.error || "Login yoki parol noto‘g‘ri";
      errBox.classList.remove("hidden");
    }
  } catch {
    errBox.textContent = "Server bilan aloqa xatosi";
    errBox.classList.remove("hidden");
  }
});

$("logoutBtn").addEventListener("click", async () => {
  await fetch("/api/admin/logout", { method: "POST" });
  showDashboard(false);
});

$("refreshBtn").addEventListener("click", loadResults);
$("classFilter").addEventListener("change", loadResults);

let searchTimer = null;
$("searchInput").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadResults, 250);
});

$("exportBtn").addEventListener("click", () => {
  const classroom = $("classFilter").value;
  const q = $("searchInput").value.trim();
  const params = new URLSearchParams();
  if (classroom) params.set("classroom", classroom);
  if (q) params.set("q", q);
  window.location.href = `/api/admin/export?${params.toString()}`;
});

checkAuth();

