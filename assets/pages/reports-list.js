"use strict";
  function renderReportsDirectoryView(main) {
    const filtered = getFilteredReports();
    const kels = getKelurahanList(ui.mapFilters.district);

    const formatSlashDate = (raw) => {
      const d = String(raw || "").split(" ")[0];
      const parts = d.split("-");
      return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : d;
    };

    const shortCatLabel = (catId) => {
      const map = { jalan: "Jalan", drainase: "Drainase", lampu: "Lampu", pju: "Lampu", lingkungan: "Sampah", fasilitas: "Fasum", fasum: "Fasum" };
      return map[catId] || "Umum";
    };

    const stageStep = (status) => {
      if (status === "diterima") return 1;
      if (status === "diverifikasi" || status === "dialihkan" || status === "dibuka_kembali") return 2;
      if (status === "ditindaklanjuti") return 3;
      if (status === "tuntas") return 4;
      return 1;
    };

    const renderUrgMeter = (urg) => {
      const lvl = urg === "kritis" ? 3 : urg === "tinggi" ? 2 : 1;
      const lbl = urg === "kritis" ? "Kritis" : urg === "tinggi" ? "Tinggi" : "Normal";
      const cls = urg === "kritis" ? "is-kritis" : urg === "tinggi" ? "is-tinggi" : "";
      return `
        <span class="urg-meter ${cls}" aria-label="Urgensi ${lbl}">
          <span>${lbl}</span>
          <span class="urg-bars" aria-hidden="true">
            <i class="${lvl >= 1 ? "is-on" : ""}"></i>
            <i class="${lvl >= 2 ? "is-on" : ""}"></i>
            <i class="${lvl >= 3 ? "is-on" : ""}"></i>
          </span>
        </span>
      `;
    };

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Daftar Laporan Warga</h1>
            <p>8 status penanganan terbuka Kota Semarang untuk pemantauan publik dan triage petugas.</p>
          </div>
          <div class="chip-group" role="group" aria-label="Tampilan daftar">
            <button type="button" class="chip-btn ${ui.directoryMode === "table" ? "is-active" : ""}" data-dir-mode="table" aria-pressed="${ui.directoryMode === "table"}">Kartu Terstruktur</button>
            <button type="button" class="chip-btn ${ui.directoryMode === "gallery" ? "is-active" : ""}" data-dir-mode="gallery" aria-pressed="${ui.directoryMode === "gallery"}">Galeri Foto</button>
          </div>
        </div>

        <div class="panel panel-pad dir-filter-panel">
          <label for="dir-search" class="sr-only">Cari laporan</label>
          <input type="search" class="input" id="dir-search" placeholder="Cari jalan, kelurahan, CVR..." value="${esc(ui.mapFilters.q)}" />
          <select class="select" id="dir-district" aria-label="Filter kecamatan">
            <option value="all">Semua 16 Kecamatan</option>
            ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${ui.mapFilters.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
          </select>
          <select class="select" id="dir-kelurahan" aria-label="Filter kelurahan" ${kels.length === 0 ? "disabled" : ""}>
            <option value="all">${kels.length === 0 ? "Pilih Kecamatan dulu" : `Semua Kelurahan (${kels.length})`}</option>
            ${kels.map((k) => `<option value="${esc(k)}" ${ui.mapFilters.kelurahan === k ? "selected" : ""}>Kel. ${esc(k)}</option>`).join("")}
          </select>
          <select class="select" id="dir-cat" aria-label="Filter kategori">
            <option value="all">Semua Kategori</option>
            ${DATA.CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${ui.mapFilters.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
          <select class="select" id="dir-status" aria-label="Filter status">
            <option value="all">Semua Status</option>
            ${Object.keys(DATA.STATUS_META).map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
          </select>
          <select class="select" id="dir-urg" aria-label="Filter urgensi">
            <option value="all">Semua Urgensi</option>
            <option value="kritis" ${ui.mapFilters.urgency === "kritis" ? "selected" : ""}>Kritis</option>
            <option value="tinggi" ${ui.mapFilters.urgency === "tinggi" ? "selected" : ""}>Tinggi</option>
            <option value="normal" ${ui.mapFilters.urgency === "normal" ? "selected" : ""}>Normal</option>
          </select>
          <span class="tag-subtle tabular dir-filter-count">Menampilkan ${filtered.length} dari ${state.reports.length} laporan</span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state">
                 <h2>Tidak ada laporan sesuai filter</h2>
                 <p>Hapus filter aktif untuk melihat seluruh daftar laporan Kota Semarang.</p>
                 <button type="button" class="btn btn-outline btn-sm" id="dir-reset">Reset Filter</button>
               </div>`
            : ui.directoryMode === "table"
            ? `
              <div class="rep-sketch-grid" role="list" aria-label="Daftar laporan warga">
                ${filtered
                  .map((r) => {
                    const step = stageStep(r.status);
                    const isTuntas = r.status === "tuntas";
                    const isExc = ["ditolak", "digabung", "dialihkan", "dibuka_kembali"].includes(r.status);
                    const steps = ["Diterima", "Verifikasi", "Penanganan", "Tuntas"];
                    return `
                      <article class="rep-sketch-card" role="listitem">
                        <div class="rep-sketch-rail">
                          <span class="rep-sketch-rail-icon" style="color:${getCategoryColor(r.category)};" aria-hidden="true">${getCategoryIcon(r.category, 18)}</span>
                          <span class="rep-sketch-rail-lbl">${esc(shortCatLabel(r.category))}</span>
                        </div>
                        <div class="rep-sketch-body">
                          <div class="rep-sketch-top">
                            <div class="rep-sketch-top-left">
                              <span class="dossier-code">${esc(r.id)}</span>
                              ${renderStatusBadge(r.status)}
                            </div>
                            ${renderUrgMeter(r.urgency || "normal")}
                          </div>

                          <div>
                            <h2 class="ledger-title" style="font-size:var(--text-md);">${esc(r.title)}</h2>
                            <div class="rep-sketch-meta">
                              <span class="rep-sketch-addr">${esc(r.address)}</span>
                              <span class="rep-sketch-date tabular">${esc(formatSlashDate(r.updatedAt))}</span>
                            </div>
                          </div>

                          <div class="rep-step-bar" aria-label="Tahap laporan">
                            ${steps
                              .map((lbl, idx) => {
                                const n = idx + 1;
                                const lineCls = n <= step ? (isTuntas ? "is-tuntas" : isExc ? "is-warn" : "is-done") : "";
                                return `
                                  <div class="rep-step-seg">
                                    <span class="rep-step-line ${lineCls}"></span>
                                    <span class="rep-step-lbl ${n === step ? "is-now" : ""}">${lbl}</span>
                                  </div>
                                `;
                              })
                              .join("")}
                          </div>

                          <div class="rep-sketch-foot">
                            <span class="tag-subtle">${esc(r.assignedTo)}</span>
                            <a href="#laporan/${esc(r.id)}" class="btn btn-primary btn-sm">Detail &rarr;</a>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join("")}
              </div>
            `
            : `
              <div class="grid-cards">
                ${filtered
                  .map(
                    (r) => `
                    <article class="panel" style="display:flex; flex-direction:column;">
                      ${
                        r.beforePhoto
                          ? `<div style="aspect-ratio:16/9; background:var(--surface-panel); border-bottom:1px solid var(--border-hairline); overflow:hidden;">
                               <img src="${esc(r.afterPhoto || r.beforePhoto)}" alt="${esc(r.title)}" width="480" height="270" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" />
                             </div>`
                          : ""
                      }
                      <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px; flex:1;">
                        <div class="ledger-top">
                          <span class="dossier-code">${esc(r.id)}</span>
                          ${renderStatusBadge(r.status)}
                          ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                        </div>
                        <h2 style="font-size:var(--text-base); line-height:1.35;">${esc(r.title)}</h2>
                        <p style="font-size:var(--text-xs); color:var(--ink-500);">${esc(r.address)}</p>
                        <div class="svc-foot" style="margin-top:auto;">
                          ${renderCategoryTag(r.category)}
                          <a href="#laporan/${esc(r.id)}" class="btn btn-primary btn-sm">Buka Detail</a>
                        </div>
                      </div>
                    </article>
                  `
                  )
                  .join("")}
              </div>
            `
        }
      </div>
    `;

    main.querySelectorAll("[data-dir-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.directoryMode = btn.getAttribute("data-dir-mode");
        renderRoute();
      });
    });
    document.getElementById("dir-search").addEventListener("input", (e) => { ui.mapFilters.q = e.target.value; renderRoute(); });
    document.getElementById("dir-district").addEventListener("change", (e) => {
      ui.mapFilters.district = e.target.value;
      ui.mapFilters.kelurahan = "all";
      renderRoute();
    });
    document.getElementById("dir-kelurahan").addEventListener("change", (e) => {
      ui.mapFilters.kelurahan = e.target.value;
      renderRoute();
    });
    document.getElementById("dir-cat").addEventListener("change", (e) => { ui.mapFilters.category = e.target.value; renderRoute(); });
    document.getElementById("dir-status").addEventListener("change", (e) => { ui.mapFilters.status = e.target.value; renderRoute(); });
    document.getElementById("dir-urg").addEventListener("change", (e) => { ui.mapFilters.urgency = e.target.value; renderRoute(); });
    const rst = document.getElementById("dir-reset");
    if (rst) rst.addEventListener("click", () => { ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all", district: "all", kelurahan: "all" }; renderRoute(); });
  }

  /* ========================================================================
     VIEW 2: DETAIL LAPORAN & BUKTI TUNTAS (#laporan/:id)
     ======================================================================== */
