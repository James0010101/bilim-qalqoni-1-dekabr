const $ = (id) => document.getElementById(id);
const ALL_CLASSES = [
  "7-A", "7-B",
  "8-A", "8-B",
  "9-A", "9-B",
  "10-A", "10-B",
  "11-A", "11-B",
  "Ustoz"
];

const TIER_DEFS = [
  { key: "t4", label: "Oltin (15/15)", colorClass: "t4" },
  { key: "t3", label: "Mustahkam (10–14)", colorClass: "t3" },
  { key: "t2", label: "Faol (5–9)", colorClass: "t2" },
  { key: "t1", label: "Boshlang‘ich (0–4)", colorClass: "t1" }
];

const adminState = {
  allRows: [],
  filteredRows: [],
  tierFilter: "",
  selectedIds: new Set(),
  autoRefreshTimer: null,
  lastSnapshot: ""
};

function showDashboard(show) {
  $("loginCard").classList.toggle("hidden", show);
  $("dashboard").classList.toggle("hidden", !show);
  $("logoutBtn").classList.toggle("hidden", !show);
  const badge = $("liveBadge");
  if (badge) badge.classList.toggle("hidden", !show);
  if (show) {
    syncAutoRefresh();
  } else {
    stopAutoRefresh();
  }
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
  if (score >= 1) return { label: "Boshlang‘ich nur", cls: "t1" };
  return { label: "Boshlang‘ich", cls: "t1" };
}

function hasActiveFilters() {
  return Boolean(
    $("classFilter").value ||
    $("searchInput").value.trim() ||
    adminState.tierFilter
  );
}

function updateFilterUI() {
  const clearBtn = $("clearFiltersBtn");
  if (clearBtn) {
    clearBtn.classList.toggle("hidden", !hasActiveFilters());
  }
}

function clearAllFilters() {
  $("searchInput").value = "";
  $("classFilter").value = "";
  adminState.tierFilter = "";
  renderClassSummary(adminState.allRows);
  applyViewAndRender();
}

function updateBulkUI() {
  const bar = $("bulkBar");
  const countEl = $("selectedCount");
  const selectAll = $("selectAllChk");
  const visibleIds = adminState.filteredRows.map((r) => r.id);
  const selectedVisible = visibleIds.filter((id) => adminState.selectedIds.has(id));

  if (bar && countEl) {
    bar.classList.toggle("hidden", adminState.selectedIds.size === 0);
    countEl.textContent = `${adminState.selectedIds.size} ta natija tanlandi`;
  }
  if (selectAll) {
    selectAll.checked = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
    selectAll.indeterminate = selectedVisible.length > 0 && selectedVisible.length < visibleIds.length;
  }
}

