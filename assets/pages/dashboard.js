"use strict";
/* ==========================================================================
   CIVORA — Airy Modern Civic Portal Home (#dashboard)
   Inspired by spacious consumer-grade hierarchy:
   1) Calm Avatar Greeting + Bell
   2) Soft Pill Search Bar + Filter/Map Square Action
   3) Circular Category/Quick-Access Icon Row (active solid navy circle)
   4) Editorial Rounded Action Banner (role-tailored, real Semarang photo)
   5) Segmented Pill Filter + Airy Featured Photo Feed / Role Ops Table
   ========================================================================== */

  const dashUi = {
    category: "all",
    segment: "all", // "all" | "aktif" | "tuntas"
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
      pju: "assets/img/report-pju.jpg",
      lingkungan: "assets/img/prop-green.jpg",
      fasum: "assets/img/prop-community.jpg",
      fasilitas: "assets/img/prop-community.jpg",
    };
    return byCat[r.category] || "assets/img/prop-community.jpg";
  }

  function renderAiryTopHeader(u, greetingSub, displayName, searchPlaceholder, quickBtnHref, quickBtnLabel) {
    const notifCount = (state.notifications || []).length;
    return `
      <div class="airy-top">
        <div class="airy-greet-row">
          <a href="#akun" class="airy-user-link" aria-label="Buka profil akun">
            <span class="airy-avatar is-${esc(u.role)}" aria-hidden="true">${esc(u.avatar)}</span>
            <span class="airy-greet-copy">
              <small>${esc(greetingSub)}</small>
              <strong>${esc(displayName)}</strong>
            </span>
          </a>
          <a href="#notifikasi" class="airy-bell-btn" aria-label="Buka notifikasi (${notifCount})">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            ${notifCount > 0 ? `<span class="airy-bell-dot" aria-hidden="true"></span>` : ""}
          </a>
        </div>

        <div class="airy-search-row">
          <div class="airy-search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="search" id="dash-live-search" class="airy-search-input" value="${esc(dashUi.q)}" placeholder="${esc(searchPlaceholder)}" aria-label="${esc(searchPlaceholder)}" />
          </div>
          <a href="${esc(quickBtnHref)}" class="airy-filter-sq" aria-label="${esc(quickBtnLabel)}" title="${esc(quickBtnLabel)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
          </a>
        </div>
      </div>
    `;
  }

  function renderCategoryCircles() {
    const items = [
      { id: "all", label: "Semua", icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>` },
      { id: "jalan", label: "Jalan", icon: getCategoryIcon("jalan", 20) },
      { id: "drainase", label: "Drainase", icon: getCategoryIcon("drainase", 20) },
      { id: "pju", label: "Lampu", icon: getCategoryIcon("pju", 20) },
      { id: "lingkungan", label: "Sampah", icon: getCategoryIcon("lingkungan", 20) },
      { id: "fasilitas", label: "Fasum", icon: getCategoryIcon("fasilitas", 20) }
    ];
    return `
      <div class="airy-cat-row" role="tablist" aria-label="Pilih kategori laporan">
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

  function renderRoleActionCircles(actions) {
    return `
      <div class="airy-cat-row" role="navigation" aria-label="Pintasan utama peran">
        ${actions
          .map(
            (a) => `
          <a href="${esc(a.href)}" class="airy-cat-item ${a.active ? "is-active" : ""}" ${a.tab ? `data-jump-tab="${esc(a.tab)}"` : ""}>
            <span class="airy-cat-circle" aria-hidden="true">
              ${a.icon}
              ${typeof a.badge === "number" && a.badge > 0 ? `<span class="airy-cat-badge tabular">${a.badge}</span>` : ""}
            </span>
            <span class="airy-cat-lbl">${esc(a.label)}</span>
          </a>`
          )
          .join("")}
      </div>
    `;
  }

  function getDashFilteredReports(sourceList) {
    const q = (dashUi.q || "").trim().toLowerCase();
    return sourceList.filter((r) => {
      if (dashUi.category !== "all" && r.category !== dashUi.category) return false;
      if (dashUi.segment === "tuntas" && r.status !== "tuntas") return false;
      if (dashUi.segment === "aktif" && ["tuntas", "ditolak", "digabung"].includes(r.status)) return false;
      if (q && !`${r.id} ${r.title} ${r.district} ${r.address}`.toLowerCase().includes(q)) return false;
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
    main.querySelectorAll("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", () => {
        ui.akunTab = el.getAttribute("data-jump-tab");
      });
    });
  }

  function renderAiryPhotoFeed(reports, heading, seeAllHref, seeAllLabel) {
    return `
      <div class="airy-seg-bar">
        <div class="airy-seg-group" role="tablist" aria-label="Filter status">
          <button type="button" class="airy-seg-btn ${dashUi.segment === "all" ? "is-active" : ""}" data-dash-seg="all" role="tab" aria-selected="${dashUi.segment === "all"}">Semua</button>
          <button type="button" class="airy-seg-btn ${dashUi.segment === "aktif" ? "is-active" : ""}" data-dash-seg="aktif" role="tab" aria-selected="${dashUi.segment === "aktif"}">Aktif</button>
          <button type="button" class="airy-seg-btn ${dashUi.segment === "tuntas" ? "is-active" : ""}" data-dash-seg="tuntas" role="tab" aria-selected="${dashUi.segment === "tuntas"}">Tuntas</button>
        </div>
        <a href="#peta" class="airy-map-pill">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
          <span>Peta</span>
        </a>
      </div>

      <div class="airy-sec-head">
        <h2>${esc(heading)}</h2>
        <a href="${esc(seeAllHref)}" class="airy-see-all">${esc(seeAllLabel)}</a>
      </div>

      ${
        reports.length === 0
          ? `<div class="empty-state"><h3>Belum ada laporan yang cocok</h3><p>Ubah kategori atau kata kunci pencarian untuk melihat laporan lainnya.</p><button type="button" class="btn btn-outline btn-sm" id="dash-reset-btn">Tampilkan Semua</button></div>`
          : `<div class="airy-card-grid">
              ${reports
                .slice(0, 6)
                .map(
                  (r) => `
                <a href="#laporan/${esc(r.id)}" class="airy-photo-card">
                  <div class="airy-photo-wrap">
                    <img src="${esc(getDashCoverImg(r))}" alt="${esc(r.title)}" width="480" height="270" loading="lazy" />
                    <span class="airy-photo-tag">${esc(r.id)} &middot; ${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                    ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="airy-photo-crit">Kritis</span>` : ""}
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
  function renderGuestDashboard(main, u) {
    const filtered = getDashFilteredReports(state.reports);
    const tuntasCount = state.reports.filter((r) => r.status === "tuntas").length;

    main.innerHTML = `
      <div class="container airy-container">
        <h1 class="sr-only">Beranda Publik CIVORA Kota Semarang</h1>
        ${renderAiryTopHeader(u, "Selamat datang", "Warga & Tamu Semarang", "Cari jalan, kelurahan, atau kode CVR...", "#peta", "Buka peta interaktif")}
        ${renderCategoryCircles()}

        <section class="airy-banner" aria-label="Aksi utama portal publik">
          <div class="airy-banner-copy">
            <h2>Laporkan isu lingkungan di sekitar Anda</h2>
            <p>${state.reports.length} laporan tercatat &middot; ${tuntasCount} tuntas berbukti foto terbuka di Kota Semarang.</p>
            <div class="airy-banner-actions">
              <a href="#masuk" class="airy-banner-cta">Masuk dengan OTP</a>
              <a href="#peta" class="airy-banner-ghost">Lihat Peta &amp; Heatmap</a>
            </div>
          </div>
          <div class="airy-banner-media" aria-hidden="true">
            <img src="assets/img/hero-semarang.jpg" alt="" width="360" height="220" loading="lazy" />
          </div>
        </section>

        ${renderAiryPhotoFeed(filtered, "Laporan Pilihan Kota", "#laporan", `Lihat Semua (${state.reports.length})`)}
      </div>
    `;

    bindDashCommon(main);
    const rst = document.getElementById("dash-reset-btn");
    if (rst) rst.addEventListener("click", () => { dashUi.category = "all"; dashUi.segment = "all"; dashUi.q = ""; renderDashboardView(main); });
  }

  /* ---------- 2. WARGA DASHBOARD ---------- */
  function renderWargaDashboard(main, u) {
    const dispName = state.accountPrefs?.displayName || u.name;
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const filtered = getDashFilteredReports(state.reports);
    const canReport = canRoleByRbac("warga", "create_report");

    main.innerHTML = `
      <div class="container airy-container">
        <h1 class="sr-only">Beranda Warga CIVORA</h1>
        ${renderDraftRecoveryStrip()}
        ${renderAiryTopHeader(u, "Halo,", dispName, "Cari laporan, jalan, atau layanan harian...", "#peta", "Buka peta & filter")}
        ${renderCategoryCircles()}

        <section class="airy-banner" aria-label="Aksi cepat warga">
          <div class="airy-banner-copy">
            <h2>Ada jalan rusak, lampu padam, atau drainase mampet?</h2>
            <p>Kirim laporan dalam &lt; 60 detik dan pantau progres hingga foto bukti tuntas terbit.</p>
            <div class="airy-banner-actions">
              ${canReport ? `<a href="#lapor" class="airy-banner-cta">Buat Laporan</a>` : ""}
              <a href="#tugas" class="airy-banner-ghost" data-jump-tab="laporan">Laporan Saya (${myReports.length})</a>
            </div>
          </div>
          <div class="airy-banner-media" aria-hidden="true">
            <img src="assets/img/impact-after.jpg" alt="" width="360" height="220" loading="lazy" />
          </div>
        </section>

        ${renderAiryPhotoFeed(filtered, "Laporan Sekitar Semarang", "#laporan", `Lihat Semua (${state.reports.length})`)}
      </div>
    `;

    bindDashCommon(main);
    const rst = document.getElementById("dash-reset-btn");
    if (rst) rst.addEventListener("click", () => { dashUi.category = "all"; dashUi.segment = "all"; dashUi.q = ""; renderDashboardView(main); });
  }

  /* ---------- 3. KOMUNITAS DASHBOARD ---------- */
  function renderKomunitasDashboard(main, u) {
    const counts = getRoleQueueCounts();
    const needVerify = state.reports.filter((r) => r.status === "diterima");
    const assigned = state.reports.filter((r) => r.assignedTo === "Komunitas Lapangan" && (r.status === "diverifikasi" || r.status === "ditindaklanjuti"));

    main.innerHTML = `
      <div class="container airy-container">
        <h1 class="sr-only">Meja Komunitas Lapangan</h1>
        ${renderAiryTopHeader(u, "Komunitas Lapangan", u.name, "Cari laporan wilayah atau agenda kerja bakti...", "#peta", "Peta wilayah")}
        ${renderRoleActionCircles([
          { label: "Verifikasi", href: "#tugas", tab: "verifikasi", badge: counts.komVerify, active: true, icon: NAV_ICONS.check },
          { label: "Tugas", href: "#tugas", tab: "tugas", badge: counts.komTasks, icon: NAV_ICONS.briefcase },
          { label: "Laporan", href: "#laporan", icon: NAV_ICONS.list },
          { label: "Peta", href: "#peta", icon: NAV_ICONS.map },
          { label: "Kerja Bakti", href: "#komunitas", icon: NAV_ICONS.users },
          { label: "Forum", href: "#musyawarah", icon: NAV_ICONS.chat }
        ])}

        <section class="airy-banner is-teal" aria-label="Ringkasan verifikasi komunitas">
          <div class="airy-banner-copy">
            <h2>${needVerify.length} laporan menunggu verifikasi lapangan</h2>
            <p>${assigned.length} tugas komunitas aktif. Aturan SoD: laporan yang diverifikasi sendiri tidak dapat ditutup sendiri.</p>
            <div class="airy-banner-actions">
              <a href="#tugas" class="airy-banner-cta" data-jump-tab="verifikasi">Periksa Antrean</a>
              <a href="#komunitas" class="airy-banner-ghost">Jadwal Kerja Bakti</a>
            </div>
          </div>
          <div class="airy-banner-media" aria-hidden="true">
            <img src="assets/img/prop-green.jpg" alt="" width="360" height="220" loading="lazy" />
          </div>
        </section>

        ${renderAiryPhotoFeed(getDashFilteredReports([...needVerify, ...assigned, ...state.reports.slice(0, 4)].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i)), "Pantauan Wilayah & Antrean", "#laporan", "Semua Laporan")}
      </div>
    `;
    bindDashCommon(main);
    const rst = document.getElementById("dash-reset-btn");
    if (rst) rst.addEventListener("click", () => { dashUi.category = "all"; dashUi.segment = "all"; dashUi.q = ""; renderDashboardView(main); });
  }

  /* ---------- 4. PETUGAS DINAS DASHBOARD ---------- */
  function renderPetugasDashboard(main, u) {
    const counts = getRoleQueueCounts();
    const q = (dashUi.q || "").trim().toLowerCase();
    const queue = state.reports.filter((r) => {
      if (r.assignedTo !== u.agency || (r.status !== "diverifikasi" && r.status !== "ditindaklanjuti")) return false;
      if (q && !`${r.id} ${r.title} ${r.address} ${r.district}`.toLowerCase().includes(q)) return false;
      return true;
    });

    main.innerHTML = `
      <div class="container airy-container">
        <h1 class="sr-only">Meja Operasional ${esc(u.agency)}</h1>
        ${renderAiryTopHeader(u, "Petugas Dinas Teknis", u.agency, "Cari kode CVR, jalan, atau tiket dinas...", "#peta", "Peta titik dinas")}
        ${renderRoleActionCircles([
          { label: "Antrean", href: "#tugas", tab: "laporan", badge: counts.petQueue, active: true, icon: NAV_ICONS.briefcase },
          { label: "Layanan", href: "#tugas", tab: "layanan", badge: counts.petSvc, icon: NAV_ICONS.doc },
          { label: "Peta", href: "#peta", icon: NAV_ICONS.map },
          { label: "Laporan", href: "#laporan", icon: NAV_ICONS.list },
          { label: "Bukti", href: "#aksi", icon: NAV_ICONS.check },
          { label: "Akun", href: "#akun", icon: NAV_ICONS.user }
        ])}

        <section class="airy-banner" aria-label="Ringkasan operasional dinas">
          <div class="airy-banner-copy">
            <h2>${counts.petQueue} tiket aktif di antrean ${esc(u.agency)}</h2>
            <p>Kerjakan tiket terverifikasi, alihkan ke dinas berwenang (maks. 2x), dan unggah foto bukti tuntas.</p>
            <div class="airy-banner-actions">
              <a href="#tugas" class="airy-banner-cta" data-jump-tab="laporan">Buka Ruang Kerja</a>
              <a href="#tugas" class="airy-banner-ghost" data-jump-tab="layanan">Layanan Masuk (${counts.petSvc})</a>
            </div>
          </div>
          <div class="airy-banner-media" aria-hidden="true">
            <img src="assets/img/prop-mobility.jpg" alt="" width="360" height="220" loading="lazy" />
          </div>
        </section>

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Antrean Tiket ${esc(u.agency)} (${queue.length})</h2>
            <a href="#laporan" class="prose-link">Semua laporan kota</a>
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
                  ? `<tr><td colspan="5" class="ops-table-empty">Tidak ada tiket yang cocok di antrean ${esc(u.agency)}.</td></tr>`
                  : queue.map((r) => `
                    <tr>
                      <td class="ops-cell-code tabular">${esc(r.id)}</td>
                      <td>
                        <a href="#laporan/${esc(r.id)}" class="ops-table-link">${esc(r.title)}</a>
                        <div class="ops-table-sub">${esc(r.address)}</div>
                      </td>
                      <td>
                        <span class="ops-status-text is-${esc(r.status)}">${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                        ${r.urgency === "kritis" ? `<div class="ops-flag-text">Kritis</div>` : ""}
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

  /* ---------- 5. ADMIN / MODERATOR DASHBOARD ---------- */
  function renderAdminDashboard(main, u) {
    const counts = getRoleQueueCounts();
    const q = (dashUi.q || "").trim().toLowerCase();
    const escalations = state.reports.filter((r) => r.isOverdue || r.escalatedToAdmin);
    const merged = state.reports.filter((r) => r.status === "digabung");
    const appeals = state.reports.filter((r) => r.appealStatus === "pending");

    const seen = new Set();
    const queue = [];
    for (const r of [...escalations, ...appeals, ...merged]) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      if (q && !`${r.id} ${r.title} ${r.assignedTo} ${r.district}`.toLowerCase().includes(q)) continue;
      const reasons = [];
      if (r.escalatedToAdmin || r.isOverdue) reasons.push("Eskalasi [BATAS WAKTU]");
      if (r.appealStatus === "pending") reasons.push("Banding 1x");
      if (r.status === "digabung") reasons.push(`Digabung ke ${r.mergedInto || "induk"}`);
      queue.push({ r, reasonText: reasons.join(" · ") });
    }

    main.innerHTML = `
      <div class="container airy-container">
        <h1 class="sr-only">Pusat Kendali Administrator CIVORA</h1>
        ${renderAiryTopHeader(u, "Administrator & Moderator", u.name, "Cari eskalasi, kode CVR, atau dinas...", "#tugas", "Kelola ruang kendali")}
        ${renderRoleActionCircles([
          { label: "Eskalasi", href: "#tugas", tab: "eskalasi", badge: counts.admEsc, active: true, icon: NAV_ICONS.alert },
          { label: "Banding", href: "#tugas", tab: "banding", badge: counts.admAppeal, icon: NAV_ICONS.shield },
          { label: "Duplikat", href: "#tugas", tab: "duplikat", badge: counts.admMerged, icon: NAV_ICONS.merge },
          { label: "Moderasi", href: "#tugas", tab: "musyawarah", badge: counts.admMod, icon: NAV_ICONS.chat },
          { label: "RBAC", href: "#tugas", tab: "rbac", icon: NAV_ICONS.list },
          { label: "Audit", href: "#tugas", tab: "audit", icon: NAV_ICONS.doc }
        ])}

        <section class="airy-banner is-slate" aria-label="Ringkasan kendali admin">
          <div class="airy-banner-copy">
            <h2>${counts.admEsc} eskalasi &amp; ${counts.admMerged} duplikat perlu tinjauan</h2>
            <p>Kelola kewenangan peran (RBAC), putuskan banding 1x, moderasi Forum Warga, dan pantau Jejak Audit.</p>
            <div class="airy-banner-actions">
              <a href="#tugas" class="airy-banner-cta" data-jump-tab="eskalasi">Tangani Eskalasi</a>
              <a href="#tugas" class="airy-banner-ghost" data-jump-tab="rbac">Atur Matriks RBAC</a>
            </div>
          </div>
          <div class="airy-banner-media" aria-hidden="true">
            <img src="assets/img/hero-semarang.jpg" alt="" width="360" height="220" loading="lazy" />
          </div>
        </section>

        <section class="ops-surface" style="margin-bottom:var(--s-5);">
          <div class="ops-surface-head">
            <h2>Antrean Tindak Lanjut Admin (${queue.length})</h2>
            <a href="#laporan" class="prose-link">Semua laporan warga</a>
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
                  ? `<tr><td colspan="6" class="ops-table-empty">Tidak ada antrean yang cocok.</td></tr>`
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
            <a href="#tugas" class="prose-link" data-jump-tab="audit">Lihat semua</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table ops-table-compact">
              <thead>
                <tr><th>Waktu</th><th>Pelaku</th><th>Tindakan</th></tr>
              </thead>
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
