"use strict";
/* ==========================================================================
   CIVORA — Logical, Unobstructed Portal Home (#dashboard) for All 5 Roles
   - Zero duplicate header bells/avatars
   - Filter controls sit DIRECTLY above their live output (never blocked by
     a giant banner between filter & results!)
   - Distinct, role-appropriate workspace for Guest, Warga, Komunitas,
     Petugas, and Admin
   ========================================================================== */

  const dashUi = {
    category: "all",
    segment: "all", // "all" | "aktif" | "tuntas"
    adminFilter: "all", // "all" | "eskalasi" | "banding" | "digabung"
    district: "all",
    kelurahan: "all",
    q: ""
  };

  function getDashCoverImg(r) {
    if (r.afterPhoto) return r.afterPhoto;
    if (r.beforePhoto) return r.beforePhoto;
    const byId = {
      "CVR-001": "assets/img/impact-after.jpg",
      "CVR-002": "assets/img/report-pju.jpg",
      "CVR-003": "assets/img/prop-mobility.jpg",
      "CVR-004": "assets/img/impact-before.jpg",
      "CVR-005": "assets/img/prop-community.jpg",
      "CVR-006": "assets/img/prop-green.jpg",
      "CVR-007": "assets/img/prop-mobility.jpg",
      "CVR-008": "assets/img/svc-admin.jpg",
    };
    if (byId[r.id]) return byId[r.id];
    const byCat = {
      jalan: "assets/img/prop-mobility.jpg",
      drainase: "assets/img/impact-before.jpg",
      lampu: "assets/img/report-pju.jpg",
      pju: "assets/img/report-pju.jpg",
      lingkungan: "assets/img/prop-green.jpg",
      fasum: "assets/img/prop-community.jpg",
      fasilitas: "assets/img/prop-community.jpg",
    };
    return byCat[r.category] || "assets/img/prop-community.jpg";
  }

  function renderAiryTopHeader(greetingSub, displayName, searchPlaceholder, quickBtnHref, quickBtnLabel) {
    return `
      <div class="airy-top">
        <div class="airy-greet-only">
          <small>${esc(greetingSub)}</small>
          <h1>${esc(displayName)}</h1>
        </div>

        <div class="airy-search-row">
          <div class="airy-search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="search" id="dash-live-search" class="airy-search-input" value="${esc(dashUi.q)}" placeholder="${esc(searchPlaceholder)}" aria-label="${esc(searchPlaceholder)}" />
          </div>
          <a href="${esc(quickBtnHref)}" class="airy-filter-sq" aria-label="${esc(quickBtnLabel)}" title="${esc(quickBtnLabel)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
          </a>
        </div>
      </div>
    `;
  }

  function renderCategoryCircles() {
    const items = [
      { id: "all", label: "Semua", icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>` },
      { id: "jalan", label: "Jalan", icon: getCategoryIcon("jalan", 18) },
      { id: "drainase", label: "Drainase", icon: getCategoryIcon("drainase", 18) },
      { id: "lampu", label: "Lampu", icon: getCategoryIcon("lampu", 18) },
      { id: "lingkungan", label: "Sampah", icon: getCategoryIcon("lingkungan", 18) },
      { id: "fasilitas", label: "Fasum", icon: getCategoryIcon("fasilitas", 18) }
    ];
    return `
      <div class="airy-cat-row" role="tablist" aria-label="Filter kategori laporan">
        ${items
          .map(
            (it) => `
          <button type="button" class="airy-cat-item ${dashUi.category === it.id ? "is-active" : ""}" data-dash-cat="${it.id}" role="tab" aria-selected="${dashUi.category === it.id}">
            <span class="airy-cat-circle" aria-hidden="true">${it.icon}</span>
            <span class="airy-cat-lbl">${esc(it.label)}</span>
          </button>`
          )
          .join("")}
      </div>
    `;
  }

  function renderDashWilayahBar() {
    const kels = getKelurahanList(dashUi.district);
    return `
      <div class="dash-wilayah-bar" role="region" aria-label="Filter wilayah kecamatan dan kelurahan">
        <div class="dash-wilayah-field">
          <label for="dash-district-sel" class="sr-only">Filter Kecamatan</label>
          <select class="select" id="dash-district-sel" aria-label="Pilih kecamatan Kota Semarang">
            <option value="all" ${dashUi.district === "all" ? "selected" : ""}>Semua 16 Kecamatan</option>
            ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${dashUi.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
          </select>
        </div>
        <div class="dash-wilayah-field">
          <label for="dash-kelurahan-sel" class="sr-only">Filter Kelurahan</label>
          <select class="select" id="dash-kelurahan-sel" aria-label="Pilih kelurahan" ${kels.length === 0 ? "disabled" : ""}>
            <option value="all">${kels.length === 0 ? "Pilih Kecamatan dulu" : `Semua Kelurahan (${kels.length})`}</option>
            ${kels.map((k) => `<option value="${esc(k)}" ${dashUi.kelurahan === k ? "selected" : ""}>Kel. ${esc(k)}</option>`).join("")}
          </select>
        </div>
      </div>
    `;
  }

  function getDashFilteredReports(sourceList) {
    const q = (dashUi.q || "").trim().toLowerCase();
    return sourceList.filter((r) => {
      if (dashUi.category !== "all" && r.category !== dashUi.category) return false;
      if (dashUi.district !== "all" && r.district !== dashUi.district) return false;
      if (dashUi.kelurahan !== "all" && (r.kelurahan || "") !== dashUi.kelurahan) return false;
      if (dashUi.segment === "tuntas" && r.status !== "tuntas") return false;
      if (dashUi.segment === "aktif" && ["tuntas", "ditolak", "digabung"].includes(r.status)) return false;
      if (q && !`${r.id} ${r.title} ${r.district} ${r.kelurahan || ""} ${r.address}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function bindDashCommon(main) {
    const searchEl = document.getElementById("dash-live-search");
    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        dashUi.q = e.target.value;
        const pos = searchEl.selectionStart || dashUi.q.length;
        renderDashboardView(main);
        const next = document.getElementById("dash-live-search");
        if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      });
    }
    const distSel = document.getElementById("dash-district-sel");
    if (distSel) {
      distSel.addEventListener("change", (e) => {
        dashUi.district = e.target.value;
        dashUi.kelurahan = "all";
        renderDashboardView(main);
      });
    }
    const kelSel = document.getElementById("dash-kelurahan-sel");
    if (kelSel) {
      kelSel.addEventListener("change", (e) => {
        dashUi.kelurahan = e.target.value;
        renderDashboardView(main);
      });
    }
    main.querySelectorAll("[data-dash-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dashUi.category = btn.getAttribute("data-dash-cat");
        renderDashboardView(main);
      });
    });
    main.querySelectorAll("[data-dash-seg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dashUi.segment = btn.getAttribute("data-dash-seg");
        renderDashboardView(main);
      });
    });
    main.querySelectorAll("[data-adm-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dashUi.adminFilter = btn.getAttribute("data-adm-filter");
        renderDashboardView(main);
      });
    });
    main.querySelectorAll("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", () => {
        ui.akunTab = el.getAttribute("data-jump-tab");
      });
    });
    const rst = document.getElementById("dash-reset-btn");
    if (rst) {
      rst.addEventListener("click", () => {
        dashUi.category = "all";
        dashUi.segment = "all";
        dashUi.adminFilter = "all";
        dashUi.district = "all";
        dashUi.kelurahan = "all";
        dashUi.q = "";
        renderDashboardView(main);
      });
    }
  }

  function renderAiryPhotoFeed(reports, heading, seeAllHref, seeAllLabel) {
    const activeCatLabel = dashUi.category === "all" ? "" : ` · ${getCategoryLabel(dashUi.category)}`;
    return `
      <div class="airy-seg-bar">
        <div class="airy-seg-group" role="tablist" aria-label="Filter status">
          <button type="button" class="airy-seg-btn ${dashUi.segment === "all" ? "is-active" : ""}" data-dash-seg="all" role="tab" aria-selected="${dashUi.segment === "all"}">Semua</button>
          <button type="button" class="airy-seg-btn ${dashUi.segment === "aktif" ? "is-active" : ""}" data-dash-seg="aktif" role="tab" aria-selected="${dashUi.segment === "aktif"}">Aktif</button>
          <button type="button" class="airy-seg-btn ${dashUi.segment === "tuntas" ? "is-active" : ""}" data-dash-seg="tuntas" role="tab" aria-selected="${dashUi.segment === "tuntas"}">Tuntas</button>
        </div>
        <span class="tag-subtle tabular">${reports.length} hasil${esc(activeCatLabel)}</span>
      </div>

      <div class="airy-sec-head">
        <h2>${esc(heading)}</h2>
        <a href="${esc(seeAllHref)}" class="airy-see-all">${esc(seeAllLabel)}</a>
      </div>

      ${
        reports.length === 0
          ? `<div class="empty-state"><h3>Belum ada laporan yang cocok</h3><p>Ubah kategori atau kata kunci pencarian untuk melihat laporan lainnya.</p><button type="button" class="btn btn-outline btn-sm" id="dash-reset-btn">Tampilkan Semua</button></div>`
          : `<div class="airy-card-grid">
              ${sortReportsByPriority(reports)
                .slice(0, 6)
                .map(
                  (r) => `
                <a href="#laporan/${esc(r.id)}" class="airy-photo-card">
                  <div class="airy-photo-wrap">
                    <img src="${esc(getDashCoverImg(r))}" alt="${esc(r.title)}" width="480" height="270" loading="lazy" />
                    <span class="airy-photo-tag">${esc(r.id)} &middot; ${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                    <span class="airy-photo-crit airy-photo-urg is-${esc(r.urgency || "normal")}">${r.urgency === "kritis" ? `${URG_WARN_SVG}<span>Kritis</span>` : r.urgency === "tinggi" ? "Tinggi" : "Normal"}</span>
                  </div>
                  <div class="airy-photo-body">
                    <h3>${esc(r.title)}</h3>
                    <div class="airy-photo-meta">
                      <span>${esc(r.district)}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span>${esc(getCategoryLabel(r.category))}</span>
                      <span aria-hidden="true">&middot;</span>
                      ${renderRelativeTime(r.updatedAt)}
                    </div>
                  </div>
                </a>`
                )
                .join("")}
            </div>`
      }
    `;
  }

  function renderDashboardView(main) {
    const u = getUser();
    if (u.role === "komunitas") { renderKomunitasDashboard(main, u); return; }
    if (u.role === "petugas") { renderPetugasDashboard(main, u); return; }
    if (u.role === "admin") { renderAdminDashboard(main, u); return; }
    if (u.role === "warga") { renderWargaDashboard(main, u); return; }
    renderGuestDashboard(main, u);
  }

  /* ---------- 1. GUEST DASHBOARD ---------- */
  function renderGuestDashboard(main) {
    const filtered = getDashFilteredReports(state.reports);
    const tuntasCount = state.reports.filter((r) => r.status === "tuntas").length;

    main.innerHTML = `
      <div class="container airy-container">
        ${renderAiryTopHeader("Mode Baca Publik · Kota Semarang", "Pantauan Laporan Warga", "Cari jalan, kelurahan, atau kode CVR...", "#peta", "Buka Peta & Heatmap")}
        ${renderCategoryCircles()}
        ${renderDashWilayahBar()}
        ${renderAiryPhotoFeed(filtered, "Laporan Terbaru Kota", "#laporan", `Lihat Semua (${state.reports.length})`)}

        <section class="airy-inline-cta" aria-label="Masuk untuk melapor">
          <div>
            <strong>Ingin mengirim laporan atau mengurus layanan harian?</strong>
            <span>${state.reports.length} laporan tercatat · ${tuntasCount} tuntas berbukti foto.</span>
          </div>
          <a href="#masuk" class="btn btn-primary btn-sm">Masuk dengan OTP</a>
        </section>
      </div>
    `;
    bindDashCommon(main);
  }

  /* ---------- 2. WARGA DASHBOARD (Filter -> Instant Results directly below!) ---------- */
  function renderWargaDashboard(main, u) {
    const dispName = state.accountPrefs?.displayName || u.name;
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const filtered = getDashFilteredReports(state.reports);
    const canReport = canRoleByRbac("warga", "create_report");

    main.innerHTML = `
      <div class="container airy-container">
        ${renderDraftRecoveryStrip()}
        ${renderAiryTopHeader("Halo, selamat datang", dispName, "Cari laporan, jalan, atau kelurahan...", "#peta", "Buka Peta & Heatmap")}
        ${renderCategoryCircles()}
        ${renderDashWilayahBar()}
        ${renderAiryPhotoFeed(filtered, "Laporan Sekitar Semarang", "#laporan", `Lihat Semua (${state.reports.length})`)}

        <section class="airy-inline-cta" aria-label="Pintasan aktivitas warga">
          <div>
            <strong>${myReports.length} laporan sedang Anda pantau</strong>
            <span>Kelola tiket layanan harian atau kirim laporan baru di wilayah Anda.</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="#tugas" class="btn btn-outline btn-sm" data-jump-tab="laporan">Laporan Saya</a>
            ${canReport ? `<a href="#lapor" class="btn btn-action btn-sm">+ Buat Laporan</a>` : ""}
          </div>
        </section>
      </div>
    `;
    bindDashCommon(main);
  }

  /* ---------- 3. KOMUNITAS DASHBOARD (Direct Verification Queue First!) ---------- */
  function renderKomunitasDashboard(main, u) {
    const needVerify = state.reports.filter((r) => r.status === "diterima");
    const assigned = state.reports.filter((r) => r.assignedTo === "Komunitas Lapangan" && (r.status === "diverifikasi" || r.status === "ditindaklanjuti"));
    const q = (dashUi.q || "").trim().toLowerCase();
    const matchWilayah = (r) => {
      if (dashUi.district !== "all" && r.district !== dashUi.district) return false;
      if (dashUi.kelurahan !== "all" && (r.kelurahan || "") !== dashUi.kelurahan) return false;
      if (q && !`${r.id} ${r.title} ${r.address} ${r.district} ${r.kelurahan || ""}`.toLowerCase().includes(q)) return false;
      return true;
    };
    const listVerify = needVerify.filter(matchWilayah);
    const listAssigned = assigned.filter(matchWilayah);

    main.innerHTML = `
      <div class="container airy-container">
        ${renderAiryTopHeader("Komunitas Lapangan", u.name, "Cari laporan wilayah atau alamat...", "#peta", "Buka Peta Wilayah")}

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan komunitas">
          <a href="#tugas" class="ops-stat" data-jump-tab="verifikasi"><span>Perlu Verifikasi</span><strong class="tabular is-teal">${needVerify.length}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="tugas"><span>Tugas Komunitas</span><strong class="tabular">${assigned.length}</strong></a>
          <a href="#komunitas" class="ops-stat"><span>Komunitas Aktif</span><strong class="tabular">${(state.communities || []).length}</strong></a>
          <a href="#laporan" class="ops-stat"><span>Semua Laporan</span><strong class="tabular">${state.reports.length}</strong></a>
        </div>

        ${renderDashWilayahBar()}

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Antrean Verifikasi Awal (${listVerify.length})</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="verifikasi">Buka ruang tugas</a>
          </div>
          <div class="ops-rows">
            ${listVerify.length === 0
              ? `<div class="ops-empty">Tidak ada laporan baru menunggu verifikasi pada filter ini.</div>`
              : listVerify.map((r) => `
                <a href="#laporan/${esc(r.id)}" class="ops-row">
                  <div class="ops-row-main">
                    <div class="ops-meta-line"><span class="ops-code">${esc(r.id)}</span><span>${esc(getCategoryLabel(r.category))}</span></div>
                    <div class="ops-row-title">${esc(r.title)}</div>
                    <div class="ops-row-sub">${esc(r.address)}</div>
                  </div>
                  <span class="ops-text-action">Periksa</span>
                </a>
              `).join("")}
          </div>
        </section>

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Tugas Lapangan Komunitas (${listAssigned.length})</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="tugas">Lihat semua</a>
          </div>
          <div class="ops-rows">
            ${listAssigned.length === 0
              ? `<div class="ops-empty">Belum ada tugas lapangan yang cocok pada filter ini.</div>`
              : listAssigned.map((r) => `
                <a href="#laporan/${esc(r.id)}" class="ops-row">
                  <div class="ops-row-main">
                    <div class="ops-meta-line"><span class="ops-code">${esc(r.id)}</span><span>${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span></div>
                    <div class="ops-row-title">${esc(r.title)}</div>
                    <div class="ops-row-sub">${r.verifierId === u.id ? "Diverifikasi akun ini (terkunci tutup SoD)" : "Siap ditindaklanjuti & unggah bukti"}</div>
                  </div>
                  <span class="ops-text-action">Buka</span>
                </a>
              `).join("")}
          </div>
        </section>
      </div>
    `;
    bindDashCommon(main);
  }

  /* ---------- 4. PETUGAS DINAS DASHBOARD (Direct Dispatch Queue First!) ---------- */
  function renderPetugasDashboard(main, u) {
    const counts = getRoleQueueCounts();
    const q = (dashUi.q || "").trim().toLowerCase();
    const queue = sortReportsByPriority(state.reports.filter((r) => {
      if (r.assignedTo !== u.agency || (r.status !== "diverifikasi" && r.status !== "ditindaklanjuti")) return false;
      if (dashUi.district !== "all" && r.district !== dashUi.district) return false;
      if (dashUi.kelurahan !== "all" && (r.kelurahan || "") !== dashUi.kelurahan) return false;
      if (q && !`${r.id} ${r.title} ${r.address} ${r.district} ${r.kelurahan || ""}`.toLowerCase().includes(q)) return false;
      return true;
    }));

    main.innerHTML = `
      <div class="container airy-container">
        ${renderAiryTopHeader("Meja Operasional Dinas", u.agency, "Cari kode CVR, jalan, atau tiket dinas...", "#peta", "Buka Peta Titik Dinas")}

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan dinas">
          <a href="#tugas" class="ops-stat" data-jump-tab="laporan"><span>Tiket Dinas</span><strong class="tabular">${counts.petQueue}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="layanan"><span>Layanan Masuk</span><strong class="tabular">${counts.petSvc}</strong></a>
          <a href="#laporan" class="ops-stat"><span>Laporan Kota</span><strong class="tabular">${state.reports.length}</strong></a>
          <a href="#aksi" class="ops-stat"><span>Bukti Tuntas</span><strong class="tabular is-teal">${state.reports.filter((r) => r.status === "tuntas").length}</strong></a>
        </div>

        ${renderDashWilayahBar()}

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Antrean Tiket ${esc(u.agency)} (${queue.length})</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="laporan">Buka ruang kerja</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Laporan &amp; Alamat</th>
                  <th>Status</th>
                  <th>Alih</th>
                  <th><span class="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                ${queue.length === 0
                  ? `<tr><td colspan="5" class="ops-table-empty">Tidak ada tiket aktif yang cocok di antrean ${esc(u.agency)}.</td></tr>`
                  : queue.map((r) => `
                    <tr>
                      <td class="ops-cell-code tabular">${esc(r.id)}</td>
                      <td>
                        <a href="#laporan/${esc(r.id)}" class="ops-table-link">${esc(r.title)}</a>
                        <div class="ops-table-sub">${esc(r.address)}</div>
                      </td>
                      <td>
                        <span class="ops-status-text is-${esc(r.status)}">${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                        <div style="margin-top:4px;">${renderUrgencyBadge(r.urgency)}</div>
                      </td>
                      <td class="tabular ops-cell-muted">${r.transferCount || 0}/2</td>
                      <td class="ops-cell-act"><a href="#laporan/${esc(r.id)}" class="ops-text-action">Tangani</a></td>
                    </tr>
                  `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
    bindDashCommon(main);
  }

  /* ---------- 5. ADMIN DASHBOARD (Direct Triage Filter + Table Above the Fold!) ---------- */
  function renderAdminDashboard(main, u) {
    const counts = getRoleQueueCounts();
    const q = (dashUi.q || "").trim().toLowerCase();
    const escalations = state.reports.filter((r) => r.isOverdue || r.escalatedToAdmin);
    const merged = state.reports.filter((r) => r.status === "digabung");
    const appeals = state.reports.filter((r) => r.appealStatus === "pending");

    const seen = new Set();
    const allQueue = [];
    for (const r of [...escalations, ...appeals, ...merged]) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      const isEsc = Boolean(r.escalatedToAdmin || r.isOverdue);
      const isApp = r.appealStatus === "pending";
      const isMrg = r.status === "digabung";
      const reasons = [];
      if (isEsc) reasons.push("Eskalasi [BATAS WAKTU]");
      if (isApp) reasons.push("Banding 1x");
      if (isMrg) reasons.push(`Digabung ke ${r.mergedInto || "induk"}`);
      allQueue.push({ r, isEsc, isApp, isMrg, reasonText: reasons.join(" · ") });
    }

    const queue = allQueue.filter((item) => {
      if (dashUi.adminFilter === "eskalasi" && !item.isEsc) return false;
      if (dashUi.adminFilter === "banding" && !item.isApp) return false;
      if (dashUi.adminFilter === "digabung" && !item.isMrg) return false;
      if (dashUi.district !== "all" && item.r.district !== dashUi.district) return false;
      if (dashUi.kelurahan !== "all" && (item.r.kelurahan || "") !== dashUi.kelurahan) return false;
      if (q && !`${item.r.id} ${item.r.title} ${item.r.assignedTo} ${item.r.district} ${item.r.kelurahan || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });

    main.innerHTML = `
      <div class="container airy-container">
        ${renderAiryTopHeader("Pusat Kendali Administrator", u.name, "Cari kode CVR, eskalasi, atau dinas...", "#peta", "Buka Peta Kota")}

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan kendali admin">
          <a href="#tugas" class="ops-stat" data-jump-tab="eskalasi"><span>Eskalasi</span><strong class="tabular ${counts.admEsc ? "is-danger" : ""}">${counts.admEsc}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="banding"><span>Banding 1x</span><strong class="tabular">${counts.admAppeal}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="duplikat"><span>Digabung</span><strong class="tabular">${counts.admMerged}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="musyawarah"><span>Moderasi Forum</span><strong class="tabular">${counts.admMod}</strong></a>
        </div>

        ${renderDashWilayahBar()}

        <div class="airy-seg-bar">
          <div class="airy-seg-group" role="tablist" aria-label="Filter antrean admin">
            <button type="button" class="airy-seg-btn ${dashUi.adminFilter === "all" ? "is-active" : ""}" data-adm-filter="all">Semua (${allQueue.length})</button>
            <button type="button" class="airy-seg-btn ${dashUi.adminFilter === "eskalasi" ? "is-active" : ""}" data-adm-filter="eskalasi">Eskalasi (${counts.admEsc})</button>
            <button type="button" class="airy-seg-btn ${dashUi.adminFilter === "banding" ? "is-active" : ""}" data-adm-filter="banding">Banding (${counts.admAppeal})</button>
            <button type="button" class="airy-seg-btn ${dashUi.adminFilter === "digabung" ? "is-active" : ""}" data-adm-filter="digabung">Digabung (${counts.admMerged})</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="#tugas" class="btn btn-outline btn-sm" data-jump-tab="rbac">Atur RBAC</a>
            <a href="#laporan" class="btn btn-outline btn-sm">Semua Laporan</a>
          </div>
        </div>

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Antrean Tindak Lanjut Admin (${queue.length})</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="eskalasi">Buka ruang kelola</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Laporan</th>
                  <th>Dinas / Wilayah</th>
                  <th>Status</th>
                  <th>Perlu Tindakan</th>
                  <th><span class="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                ${queue.length === 0
                  ? `<tr><td colspan="6" class="ops-table-empty">Tidak ada item pada filter ini.</td></tr>`
                  : queue.map(({ r, reasonText }) => `
                    <tr>
                      <td class="ops-cell-code tabular">${esc(r.id)}</td>
                      <td><a href="#laporan/${esc(r.id)}" class="ops-table-link">${esc(r.title)}</a></td>
                      <td class="ops-cell-muted">
                        <div>${esc(r.assignedTo)}</div>
                        <div class="ops-table-sub">${esc(r.district)}</div>
                      </td>
                      <td><span class="ops-status-text is-${esc(r.status)}">${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span></td>
                      <td class="ops-flag-text">${esc(reasonText)}</td>
                      <td class="ops-cell-act"><a href="#laporan/${esc(r.id)}" class="ops-text-action">Tinjau</a></td>
                    </tr>
                  `).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Jejak Audit Terbaru</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="audit">Lihat semua (${(state.auditLog || []).length})</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table ops-table-compact">
              <thead><tr><th>Waktu</th><th>Pelaku</th><th>Tindakan</th></tr></thead>
              <tbody>
                ${(state.auditLog || []).slice(0, 5).map((log) => `
                  <tr>
                    <td class="ops-cell-muted tabular" style="white-space:nowrap;">${renderRelativeTime(log.at)}</td>
                    <td style="font-weight:600; color:var(--ink-900); white-space:nowrap;">${esc(log.actor)}</td>
                    <td class="ops-cell-muted">${esc(log.action)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
    bindDashCommon(main);
  }
