"use strict";
  function getFilteredReports() {
    const { q, category, status, urgency } = ui.mapFilters;
    const query = q.trim().toLowerCase();
    return state.reports.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (status !== "all" && r.status !== status) return false;
      if (urgency !== "all" && (r.urgency || "normal") !== urgency) return false;
      if (query && !`${r.id} ${r.title} ${r.address} ${r.district}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }

  function renderMapView(main) {
    const filtered = getFilteredReports();
    const hasFilter = ui.mapFilters.q || ui.mapFilters.category !== "all" || ui.mapFilters.status !== "all" || ui.mapFilters.urgency !== "all";

    main.innerHTML = `
      <section class="map-workspace" aria-label="Peta Laporan Publik Kota Semarang">
        <h1 style="position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0);">Peta Laporan Publik Kota Semarang</h1>
        <div class="filter-strip" role="search">
          <label for="map-search" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari laporan</label>
          <input type="search" class="input" id="map-search" placeholder="Cari jalan, kelurahan, kode CVR..." value="${esc(ui.mapFilters.q)}" />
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
          ${
            ui.mapDisplayMode === "heatmap"
              ? `<div class="map-legend-items">
                   <span class="legend-item"><strong>Heatmap Kepadatan &amp; Urgensi:</strong></span>
                   <span class="legend-item">Rendah (Normal)</span>
                   <span class="heat-legend-bar" aria-hidden="true"></span>
                   <span class="legend-item legend-item-critical">Tinggi (Kritis / Padat)</span>
                   <span class="legend-item legend-item-note tabular">(${filtered.filter((r) => getReportHeatWeight(r) > 0).length} titik aktif)</span>
                 </div>`
              : `<div class="map-legend-items">
                   ${DATA.CATEGORIES.map((c) => `<span class="legend-item"><span class="legend-swatch" style="background:${c.color};"></span>${esc(c.label)}</span>`).join("")}
                   <span class="legend-item legend-item-critical"><span class="legend-swatch-critical" aria-hidden="true"></span>Kritis (berkedip merah)</span>
                   <span class="legend-item legend-item-note">Tinggi &amp; Normal tidak berkedip</span>
                 </div>
                 <button type="button" class="pulse-pause-btn" data-toggle-pulse aria-pressed="${ui.motionPaused}">${ui.motionPaused ? "Aktifkan Kedipan Kritis" : "Jeda Kedipan"}</button>`
          }
        </div>

        <div class="map-body">
          <div class="map-stage">
            <div class="map-controls-bar">
              <div class="map-layer-toggle" role="group" aria-label="Opsi tampilan laporan di peta">
                <button type="button" class="map-layer-btn ${ui.mapDisplayMode === "pins" ? "is-active" : ""}" data-map-display="pins" aria-pressed="${ui.mapDisplayMode === "pins"}">Tanda Lokasi</button>
                <button type="button" class="map-layer-btn ${ui.mapDisplayMode === "heatmap" ? "is-active" : ""}" data-map-display="heatmap" aria-pressed="${ui.mapDisplayMode === "heatmap"}">Heatmap</button>
              </div>
              <div class="map-layer-toggle" role="group" aria-label="Mode peta dasar">
                <button type="button" class="map-layer-btn ${ui.mapLayer === "standard" ? "is-active" : ""}" data-map-layer="standard" aria-pressed="${ui.mapLayer === "standard"}">Peta Jalan</button>
                <button type="button" class="map-layer-btn ${ui.mapLayer === "satellite" ? "is-active" : ""}" data-map-layer="satellite" aria-pressed="${ui.mapLayer === "satellite"}">Citra Satelit</button>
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
    document.getElementById("map-cat").addEventListener("change", (e) => { ui.mapFilters.category = e.target.value; renderRoute(); });
    document.getElementById("map-status").addEventListener("change", (e) => { ui.mapFilters.status = e.target.value; renderRoute(); });
    document.getElementById("map-urgency").addEventListener("change", (e) => { ui.mapFilters.urgency = e.target.value; renderRoute(); });
    document.querySelectorAll("[data-map-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapLayer = btn.getAttribute("data-map-layer");
        renderRoute();
      });
    });
    document.querySelectorAll("[data-map-display]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapDisplayMode = btn.getAttribute("data-map-display");
        renderRoute();
      });
    });

    const resetBtn = document.getElementById("map-reset-filter") || document.getElementById("empty-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all" };
        renderRoute();
      });
    }

    document.getElementById("sheet-toggle").addEventListener("click", () => {
      if (window.innerWidth >= 1024) return;
      ui.sheetExpanded = !ui.sheetExpanded;
      const sheet = document.getElementById("map-sheet");
      if (sheet) sheet.classList.toggle("is-expanded", ui.sheetExpanded);
    });

    const map = createLeafletMap("main-map", SEMARANG_CENTER, 12, ui.mapLayer);
    const markers = {};
    if (map) {
      if (ui.mapDisplayMode === "heatmap") {
        addReportHeatmapLayer(map, filtered);
      }
      filtered.forEach((r) => {
        const marker = ui.mapDisplayMode === "heatmap"
          ? window.L.circleMarker([r.lat, r.lng], {
              radius: r.urgency === "kritis" ? 7 : 5,
              color: "#FFFFFF",
              weight: 1.5,
              fillColor: r.urgency === "kritis" ? "#B91C1C" : r.urgency === "tinggi" ? "#EA580C" : "#15803D",
              fillOpacity: 0.9
            }).addTo(map)
          : window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) }).addTo(map);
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