function renderClassSummary(rows) {
  const grid = $("classSummaryGrid");
  const activeClass = $("classFilter").value;
  const stats = {};
  ALL_CLASSES.forEach((c) => (stats[c] = { count: 0, sumPct: 0, sumScore: 0, perfect: 0, best: 0 }));
  rows.forEach((r) => {
    const st = stats[r.classroom];
    if (st) {
      st.count++;
      st.sumPct += r.percent;
      st.sumScore += r.score;
      if (r.score === r.total) st.perfect++;
      if (r.score > st.best) st.best = r.score;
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
    const isActive = activeClass === c ? " active" : "";
    return `
      <button type="button" class="class-stat-card${isActive}" data-class-card="${c}" title="${c} bo‘yicha filtrlash">
        <div class="class-stat-head">
          <strong>${c}</strong>
          <span>${st.count} ta</span>
        </div>
        <div class="class-stat-bar">
          <div class="class-stat-fill" style="width:${avgPct}%"></div>
        </div>
        <div class="class-stat-meta">O‘rtacha: ${avgPct}%</div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll("[data-class-card]").forEach((card) => {
    card.addEventListener("click", () => {
      const cls = card.getAttribute("data-class-card");
      $("classFilter").value = $("classFilter").value === cls ? "" : cls;
      renderClassSummary(adminState.allRows);
      applyViewAndRender();
    });
  });

  renderGlobalStats(rows, stats);
}

function renderGlobalStats(rows, statsMap) {
  const tbody = $("globalRankBody");
  const meta = $("globalStatsMeta");
  if (!tbody) return;

  const totalAll = rows.length;
  const avgAll = totalAll ? (rows.reduce((s, r) => s + r.score, 0) / totalAll).toFixed(1) : "0";
  const pctAll = totalAll ? Math.round(rows.reduce((s, r) => s + r.percent, 0) / totalAll) : 0;
  if (meta) {
    meta.textContent = `Jami: ${totalAll} ta ishtirokchi · Umumiy o‘rtacha: ${avgAll} / 15 (${pctAll}%)`;
  }

  const ranked = ALL_CLASSES.map((c) => {
    const st = statsMap[c];
    const avgScore = st.count ? (st.sumScore / st.count).toFixed(1) : "0.0";
    const avgPct = st.count ? Math.round(st.sumPct / st.count) : 0;
    return { cls: c, ...st, avgScore, avgPct };
  }).sort((a, b) => b.avgPct - a.avgPct || b.count - a.count);

  tbody.innerHTML = ranked
    .map(
      (item, idx) => `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td><span class="badge-class">${escapeHtml(item.cls)}</span></td>
        <td>${item.count} ta</td>
        <td><strong>${item.avgScore}</strong> / 15</td>
        <td>${item.avgPct}%</td>
        <td>${item.perfect} ta</td>
        <td>${item.count ? `${item.best} / 15` : "—"}</td>
      </tr>
    `
    )
    .join("");
}

function renderTierDistribution(rows) {
  const track = $("tierDistTrack");
  const pills = $("tierDistPills");
  if (!track || !pills) return;

  const counts = { t4: 0, t3: 0, t2: 0, t1: 0 };
  rows.forEach((r) => {
    counts[tierBadge(r.score).cls]++;
  });
  const total = rows.length;

  track.innerHTML = total === 0
    ? `<span class="tier-seg empty" style="width:100%"></span>`
    : TIER_DEFS.map((t) => {
        const pct = (counts[t.key] / total) * 100;
        return pct > 0
          ? `<span class="tier-seg ${t.colorClass}" style="width:${pct.toFixed(2)}%"></span>`
          : "";
      }).join("");

  const allActive = adminState.tierFilter === "" ? " active" : "";
  const buttonsHtml = [
    `<button type="button" class="tier-filter-btn${allActive}" data-tier="">
      <span>Barchasi</span>
      <b>${total}</b>
    </button>`,
    ...TIER_DEFS.map((t) => {
      const count = counts[t.key];
      const pct = total ? Math.round((count / total) * 100) : 0;
      const active = adminState.tierFilter === t.key ? " active" : "";
      return `
        <button type="button" class="tier-filter-btn ${t.colorClass}${active}" data-tier="${t.key}">
          <i class="tier-filter-dot"></i>
          <span>${t.label}</span>
          <b>${count}</b>
          <small>${pct}%</small>
        </button>
      `;
    })
  ].join("");

  pills.innerHTML = buttonsHtml;
  pills.querySelectorAll("[data-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-tier") || "";
      adminState.tierFilter = adminState.tierFilter === next && next !== "" ? "" : next;
      applyViewAndRender();
    });
  });
}

function applyViewAndRender() {
  const sortMode = $("sortSelect").value;
  const classroom = $("classFilter").value;
  const q = $("searchInput").value.trim().toLowerCase();
  const allRows = adminState.allRows;

  // Global KPIs always reflect real totals across all classes unless filtered in table?
  // Wait: let's filter rows for the table + tier bar, while class cards show ALL classes!
  let baseRows = allRows.slice();
  if (classroom) {
    baseRows = baseRows.filter((r) => r.classroom === classroom);
  }
  if (q) {
    baseRows = baseRows.filter(
      (r) =>
        r.first_name.toLowerCase().includes(q) ||
        r.last_name.toLowerCase().includes(q)
    );
  }

  renderTierDistribution(baseRows);
  updateFilterUI();

  let rows = adminState.tierFilter
    ? baseRows.filter((r) => tierBadge(r.score).cls === adminState.tierFilter)
    : baseRows.slice();

  if (sortMode === "score") {
    rows.sort((a, b) => b.score - a.score || b.id - a.id);
  } else if (sortMode === "class") {
    rows.sort((a, b) => a.classroom.localeCompare(b.classroom) || b.score - a.score);
  }

  adminState.filteredRows = rows;

  const countEl = $("resultsCount");
  if (countEl) {
    countEl.textContent = allRows.length !== rows.length
      ? `Ko‘rsatilmoqda: ${rows.length} ta (jami ${allRows.length} tadan)`
      : `Ko‘rsatilmoqda: ${rows.length} ta natija`;
  }

  $("kpiTotal").textContent = allRows.length;
  if (allRows.length > 0) {
    const avg = (allRows.reduce((s, r) => s + r.score, 0) / allRows.length).toFixed(1);
    const perfect = allRows.filter((r) => r.score === r.total).length;
    $("kpiAvg").textContent = `${avg} / 15`;
    $("kpiPerfect").textContent = perfect;
  } else {
    $("kpiAvg").textContent = "0 / 15";
    $("kpiPerfect").textContent = "0";
  }

  const tbody = $("resultsBody");
  if (rows.length === 0) {
    const filtered = hasActiveFilters();
    tbody.innerHTML = `
      <tr>
        <td colspan="10" class="table-state-cell">
          <div class="empty-state">
            <strong>${filtered ? "Tanlangan filtrlar bo‘yicha natija topilmadi" : "Hozircha natijalar mavjud emas"}</strong>
            <span>${filtered ? "Qidiruv so‘zini yoki sinf/daraja filtrlarini o‘zgartirib ko‘ring." : "O‘quvchilar viktorinani yakunlagach, natijalar shu yerda paydo bo‘ladi."}</span>
            ${filtered ? '<button type="button" class="btn btn-ghost" id="emptyClearBtn">Filtrlarni tozalash</button>' : ""}
          </div>
        </td>
      </tr>
    `;
    const emptyClear = $("emptyClearBtn");
    if (emptyClear) emptyClear.addEventListener("click", clearAllFilters);
    updateBulkUI();
    return;
  }

  tbody.innerHTML = rows
    .map((r, idx) => {
      const tb = tierBadge(r.score);
      const checked = adminState.selectedIds.has(r.id) ? " checked" : "";
      return `
        <tr>
          <td class="chk-cell no-print"><input type="checkbox" data-chk="${r.id}"${checked} aria-label="Tanlash"></td>
          <td>${idx + 1}</td>
          <td>${escapeHtml(r.first_name)}</td>
          <td>${escapeHtml(r.last_name)}</td>
          <td><span class="badge-class">${escapeHtml(r.classroom)}</span></td>
          <td><strong>${r.score}</strong> / ${r.total}</td>
          <td>${r.percent}%</td>
          <td><span class="tier-pill ${tb.cls}">${tb.label}</span></td>
          <td style="color:var(--text-muted)">${escapeHtml(r.created_at)}</td>
          <td class="no-print">
            <button type="button" class="btn btn-ghost" data-del="${r.id}" style="padding:4px 8px;font-size:12px">O‘chirish</button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-chk]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const id = Number(chk.getAttribute("data-chk"));
      if (chk.checked) adminState.selectedIds.add(id);
      else adminState.selectedIds.delete(id);
      updateBulkUI();
    });
  });

  tbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = Number(btn.getAttribute("data-del"));
      if (!confirm("Ushbu natijani o‘chirishni tasdiqlaysizmi?")) return;
      const delRes = await fetch(`/api/admin/results/${id}`, { method: "DELETE" });
      if (delRes.ok) {
        adminState.selectedIds.delete(id);
        loadResults({ silent: false });
      }
    });
  });
  updateBulkUI();
}

