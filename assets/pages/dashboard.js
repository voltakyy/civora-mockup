"use strict";
  function renderDashboardView(main) {
    const u = getUser();
    if (!ui.dashFilters) {
      ui.dashFilters = { q: "", category: "all", status: "all", onlyCritical: false, onlyMine: false };
    }
    const f = ui.dashFilters;

    const total = state.reports.length;
    const tuntas = state.reports.filter((r) => r.status === "tuntas");
    const active = state.reports.filter((r) => ["diterima", "diverifikasi", "ditindaklanjuti", "dialihkan", "dibuka_kembali"].includes(r.status));
    const myReportsCount = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id)).length;
    const pctDone = total > 0 ? Math.round((tuntas.length / total) * 100) : 0;

    const filtered = state.reports.filter((r) => {
      if (f.category !== "all" && r.category !== f.category) return false;
      if (f.status !== "all" && r.status !== f.status) return false;
      if (f.onlyCritical && r.urgency !== "kritis") return false;
      if (f.onlyMine && !(r.reporterId === "warga-1" || state.followedIds.includes(r.id))) return false;
      const q = f.q.trim().toLowerCase();
      if (q && !`${r.id} ${r.title} ${r.address} ${r.district} ${getCategoryLabel(r.category)}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const getCoverImg = (r) => {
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
      };
      return byCat[r.category] || "assets/img/prop-community.jpg";
    };

    const statusChoices = [
      { id: "all", label: "Semua" },
      { id: "diterima", label: "Diterima" },
      { id: "diverifikasi", label: "Diverifikasi" },
      { id: "ditindaklanjuti", label: "Ditindaklanjuti" },
      { id: "tuntas", label: "Tuntas" },
    ];

    main.innerHTML = `
      <div class="container">
        ${renderDraftRecoveryStrip()}

        <div class="page-head">
          <div>
            <span class="sd-kicker">Kota Semarang &middot; ${esc(u.shortRole)}</span>
            <h1>Pusat Aksi &amp; Pantauan Wilayah</h1>
            <p>Laporan berpeta dan layanan warga Kota Semarang yang siap Anda pantau atau tindak lanjuti.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Buka Peta Penuh</a>
        </div>

        <!-- Row 1: Asymmetric Action Hero (7fr) + Progress/KPI Stack (5fr) -->
        <section class="dash-bento" aria-label="Ringkasan aksi dan progres">
          <div class="dash-hero-card">
            <div>
              <span class="dash-hero-kicker">Akses Cepat Tindak Lanjut</span>
              <h2>Pilih satu laporan aktif untuk diperiksa atau ditindaklanjuti</h2>
              <p>Sistem menyaring dari ${active.length} laporan aktif Kota Semarang sesuai filter Anda. Seluruh jejak status tercatat terbuka.</p>
            </div>
            <div class="dash-hero-btns">
              <button type="button" class="btn btn-action" id="btn-pick-active">Pilihkan 1 Laporan Aktif &rarr;</button>
              <a href="#lapor" class="btn btn-outline-light">+ Buat Laporan Baru</a>
            </div>
          </div>

          <div class="dash-kpi-stack">
            <div class="dash-kpi-box">
              <div class="dash-kpi-head">
                <span class="dash-kpi-lbl">Tuntas Terverifikasi</span>
                <span class="tag-subtle tabular">${pctDone}%</span>
              </div>
              <div class="dash-kpi-val">${tuntas.length}<small> / ${total}</small></div>
              <div class="dash-progress-track" role="progressbar" aria-valuenow="${pctDone}" aria-valuemin="0" aria-valuemax="100" aria-label="Persentase laporan tuntas">
                <div class="dash-progress-fill" style="width:${pctDone}%;"></div>
              </div>
            </div>

            <div class="dash-kpi-pair">
              <div class="dash-kpi-box">
                <span class="dash-kpi-lbl">Laporan Dipantau</span>
                <div class="dash-kpi-val" style="margin-top:var(--s-2);">${myReportsCount}</div>
              </div>
              <div class="dash-kpi-box">
                <span class="dash-kpi-lbl">Tiket Layanan</span>
                <div class="dash-kpi-val" style="margin-top:var(--s-2);">${state.serviceTickets.length}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Row 2: Full-Width Search + Live Result Count -->
        <div class="dash-search-row">
          <label for="dash-search-input" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari laporan wilayah</label>
          <input type="search" id="dash-search-input" class="input" placeholder="Cari judul laporan, kecamatan, kode CVR, atau kategori..." value="${esc(f.q)}" />
          <span class="dash-result-count">${filtered.length} Hasil</span>
        </div>

        <!-- Row 3: Interactive Category Tile Strip -->
        <div class="dash-cat-strip" role="group" aria-label="Filter kategori laporan">
          <button type="button" class="dash-cat-tile ${f.category === "all" ? "is-active" : ""}" data-dash-cat="all">
            <span class="dash-cat-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            </span>
            <span class="dash-cat-name">Semua</span>
            <span class="dash-cat-cnt">${total} Isu</span>
          </button>
          ${DATA.CATEGORIES.map((c) => {
            const cnt = state.reports.filter((r) => r.category === c.id).length;
            return `
              <button type="button" class="dash-cat-tile ${f.category === c.id ? "is-active" : ""}" data-dash-cat="${esc(c.id)}">
                <span class="dash-cat-icon" style="color:${f.category === c.id ? "#FFFFFF" : c.color};" aria-hidden="true">${getCategoryIcon(c.id, 16)}</span>
                <span class="dash-cat-name">${esc(c.label)}</span>
                <span class="dash-cat-cnt">${cnt} Isu</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- Row 4: Status Segmented Filter + Quick Toggles -->
        <div class="dash-filter-bar">
          <div class="dash-seg-group" role="group" aria-label="Filter status">
            ${statusChoices
              .map(
                (st) => `
                <button type="button" class="dash-seg-btn ${f.status === st.id ? "is-active" : ""}" data-dash-status="${st.id}">${st.label}</button>
              `
              )
              .join("")}
          </div>
          <div class="dash-seg-group" role="group" aria-label="Filter cepat">
            <button type="button" class="dash-seg-btn ${f.onlyCritical ? "is-active" : ""}" id="dash-toggle-critical" aria-pressed="${f.onlyCritical}">Urgensi Kritis</button>
            <button type="button" class="dash-seg-btn ${f.onlyMine ? "is-active" : ""}" id="dash-toggle-mine" aria-pressed="${f.onlyMine}">Laporan Saya</button>
          </div>
        </div>

        <!-- Row 5: Structured 4-Column Architectural Report Deck -->
        <div class="dash-deck-head">
          <div>
            <h2>Laporan &amp; Isu Wilayah</h2>
            <span class="tag-subtle tabular">${filtered.length} laporan ditampilkan &middot; ${tuntas.length} tuntas</span>
          </div>
          <a href="#laporan" class="btn btn-outline btn-sm">Lihat Buku Laporan (${total})</a>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state"><h2>Tidak ada laporan yang cocok</h2><p>Ubah kata kunci pencarian atau reset filter kategori dan status.</p><button type="button" class="btn btn-primary btn-sm" id="dash-reset-filters">Reset Filter</button></div>`
            : `<div class="dash-deck-grid">
                ${filtered
                  .map((r, i) => {
                    const num = String(i + 1).padStart(2, "0");
                    const urgLabel = r.urgency === "kritis" ? "Kritis" : r.urgency === "tinggi" ? "Tinggi" : "Normal";
                    return `
                      <a href="#laporan/${esc(r.id)}" class="dash-card">
                        <div class="dash-card-media">
                          <img src="${esc(getCoverImg(r))}" alt="Dokumentasi ${esc(r.title)}" width="360" height="202" loading="lazy" />
                          <div class="dash-card-overlay-top">
                            <span class="dash-card-chip">${num}</span>
                            <span class="dash-card-chip ${r.urgency === "kritis" ? "is-kritis" : "is-light"}">${urgLabel}</span>
                          </div>
                          <div class="dash-card-overlay-bot">
                            <span class="dash-card-chip is-light">${esc(r.id)}</span>
                            <span class="dash-card-chip is-light" style="color:${getCategoryColor(r.category)};" aria-hidden="true">${getCategoryIcon(r.category, 14)}</span>
                          </div>
                        </div>
                        <div class="dash-card-body">
                          <h3 class="dash-card-title">${esc(r.title)}</h3>
                          <div class="dash-card-loc">${esc(r.district)} &middot; ${esc(r.assignedTo)}</div>
                          <div class="dash-card-foot">
                            ${renderStatusBadge(r.status)}
                            <span class="tag-subtle tabular">${esc(r.updatedAt.split(" ")[0])}</span>
                          </div>
                        </div>
                      </a>
                    `;
                  })
                  .join("")}
              </div>`
        }
      </div>
    `;

    const searchInput = document.getElementById("dash-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        ui.dashFilters.q = searchInput.value;
        renderDashboardView(main);
        const again = document.getElementById("dash-search-input");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }

    main.querySelectorAll("[data-dash-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.dashFilters.category = btn.getAttribute("data-dash-cat");
        renderDashboardView(main);
      });
    });

    main.querySelectorAll("[data-dash-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.dashFilters.status = btn.getAttribute("data-dash-status");
        renderDashboardView(main);
      });
    });

    const critBtn = document.getElementById("dash-toggle-critical");
    if (critBtn) {
      critBtn.addEventListener("click", () => {
        ui.dashFilters.onlyCritical = !ui.dashFilters.onlyCritical;
        renderDashboardView(main);
      });
    }

    const mineBtn = document.getElementById("dash-toggle-mine");
    if (mineBtn) {
      mineBtn.addEventListener("click", () => {
        ui.dashFilters.onlyMine = !ui.dashFilters.onlyMine;
        renderDashboardView(main);
      });
    }

    const resetBtn = document.getElementById("dash-reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ui.dashFilters = { q: "", category: "all", status: "all", onlyCritical: false, onlyMine: false };
        renderDashboardView(main);
      });
    }

    const pickBtn = document.getElementById("btn-pick-active");
    if (pickBtn) {
      pickBtn.addEventListener("click", () => {
        const pool = filtered.filter((r) => r.status !== "tuntas" && r.status !== "ditolak" && r.status !== "digabung");
        const target = pool[0] || active[0] || state.reports[0];
        if (target) navigate(`#laporan/${target.id}`);
      });
    }
  }

  /* ========================================================================
     VIEW 1: PETA LAPORAN PUBLIK (#peta)
     ======================================================================== */
