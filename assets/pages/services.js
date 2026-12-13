"use strict";
  function renderServicesView(main) {
    const q = ui.serviceFilters.q.trim().toLowerCase();
    const list = DATA.SERVICES.filter((s) => {
      if (ui.serviceFilters.type !== "all" && s.type !== ui.serviceFilters.type) return false;
      if (q && !`${s.title} ${s.category} ${s.summary} ${s.agency}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const digitalList = list.filter((s) => s.type === "formulir_digital");
    const loketList = list.filter((s) => s.type === "katalog_loket");

    main.innerHTML = `
      <div class="container">
        <section class="svc-intro" aria-label="Pengantar layanan harian">
          <div class="svc-intro-copy">
            <h1>Layanan Harian Warga</h1>
            <p>Pengajuan daring disertai nomor lacak untuk dinas yang telah siap, serta direktori syarat dokumen dan titik loket resmi Kota Semarang.</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:4px;">
              <label for="svc-search" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari layanan</label>
              <input type="search" class="input" id="svc-search" style="max-width:280px;" placeholder="Cari surat, sampah, loket..." value="${esc(ui.serviceFilters.q)}" />
              <a href="#tugas" id="svc-track-link" class="btn btn-outline btn-sm">Lacak Pengajuan (${state.serviceTickets.length})</a>
            </div>
          </div>
          <div class="svc-intro-art">
            <img src="assets/img/svc-hero.jpg" alt="Ilustrasi pelayanan warga terpadu Kota Semarang" width="640" height="360" fetchpriority="high" />
          </div>
        </section>

        <div class="filter-select-row">
          <label class="filter-select-lbl" for="svc-type-select">Jenis Layanan</label>
          <select class="select filter-select-ctrl" id="svc-type-select" aria-label="Pilih jenis layanan">
            <option value="all" ${ui.serviceFilters.type === "all" ? "selected" : ""}>Semua Layanan (${DATA.SERVICES.length})</option>
            <option value="formulir_digital" ${ui.serviceFilters.type === "formulir_digital" ? "selected" : ""}>Formulir Digital (${DATA.SERVICES.filter((s) => s.type === "formulir_digital").length})</option>
            <option value="katalog_loket" ${ui.serviceFilters.type === "katalog_loket" ? "selected" : ""}>Katalog &amp; Loket (${DATA.SERVICES.filter((s) => s.type === "katalog_loket").length})</option>
          </select>
        </div>

        ${
          list.length === 0
            ? `<div class="empty-state">
                 <h2>Layanan tidak ditemukan</h2>
                 <p>Tidak ada layanan yang cocok dengan kata kunci tersebut.</p>
                 <button type="button" class="btn btn-outline btn-sm" id="svc-reset">Tampilkan Semua Layanan</button>
               </div>`
            : `
              ${
                digitalList.length > 0
                  ? `
                    <section style="margin-bottom:28px;">
                      <div class="section-head">
                        <h2>Pengajuan Daring &amp; Pelacakan</h2>
                        <span class="tag-subtle">Formulir terintegrasi dengan nomor lacak akun</span>
                      </div>
                      <div class="grid-cards">
                        ${digitalList
                          .map(
                            (s) => `
                            <article class="svc-digital-card">
                              <div class="svc-digital-media">
                                <img src="${esc(s.illustration || "assets/img/svc-admin.jpg")}" alt="${esc(s.title)}" width="380" height="240" loading="lazy" />
                              </div>
                              <div class="svc-digital-body">
                                <div>
                                  <div class="ledger-top" style="margin-bottom:6px;">
                                    <span class="badge badge-tuntas">${esc(s.typeLabel)}</span>
                                    <span class="tag-subtle">${esc(s.agency)}</span>
                                  </div>
                                  <h3 style="margin-bottom:6px;">${esc(s.title)}</h3>
                                  <p style="font-size:var(--text-sm);">${esc(s.summary)}</p>
                                </div>
                                <div class="svc-foot">
                                  <span class="tag-subtle">${esc(s.sla)}</span>
                                  <a href="#layanan/${esc(s.slug)}" class="btn btn-primary btn-sm">Isi Formulir</a>
                                </div>
                              </div>
                            </article>
                          `
                          )
                          .join("")}
                      </div>
                    </section>
                  `
                  : ""
              }

              ${
                loketList.length > 0
                  ? `
                    <section>
                      <div class="section-head">
                        <h2>Direktori Syarat &amp; Loket Tatap Muka</h2>
                        <span class="tag-subtle">Panduan dokumen resmi sebelum datang ke loket</span>
                      </div>
                      <div class="ledger">
                        ${loketList
                          .map(
                            (s) => `
                            <div class="ledger-row" style="align-items:center;">
                              <div class="thumb-md"><img src="${esc(s.illustration || "assets/img/svc-health.jpg")}" alt="" width="72" height="72" loading="lazy" /></div>
                              <div class="ledger-main">
                                <div class="ledger-top">
                                  <span class="badge badge-diverifikasi">${esc(s.typeLabel)}</span>
                                  <span class="tag-subtle">${esc(s.agency)} &middot; ${esc(s.sla)}</span>
                                </div>
                                <h3 class="ledger-title">${esc(s.title)}</h3>
                                <div class="ledger-sub">${esc(s.summary)} Lokasi: <strong>${esc(s.loketAddress)}</strong></div>
                              </div>
                              <a href="#layanan/${esc(s.slug)}" class="btn btn-outline btn-sm">Syarat &amp; Peta</a>
                            </div>
                          `
                          )
                          .join("")}
                      </div>
                    </section>
                  `
                  : ""
              }
            `
        }
      </div>
    `;

    document.getElementById("svc-search").addEventListener("input", (e) => { ui.serviceFilters.q = e.target.value; renderRoute(); });
    const stypeSel = document.getElementById("svc-type-select");
    if (stypeSel) {
      stypeSel.addEventListener("change", (e) => {
        ui.serviceFilters.type = e.target.value;
        renderRoute();
      });
    }
    const trk = document.getElementById("svc-track-link");
    if (trk) trk.addEventListener("click", () => { ui.akunTab = "layanan"; });
    const rst = document.getElementById("svc-reset");
    if (rst) rst.addEventListener("click", () => { ui.serviceFilters = { q: "", type: "all" }; renderRoute(); });
  }