async function checkAuth() {
  try {
    const res = await fetch("/api/admin/me");
    if (res.ok) {
      showDashboard(true);
      await loadResults({ silent: false });
    } else {
      showDashboard(false);
    }
  } catch {
    showDashboard(false);
  }
}

async function loadResults({ silent = false } = {}) {
  const alertBox = $("dbAlert");
  if (!silent) {
    alertBox.classList.add("hidden");
  }
  updateFilterUI();

  const refreshBtn = $("refreshBtn");
  if (!silent && refreshBtn) {
    refreshBtn.disabled = true;
    refreshBtn.textContent = "Yuklanmoqda...";
    if (!adminState.allRows.length) {
      $("resultsBody").innerHTML = `<tr><td colspan="10" class="table-state-cell">Natijalar yuklanmoqda...</td></tr>`;
    }
  }

  try {
    const res = await fetch("/api/admin/results");
    if (res.status === 401) {
      showDashboard(false);
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      alertBox.textContent = data.error || "Ma’lumotlar bazasiga ulanib bo‘lmadi.";
      alertBox.classList.remove("hidden");
      if (!silent) {
        $("resultsBody").innerHTML = `<tr><td colspan="10" class="table-state-cell">Ma’lumot yuklanmadi</td></tr>`;
        adminState.allRows = [];
        renderClassSummary([]);
        renderTierDistribution([]);
      }
      return;
    }

    alertBox.classList.add("hidden");
    const nextRows = (data.results || []).slice();
    const snap = JSON.stringify(nextRows);

    const liveText = $("liveText");
    if (liveText) {
      const t = new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      liveText.textContent = `JONLI · ${t}`;
    }

    if (snap !== adminState.lastSnapshot || !silent) {
      adminState.lastSnapshot = snap;
      adminState.allRows = nextRows;
      renderClassSummary(adminState.allRows);
      applyViewAndRender();
    }
  } catch {
    if (!silent) {
      alertBox.textContent = "Server bilan aloqa o‘rnatib bo‘lmadi.";
      alertBox.classList.remove("hidden");
      $("resultsBody").innerHTML = `<tr><td colspan="10" class="table-state-cell">Server bilan aloqa xatosi</td></tr>`;
    }
  } finally {
    if (!silent && refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.textContent = "Yangilash";
    }
  }
}

