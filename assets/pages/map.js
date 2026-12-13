"use strict";
  function getFilteredReports() {
    const { q, category, status, urgency, district, kelurahan } = ui.mapFilters;
    const query = q.trim().toLowerCase();
    return sortReportsByPriority(state.reports.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (status !== "all" && r.status !== status) return false;
      if (urgency !== "all" && (r.urgency || "normal") !== urgency) return false;
      if (district && district !== "all" && r.district !== district) return false;
      if (kelurahan && kelurahan !== "all" && (r.kelurahan || "") !== kelurahan) return false;
      if (query && !`${r.id} ${r.title} ${r.address} ${r.district} ${r.kelurahan || ""}`.toLowerCase().includes(query)) return false;
      return true;
    }));
  }

  function renderMapView(main) {
    const filtered = getFilteredReports();
    const kels = getKelurahanList(ui.mapFilters.district);
    const hasFilter = ui.mapFilters.q || ui.mapFilters.category !== "all" || ui.mapFilters.status !== "all" || ui.mapFilters.urgency !== "all" || (ui.mapFilters.district && ui.mapFilters.district !== "all");

    main.innerHTML = `
      <section class="map-workspace" aria-label="Peta Laporan Publik Kota Semarang">
        <h1 style="position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0);">Peta Laporan Publik Kota Semarang</h1>
        <div class="filter-strip" role="search">
          <label for="map-search" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari laporan</label>
          <input type="search" class="input" id="map-search" placeholder="Cari jalan, kelurahan, kode CVR..." value="${esc(ui.mapFilters.q)}" />
          <select class="select" id="map-district" aria-label="Filter kecamatan">
            <option value="all">Semua 16 Kecamatan</option>
            ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${ui.mapFilters.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
          </select>
          <select class="select" id="map-kelurahan" aria-label="Filter kelurahan" ${kels.length === 0 ? "disabled" : ""}>
            <option value="all">${kels.length === 0 ? "Pilih Kecamatan dulu" : `Semua Kelurahan (${kels.length})`}</option>
            ${kels.map((k) => `<option value="${esc(k)}" ${ui.mapFilters.kelurahan === k ? "selected" : ""}>Kel. ${esc(k)}</option>`).join("")}
          </select>
          <select class="select" id="map-cat" aria-label="Filter kategori">
            <option value="all">Semua Kategori</option>
            ${DATA.CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${ui.mapFilters.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
          <select class="select" id="map-status" aria-label="Filter status">
            <option value="all">Semua Status</option>
            <optgroup label="4 Status Utama">
              ${["diterima", "diverifikasi", "ditindaklanjuti", "tuntas"].map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
            </optgroup>
            <optgroup label="4 Status Pengecualian">
              ${["digabung", "dialihkan", "ditolak", "dibuka_kembali"].map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
            </optgroup>
          </select>
          <select class="select" id="map-urgency" aria-label="Filter urgensi">
            <option value="all">Semua Urgensi</option>
            <option value="kritis" ${ui.mapFilters.urgency === "kritis" ? "selected" : ""}>Urgensi Kritis</option>
            <option value="tinggi" ${ui.mapFilters.urgency === "tinggi" ? "selected" : ""}>Urgensi Tinggi</option>
            <option value="normal" ${ui.mapFilters.urgency === "normal" ? "selected" : ""}>Urgensi Normal</option>
          </select>
          ${hasFilter ? `<button type="button" class="btn btn-outline btn-sm" id="map-reset-filter">Reset Filter</button>` : ""}
        </div>

        <div class="map-legend" aria-label="Legenda peta laporan">
          <div class="map-legend-items">
            ${
              ui.mapShowHeat
                ? `<span class="legend-item"><strong>Heatmap:</strong></span>
                   <span class="legend-item">Normal</span>
                   <span class="heat-legend-bar" aria-hidden="true"></span>
                   <span class="legend-item legend-item-critical">Kritis / Padat</span>
                   <span class="legend-item legend-item-note tabular">(${filtered.filter((r) => getReportHeatWeight(r) > 0).length} aktif)</span>`
                : ""
            }
            ${
              ui.mapShowPins
                ? `${DATA.CATEGORIES.map((c) => `<span class="legend-item"><span class="legend-swatch" style="background:${c.color};"></span>${esc(c.label)}</span>`).join("")}
                   <span class="legend-item legend-item-critical"><span class="legend-swatch-critical" aria-hidden="true"></span>Kritis (berkedip merah)</span>`
                : ""
            }
          </div>
          ${
            ui.mapShowPins
              ? `<button type="button" class="pulse-pause-btn" data-toggle-pulse aria-pressed="${ui.motionPaused}">${ui.motionPaused ? "Aktifkan Kedipan" : "Jeda Kedipan"}</button>`
              : ""
          }
        </div>

        <div class="map-body">
          <div class="map-stage">
            <div class="map-layers-ctrl">
              <button type="button" class="map-layers-fab ${ui.mapLayersOpen ? "is-open" : ""}" id="btn-map-layers" aria-expanded="${ui.mapLayersOpen}" aria-controls="map-layers-popover" aria-label="Pilih jenis peta dan lapisan data" title="Jenis Peta &amp; Lapisan">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polygon points="12 2 2 7 12 12 22 7 12 2"/>
                  <polyline points="2 12 12 17 22 12"/>
                  <polyline points="2 17 12 22 22 17"/>
                </svg>
                ${ui.mapShowHeat ? `<span class="map-layers-dot" aria-hidden="true"></span>` : ""}
              </button>

              <div class="map-layers-popover" id="map-layers-popover" role="dialog" aria-label="Pengaturan lapisan peta" ${ui.mapLayersOpen ? "" : "hidden"}>
                <div class="map-pop-head">
                  <strong>Jenis Peta &amp; Lapisan</strong>
                  <button type="button" class="map-pop-close" id="btn-map-layers-close" aria-label="Tutup panel lapisan">&times;</button>
                </div>

                <div class="map-pop-section">
                  <span class="map-pop-label">Peta Dasar</span>
                  <div class="map-opt-grid" role="radiogroup" aria-label="Pilih peta dasar">
                    <button type="button" class="map-opt-card ${ui.mapLayer === "standard" ? "is-active" : ""}" data-map-layer="standard" role="radio" aria-checked="${ui.mapLayer === "standard"}">
                      <span class="map-opt-ico is-road" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
                      </span>
                      <span>Peta Jalan</span>
                    </button>
                    <button type="button" class="map-opt-card ${ui.mapLayer === "satellite" ? "is-active" : ""}" data-map-layer="satellite" role="radio" aria-checked="${ui.mapLayer === "satellite"}">
                      <span class="map-opt-ico is-sat" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M2 12h20"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>
                      </span>
                      <span>Citra Satelit</span>
                    </button>
                  </div>
                </div>

                <div class="map-pop-section">
                  <span class="map-pop-label">Lapisan Laporan (Bisa Pilih Lebih dari Satu)</span>
                  <div class="map-check-list">
                    <button type="button" class="map-check-row ${ui.mapShowPins ? "is-active" : ""}" data-toggle-layer="pins" role="checkbox" aria-checked="${ui.mapShowPins}">
                      <span class="map-check-box" aria-hidden="true">${ui.mapShowPins ? "&#10003;" : ""}</span>
                      <span class="map-check-copy">
                        <strong>Tanda Lokasi (Pin)</strong>
                        <small>Warna kategori &amp; kedipan merah Kritis</small>
                      </span>
                    </button>
                    <button type="button" class="map-check-row ${ui.mapShowHeat ? "is-active" : ""}" data-toggle-layer="heat" role="checkbox" aria-checked="${ui.mapShowHeat}">
                      <span class="map-check-box" aria-hidden="true">${ui.mapShowHeat ? "&#10003;" : ""}</span>
                      <span class="map-check-copy">
                        <strong>Heatmap Urgensi</strong>
                        <small>Memanas sesuai jumlah &amp; tingkat urgensi</small>
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div id="main-map"></div>
          </div>

          <aside class="map-sheet ${ui.sheetExpanded ? "is-expanded" : ""}" id="map-sheet" aria-label="Daftar laporan pada peta">
            <button type="button" class="sheet-handle-btn" id="sheet-toggle" aria-expanded="${ui.sheetExpanded}">
              <span class="sheet-pill" aria-hidden="true"></span>
              <span class="sheet-summary">
                <span class="tabular">${filtered.length} titik laporan</span>
                <span style="color:var(--navy-700);">${ui.sheetExpanded ? "Tutup Daftar" : "Buka Daftar"}</span>
              </span>
            </button>
            <div class="sheet-list" id="map-report-list">
              ${
                filtered.length === 0
                  ? `<div style="padding:24px 16px; text-align:center;">
                       <h2 style="font-size:var(--text-base); margin-bottom:6px;">Tidak ada titik yang cocok</h2>
                       <p class="field-hint" style="margin:0 auto 12px;">Ubah kata kunci atau reset filter untuk menampilkan seluruh laporan Kota Semarang.</p>
                       <button type="button" class="btn btn-outline btn-sm" id="empty-reset-btn">Tampilkan Semua</button>
                     </div>`
                  : filtered
                      .map(
                        (r) => `
                        <div class="ledger-row is-interactive ${ui.selectedReportId === r.id ? "is-selected" : ""}" data-report-id="${esc(r.id)}" tabindex="0" role="button" aria-label="Fokus peta ke ${esc(r.id)} ${esc(r.title)}">
                          <div class="ledger-main">
                            <div class="ledger-top">
                              <span class="dossier-code">${esc(r.id)}</span>
                              ${renderStatusBadge(r.status)}
                              ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                            </div>
                            <h2 class="ledger-title" style="font-size:var(--text-sm);">${esc(r.title)}</h2>
                            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:2px;">
                              ${renderCategoryTag(r.category)}
                              <a href="#laporan/${esc(r.id)}" class="prose-link" style="font-size:var(--text-xs);">Buka Detail</a>
                            </div>
                          </div>
                          ${r.beforePhoto ? `<div class="thumb-sm"><img src="${esc(r.afterPhoto || r.beforePhoto)}" alt="" width="52" height="52" loading="lazy" /></div>` : ""}
                        </div>`
                      )
                      .join("")
              }
            </div>
          </aside>
        </div>
      </section>
    `;

    main.querySelectorAll("[data-toggle-pulse]").forEach((b) => b.addEventListener("click", toggleMotionPause));
    document.getElementById("map-search").addEventListener("input", (e) => { ui.mapFilters.q = e.target.value; renderRoute(); });
    document.getElementById("map-district").addEventListener("change", (e) => {
      ui.mapFilters.district = e.target.value;
      ui.mapFilters.kelurahan = "all";
      renderRoute();
    });
    document.getElementById("map-kelurahan").addEventListener("change", (e) => {
      ui.mapFilters.kelurahan = e.target.value;
      renderRoute();
    });
    document.getElementById("map-cat").addEventListener("change", (e) => { ui.mapFilters.category = e.target.value; renderRoute(); });
    document.getElementById("map-status").addEventListener("change", (e) => { ui.mapFilters.status = e.target.value; renderRoute(); });
    document.getElementById("map-urgency").addEventListener("change", (e) => { ui.mapFilters.urgency = e.target.value; renderRoute(); });
    const layersBtn = document.getElementById("btn-map-layers");
    const layersPop = document.getElementById("map-layers-popover");
    const layersClose = document.getElementById("btn-map-layers-close");
    const setLayersOpen = (open) => {
      ui.mapLayersOpen = Boolean(open);
      if (layersPop) layersPop.hidden = !ui.mapLayersOpen;
      if (layersBtn) {
        layersBtn.classList.toggle("is-open", ui.mapLayersOpen);
        layersBtn.setAttribute("aria-expanded", String(ui.mapLayersOpen));
      }
    };
    if (layersBtn) {
      layersBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setLayersOpen(!ui.mapLayersOpen);
      });
    }
    if (layersClose) {
      layersClose.addEventListener("click", () => setLayersOpen(false));
    }
    if (layersPop) {
      layersPop.addEventListener("click", (e) => e.stopPropagation());
    }
    main.addEventListener("click", () => {
      if (ui.mapLayersOpen) setLayersOpen(false);
    });

    document.querySelectorAll("[data-map-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapLayer = btn.getAttribute("data-map-layer");
        renderRoute();
      });
    });
    document.querySelectorAll("[data-toggle-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const which = btn.getAttribute("data-toggle-layer");
        if (which === "pins") {
          if (ui.mapShowPins && !ui.mapShowHeat) {
            showToast("Minimal satu lapisan laporan harus aktif pada peta.");
            return;
          }
          ui.mapShowPins = !ui.mapShowPins;
        } else if (which === "heat") {
          if (ui.mapShowHeat && !ui.mapShowPins) {
            showToast("Minimal satu lapisan laporan harus aktif pada peta.");
            return;
          }
          ui.mapShowHeat = !ui.mapShowHeat;
        }
        ui.mapDisplayMode = ui.mapShowHeat && !ui.mapShowPins ? "heatmap" : "pins";
        renderRoute();
      });
    });

    const resetBtn = document.getElementById("map-reset-filter") || document.getElementById("empty-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all", district: "all", kelurahan: "all" };
        renderRoute();
      });
    }

    document.getElementById("sheet-toggle").addEventListener("click", (e) => {
      if (window.innerWidth >= 1024) return;
      ui.sheetExpanded = !ui.sheetExpanded;
      const sheet = document.getElementById("map-sheet");
      const btn = e.currentTarget;
      if (sheet) sheet.classList.toggle("is-expanded", ui.sheetExpanded);
      if (btn) {
        btn.setAttribute("aria-expanded", String(ui.sheetExpanded));
        const lbl = btn.querySelector(".sheet-summary span:last-child");
        if (lbl) lbl.textContent = ui.sheetExpanded ? "Tutup Daftar" : "Buka Daftar";
      }
      if (map) {
        setTimeout(() => { try { map.invalidateSize(); } catch (_) {} }, 260);
      }
    });

    const initialCenter = (ui.mapFilters.district && ui.mapFilters.district !== "all" && DATA.DISTRICT_CENTERS[ui.mapFilters.district])
      ? DATA.DISTRICT_CENTERS[ui.mapFilters.district]
      : SEMARANG_CENTER;
    const initialZoom = (ui.mapFilters.district && ui.mapFilters.district !== "all") ? 13 : 12;
    const map = createLeafletMap("main-map", initialCenter, initialZoom, ui.mapLayer);
    const markers = {};
    if (map) {
      if (ui.mapShowHeat) {
        addReportHeatmapLayer(map, filtered);
      }
      filtered.forEach((r) => {
        const marker = ui.mapShowPins
          ? window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) }).addTo(map)
          : window.L.circleMarker([r.lat, r.lng], {
              radius: r.urgency === "kritis" ? 7 : 5,
              color: "#FFFFFF",
              weight: 1.5,
              fillColor: r.urgency === "kritis" ? "#B91C1C" : r.urgency === "tinggi" ? "#EA580C" : "#15803D",
              fillOpacity: 0.9
            }).addTo(map);
        marker.bindPopup(
          `<div style="max-width:220px; font-family:var(--font-sans);">
            <div style="font-size:11px; font-weight:700; color:#4E6072; margin-bottom:3px;">${esc(r.id)} &middot; ${esc(getCategoryLabel(r.category))}${r.urgency === "kritis" && r.status !== "tuntas" ? " &middot; <span style='color:#A61E14;'>KRITIS</span>" : ""}</div>
            <div style="font-size:13px; font-weight:700; color:#0F1E2E; margin-bottom:5px; line-height:1.35;">${esc(r.title)}</div>
            <div style="font-size:12px; color:#4E6072; margin-bottom:8px;">${esc(r.address)}</div>
            <a href="#laporan/${esc(r.id)}" style="display:inline-block; padding:6px 10px; border-radius:6px; background:#12355B; color:#fff; font-size:12px; font-weight:600;">Buka Detail &amp; Bukti</a>
          </div>`,
          { maxWidth: 235, autoPanPaddingTopLeft: [16, 52], autoPanPaddingBottomRight: [52, 16] }
        );
        marker.on("click", () => {
          ui.selectedReportId = r.id;
          document.querySelectorAll("[data-report-id]").forEach((row) => {
            row.classList.toggle("is-selected", row.getAttribute("data-report-id") === r.id);
          });
        });
        markers[r.id] = marker;
      });
    }

    document.querySelectorAll("[data-report-id]").forEach((row) => {
      const focusPin = () => {
        const id = row.getAttribute("data-report-id");
        const r = findReport(id);
        if (!r) return;
        ui.selectedReportId = id;
        document.querySelectorAll("[data-report-id]").forEach((c) => c.classList.toggle("is-selected", c === row));
        if (map && markers[id]) {
          map.setView([r.lat, r.lng], 15, { animate: true });
          markers[id].openPopup();
        }
      };
      row.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        focusPin();
      });
      row.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.target.closest("a")) {
          e.preventDefault();
          focusPin();
        }
      });
    });
  }

  /* ========================================================================
     VIEW 1B: BUKU LAPORAN / TRIAGE DIRECTORY (#laporan)
     Research Basis: Scannable @container civic table + photo gallery toggle
     ======================================================================== */
