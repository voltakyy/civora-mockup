"use strict";
  function renderTransparencyView(main) {
    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Transparansi Proyek &amp; Program Wilayah</h1>
            <p>Pemantauan pekerjaan lapangan yang berkaitan langsung dengan laporan warga. Nama instansi dan anggaran memakai placeholder resmi hingga verifikasi Pemkot.</p>
          </div>
          <a href="#analitik" class="btn btn-outline btn-sm">Lihat Sebaran Wilayah</a>
        </div>

        <div class="grid-cards grid-cards-3">
          ${DATA.PUBLIC_PROJECTS.map(
            (p) => `
            <article class="panel" style="display:flex; flex-direction:column;">
              <div style="aspect-ratio:16/9; background:var(--surface-panel); border-bottom:1px solid var(--border-hairline); overflow:hidden;">
                <img src="${esc(p.photo)}" alt="${esc(p.title)}" width="400" height="225" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" />
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:10px; flex:1;">
                <div class="ledger-top">
                  <span class="dossier-code">${esc(p.id)}</span>
                  <span class="badge badge-diverifikasi">${esc(p.district)}</span>
                </div>
                <h2 style="font-size:var(--text-base); line-height:1.35;">${esc(p.title)}</h2>
                <p style="font-size:var(--text-xs);">${esc(p.summary)}</p>
                <div class="bar-row">
                  <div class="bar-row-head"><span>${esc(p.scheduleLabel)}</span><span class="tabular">${p.progress}%</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${p.progress}%; background:var(--teal-700);"></div></div>
                </div>
                <div style="font-size:var(--text-xs); color:var(--ink-500);">
                  <div>Pelaksana: <strong>${esc(p.agency)}</strong></div>
                  <div>Pagu: <strong>${esc(p.budgetLabel)}</strong></div>
                </div>
                <div class="svc-foot" style="margin-top:auto;">
                  <span class="tag-subtle">Terkait ${esc(p.linkedReportId)}</span>
                  <a href="#laporan/${esc(p.linkedReportId)}" class="btn btn-outline btn-sm">Buka ${esc(p.linkedReportId)}</a>
                </div>
              </div>
            </article>
          `
          ).join("")}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     VIEW 5F: PUSAT NOTIFIKASI (#notifikasi)
     ======================================================================== */