function stopAutoRefresh() {
  if (adminState.autoRefreshTimer) {
    clearInterval(adminState.autoRefreshTimer);
    adminState.autoRefreshTimer = null;
  }
}

function syncAutoRefresh() {
  stopAutoRefresh();
  const chk = $("autoRefreshChk");
  const badge = $("liveBadge");
  const enabled = chk ? chk.checked : false;
  if (badge) badge.classList.toggle("paused", !enabled);
  if (enabled) {
    adminState.autoRefreshTimer = setInterval(() => {
      if (!$("dashboard").classList.contains("hidden") && !document.hidden) {
        loadResults({ silent: true });
      }
    }, 3000);
  }
}

async function copySummaryReport() {
  const rows = adminState.filteredRows;
  const btn = $("copySummaryBtn");
  const total = rows.length;
  const avg = total
    ? (rows.reduce((s, r) => s + r.score, 0) / total).toFixed(1)
    : "0";
  const perfect = rows.filter((r) => r.score === r.total).length;
  const counts = { t4: 0, t3: 0, t2: 0, t1: 0 };
  rows.forEach((r) => counts[tierBadge(r.score).cls]++);

  const filters = [];
  if ($("classFilter").value) filters.push(`Sinf: ${$("classFilter").value}`);
  if ($("searchInput").value.trim()) filters.push(`Qidiruv: "${$("searchInput").value.trim()}"`);
  if (adminState.tierFilter) {
    const def = TIER_DEFS.find((d) => d.key === adminState.tierFilter);
    if (def) filters.push(`Daraja: ${def.label}`);
  }

  const lines = [
    "Bilim Qalqoni — Natijalar hisoboti (1-dekabr)",
    filters.length ? `Faol filtrlar: ${filters.join(" | ")}` : "Filtrlar: Barcha natijalar",
    `Ko‘rsatilgan ishtirokchilar: ${total}`,
    `O‘rtacha natija: ${avg} / 15`,
    `Oltin (15/15) natijalar: ${perfect}`,
    `Eng faol sinf: ${$("kpiTopClass").textContent}`,
    `Taqsimot: Oltin ${counts.t4} · Mustahkam ${counts.t3} · Faol ${counts.t2} · Boshlang‘ich ${counts.t1}`
  ];
  const text = lines.join("\n");

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }

  if (btn) {
    const orig = btn.textContent;
    btn.textContent = "Nusxalandi ✓";
    setTimeout(() => {
      btn.textContent = orig;
    }, 1800);
  }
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
      await loadResults({ silent: false });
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

