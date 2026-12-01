const $ = (id) => document.getElementById(id);
const ALL_CLASSES = [
  "7-A", "7-B",
  "8-A", "8-B",
  "9-A", "9-B",
  "10-A", "10-B",
  "11-A", "11-B"
];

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

function tierBadge(score) {
  if (score === 15) return { label: "Oltin immunitet", cls: "t4" };
  if (score >= 10) return { label: "Mustahkam qalqon", cls: "t3" };
  if (score >= 5) return { label: "Faol himoya", cls: "t2" };
  return { label: "Boshlang‘ich nur", cls: "t1" };
}

function renderClassSummary(rows) {
  const grid = $("classSummaryGrid");
  const stats = {};
  ALL_CLASSES.forEach((c) => (stats[c] = { count: 0, sumPct: 0 }));
  rows.forEach((r) => {
    if (stats[r.classroom]) {
      stats[r.classroom].count++;
      stats[r.classroom].sumPct += r.percent;
    }
  });

  let topClass = "—";
  let topCount = 0;
  ALL_CLASSES.forEach((c) => {
    if (stats[c].count > topCount) {
      topCount = stats[c].count;
      topClass = `${c} (${topCount})`;
    }
  });
  $("kpiTopClass").textContent = topClass;

  grid.innerHTML = ALL_CLASSES.map((c) => {
    const st = stats[c];
    const avgPct = st.count ? Math.round(st.sumPct / st.count) : 0;
    return `
      <div class="class-stat-card">
        <div class="class-stat-head">
          <strong>${c}</strong>
          <span>${st.count} ta</span>
        </div>
        <div class="class-stat-bar">
          <div class="class-stat-fill" style="width:${avgPct}%"></div>
        </div>
        <div class="class-stat-meta">O‘rtacha: ${avgPct}%</div>
      </div>
    `;
  }).join("");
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
  const sortMode = $("sortSelect").value;
  const params = new URLSearchParams();
  if (classroom) params.set("classroom", classroom);
  if (q) params.set("q", q);

  const alertBox = $("dbAlert");
  alertBox.classList.add("hidden");

  const res = await fetch(`/api/admin/results?${params.toString()}`);
  if (res.status === 401) {
    showDashboard(false);
    return;
  }
  const data = await res.json();
  if (!res.ok) {
    alertBox.textContent = data.error || "Ma’lumotlar bazasiga ulanib bo‘lmadi.";
    alertBox.classList.remove("hidden");
    $("resultsBody").innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--text-dim)">Ma’lumot yuklanmadi</td></tr>`;
    renderClassSummary([]);
    return;
  }

  let rows = (data.results || []).slice();
  renderClassSummary(rows);

  if (sortMode === "score") {
    rows.sort((a, b) => b.score - a.score || b.id - a.id);
  } else if (sortMode === "class") {
    rows.sort((a, b) => a.classroom.localeCompare(b.classroom) || b.score - a.score);
  }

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
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--text-dim)">Hozircha natijalar topilmadi</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((r, idx) => {
      const tb = tierBadge(r.score);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(r.first_name)}</td>
          <td>${escapeHtml(r.last_name)}</td>
          <td><span class="badge-class">${escapeHtml(r.classroom)}</span></td>
          <td><strong>${r.score}</strong> / ${r.total}</td>
          <td>${r.percent}%</td>
          <td><span class="tier-pill ${tb.cls}">${tb.label}</span></td>
          <td style="color:var(--text-muted)">${escapeHtml(r.created_at)}</td>
          <td>
            <button type="button" class="btn btn-ghost" data-del="${r.id}" style="padding:4px 8px;font-size:12px">O‘chirish</button>
          </td>
        </tr>
      `;
    })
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
$("sortSelect").addEventListener("change", loadResults);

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
