"use strict";
  function renderAnalyticsView(main) {
    const total = state.reports.length;
    const byDistrict = DATA.DISTRICTS.map((d) => {
      const items = state.reports.filter((r) => r.district === d);
      return {
        district: d,
        total: items.length,
        active: items.filter((r) => !["tuntas", "ditolak", "digabung"].includes(r.status)).length,
        tuntas: items.filter((r) => r.status === "tuntas").length,
        kritis: items.filter((r) => r.urgency === "kritis" && r.status !== "tuntas").length
      };
    });
    const statusCounts = Object.keys(DATA.STATUS_META).map((k) => ({
      meta: DATA.STATUS_META[k],
      count: state.reports.filter((r) => r.status === k).length
    }));
    const byCat = DATA.CATEGORIES.map((c) => ({
      cat: c,
      count: state.reports.filter((r) => r.category === c.id).length
    }));

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Sebaran Wilayah &amp; Beban Penanganan</h1>
            <p>Data dihitung langsung dari ${total} laporan tercatat pada sesi ini. Pilih baris status atau kategori untuk memfilter peta secara langsung.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Buka Peta</a>
        </div>

        <div class="table-region" tabindex="0" role="region" aria-label="Kecamatan mana yang memiliki laporan kritis tertinggi" style="margin-bottom:24px;">
          <table class="civic-table is-stackable">
            <thead>
              <tr>
                <th>Kecamatan</th>
                <th>Total Laporan</th>
                <th>Masih Diproses</th>
                <th>Urgensi Kritis Aktif</th>
                <th>Tuntas</th>
              </tr>
            </thead>
            <tbody>
              ${byDistrict
                .map(
                  (row) => `
                  <tr>
                    <td data-label="Kecamatan"><button type="button" class="prose-link" data-ana-dist="${esc(row.district)}" style="background:none; border:0; padding:0; font-weight:700;">${esc(row.district)}</button> <span class="tag-subtle tabular">(${getKelurahanList(row.district).length} kel.)</span></td>
                    <td data-label="Total" class="tabular">${row.total}</td>
                    <td data-label="Diproses" class="tabular">${row.active}</td>
                    <td data-label="Kritis" class="tabular">${row.kritis > 0 ? `<span class="escalate-flag">${row.kritis} titik</span>` : "0"}</td>
                    <td data-label="Tuntas" class="tabular">${row.tuntas}</td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="grid-12">
          <section class="panel col-7">
            <div class="panel-head"><h2 class="panel-title">Sebaran Tahap Penanganan Laporan</h2></div>
            <div class="panel-pad bar-list">
              ${statusCounts
                .map(({ meta, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-ana-status="${esc(meta.key)}" style="background:none; border:0; padding:3px 0; text-align:left; width:100%;">
                      <div class="bar-row-head">
                        <span>${esc(meta.label)} <span class="tag-subtle">(${meta.group === "utama" ? "Utama" : "Pengecualian"})</span></span>
                        <span class="tabular">${count} laporan (${pct}%)</span>
                      </div>
                      <div class="bar-track"><div class="bar-fill" style="width:${pct}%; background:${meta.key === "tuntas" ? "var(--teal-700)" : meta.key === "ditolak" ? "var(--danger)" : "var(--navy-700)"};"></div></div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </section>

          <section class="panel col-5">
            <div class="panel-head"><h2 class="panel-title">Jenis masalah apa yang paling banyak dilaporkan?</h2></div>
            <div class="panel-pad bar-list">
              ${byCat
                .map(({ cat, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-ana-cat="${esc(cat.id)}" style="background:none; border:0; padding:3px 0; text-align:left; width:100%;">
                      <div class="bar-row-head">
                        ${renderCategoryTag(cat.id)}
                        <span class="tabular">${count} (${pct}%)</span>
                      </div>
                      <div class="bar-track"><div class="bar-fill" style="width:${pct}%; background:${cat.color};"></div></div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </section>
        </div>
      </div>
    `;

    main.querySelectorAll("[data-ana-dist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all", district: btn.getAttribute("data-ana-dist"), kelurahan: "all" };
        window.location.hash = "#peta";
      });
    });
    main.querySelectorAll("[data-ana-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: btn.getAttribute("data-ana-status"), urgency: "all", district: "all", kelurahan: "all" };
        window.location.hash = "#peta";
      });
    });
    main.querySelectorAll("[data-ana-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: btn.getAttribute("data-ana-cat"), status: "all", urgency: "all", district: "all", kelurahan: "all" };
        window.location.hash = "#peta";
      });
    });
  }

  /* ========================================================================
     VIEW 5B: TRANSPARANSI PROYEK WILAYAH (#transparansi)
     ======================================================================== */