$("refreshBtn").addEventListener("click", () => loadResults({ silent: false }));
$("clearFiltersBtn").addEventListener("click", clearAllFilters);
$("classFilter").addEventListener("change", () => {
  renderClassSummary(adminState.allRows);
  applyViewAndRender();
});
$("sortSelect").addEventListener("change", applyViewAndRender);
$("copySummaryBtn").addEventListener("click", copySummaryReport);
$("printReportBtn").addEventListener("click", () => window.print());

const allStatsBtn = $("allStatsBtn");
const globalStatsCard = $("globalStatsCard");
if (allStatsBtn && globalStatsCard) {
  allStatsBtn.addEventListener("click", () => {
    const willOpen = globalStatsCard.classList.contains("hidden");
    globalStatsCard.classList.toggle("hidden", !willOpen);
    if (willOpen) {
      globalStatsCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

const showAllBtn = $("showAllInTableBtn");
if (showAllBtn) {
  showAllBtn.addEventListener("click", clearAllFilters);
}

const closeStatsBtn = $("closeGlobalStatsBtn");
if (closeStatsBtn && globalStatsCard) {
  closeStatsBtn.addEventListener("click", () => globalStatsCard.classList.add("hidden"));
}

const selectAllEl = $("selectAllChk");
if (selectAllEl) {
  selectAllEl.addEventListener("change", () => {
    adminState.filteredRows.forEach((r) => {
      if (selectAllEl.checked) adminState.selectedIds.add(r.id);
      else adminState.selectedIds.delete(r.id);
    });
    applyViewAndRender();
  });
}

const bulkDeleteEl = $("bulkDeleteBtn");
if (bulkDeleteEl) {
  bulkDeleteEl.addEventListener("click", async () => {
    const ids = [...adminState.selectedIds];
    if (!ids.length) return;
    if (!confirm(`${ids.length} ta tanlangan natijani o‘chirishni tasdiqlaysizmi?`)) return;
    bulkDeleteEl.disabled = true;
    await Promise.all(ids.map((id) => fetch(`/api/admin/results/${id}`, { method: "DELETE" })));
    adminState.selectedIds.clear();
    bulkDeleteEl.disabled = false;
    loadResults({ silent: false });
  });
}

const autoRefreshEl = $("autoRefreshChk");
if (autoRefreshEl) {
  autoRefreshEl.addEventListener("change", syncAutoRefresh);
}

let searchTimer = null;
$("searchInput").addEventListener("input", () => {
  updateFilterUI();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(applyViewAndRender, 150);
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
