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
        <section class="svc-intro is-centered" aria-label="Pengantar layanan harian">
          <div class="svc-intro-copy">
            <span class="svc-intro-eyebrow">Satu Pintu Layanan Publik Kota Semarang</span>
            <h1>Layanan Harian Warga</h1>
            <p>Akses langsung layanan daring resmi Pemerintah Kota Semarang (Si D&rsquo;Nok, e-Puskesmas, Bapenda, DPMPTSP), panduan syarat dokumen, serta lokasi loket tatap muka.</p>
            <div class="svc-intro-actions">
              <label for="svc-search" class="sr-only">Cari layanan</label>
              <input type="search" class="input svc-search-input" id="svc-search" placeholder="Cari Si D'Nok, Puskesmas, PBB, MPP..." value="${esc(ui.serviceFilters.q)}" />
              <a href="#tugas" id="svc-track-link" class="btn btn-outline btn-sm">Lacak Pengajuan (${state.serviceTickets.length})</a>
              <a href="https://www.semarangkota.go.id/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Portal Pemkot Semarang &#8599;</a>
            </div>
          </div>
          <div class="svc-intro-art">
            <img src="assets/img/svc-hero-wide.jpg" alt="Ilustrasi pelayanan warga terpadu Kota Semarang" width="1280" height="720" fetchpriority="high" />
          </div>
        </section>

        <div class="filter-select-row">
          <label class="filter-select-lbl" for="svc-type-select">Jenis Layanan</label>
          <select class="select filter-select-ctrl" id="svc-type-select" aria-label="Pilih jenis layanan">
            <option value="all" ${ui.serviceFilters.type === "all" ? "selected" : ""}>Semua Layanan (${DATA.SERVICES.length})</option>
            <option value="formulir_digital" ${ui.serviceFilters.type === "formulir_digital" ? "selected" : ""}>Layanan Daring Resmi (${DATA.SERVICES.filter((s) => s.type === "formulir_digital").length})</option>
            <option value="katalog_loket" ${ui.serviceFilters.type === "katalog_loket" ? "selected" : ""}>Katalog &amp; Loket Resmi (${DATA.SERVICES.filter((s) => s.type === "katalog_loket").length})</option>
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
                        <h2>Layanan Daring Resmi Kota Semarang</h2>
                        <span class="tag-subtle">Tersedia pengajuan daring &amp; tautan langsung portal resmi Pemkot</span>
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
                                  <p style="font-size:var(--text-sm); margin-bottom:8px;">${esc(s.summary)}</p>
                                  ${s.officialDomain ? `<div class="tag-subtle" style="font-size:12px;">Web resmi: <strong>${esc(s.officialDomain)}</strong></div>` : ""}
                                </div>
                                <div class="svc-foot svc-foot-wrap">
                                  <span class="tag-subtle">${esc(s.sla)}</span>
                                  <div class="svc-btn-pair">
                                    ${s.officialUrl ? `<a href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Web Resmi &#8599;</a>` : ""}
                                    <a href="#layanan/${esc(s.slug)}" class="btn btn-primary btn-sm">Detail &amp; Ajukan</a>
                                  </div>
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
                        <h2>Direktori Loket &amp; Layanan Tatap Muka Resmi</h2>
                        <span class="tag-subtle">Panduan syarat dokumen, peta lokasi &amp; situs resmi instansi</span>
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
                              <div class="svc-btn-pair">
                                ${s.officialUrl ? `<a href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Web Resmi &#8599;</a>` : ""}
                                <a href="#layanan/${esc(s.slug)}" class="btn btn-primary btn-sm">Syarat &amp; Peta</a>
                              </div>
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

