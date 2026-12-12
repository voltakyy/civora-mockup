"use strict";
  function renderServiceDetailView(main, slug) {
    const s = DATA.SERVICES.find((x) => x.slug === slug);
    if (!s) {
      window.location.hash = "#layanan";
      return;
    }

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" style="margin-bottom:14px; font-size:var(--text-xs); display:flex; gap:8px; align-items:center;">
          <a href="#layanan" class="prose-link">Layanan Harian</a>
          <span aria-hidden="true">/</span>
          <span>${esc(s.category)}</span>
        </nav>

        <div class="grid-12">
          <div class="col-7" style="display:flex; flex-direction:column; gap:18px;">
            <article class="panel">
              ${
                s.illustration
                  ? `<div style="aspect-ratio:16/7; background:var(--surface-panel); border-bottom:1px solid var(--border); overflow:hidden;">
                       <img src="${esc(s.illustration)}" alt="${esc(s.title)}" width="720" height="315" fetchpriority="high" style="width:100%; height:100%; object-fit:cover; display:block;" />
                     </div>`
                  : ""
              }
              <div class="panel-pad">
                <div class="ledger-top" style="margin-bottom:8px;">
                  <span class="badge ${s.type === "formulir_digital" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(s.typeLabel)}</span>
                  <span class="tag-subtle">${esc(s.agency)}</span>
                </div>
                <h1 style="margin-bottom:10px;">${esc(s.title)}</h1>
                <p style="margin-bottom:16px;">${esc(s.summary)}</p>

                <h2 style="font-size:var(--text-md); margin-bottom:8px;">Persyaratan Dokumen</h2>
                <ul style="margin:0 0 16px 18px; padding:0; color:var(--ink-700); font-size:var(--text-sm); display:flex; flex-direction:column; gap:6px;">
                  ${s.requirements.map((req) => `<li>${esc(req)}</li>`).join("")}
                </ul>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:10px; border-top:1px solid var(--border-hairline); padding-top:12px; font-size:var(--text-xs);">
                  <div><span class="tag-subtle">Standar Waktu</span><br/><strong>${esc(s.sla)}</strong></div>
                  <div><span class="tag-subtle">Ketentuan Biaya</span><br/><strong>${esc(s.fee)}</strong></div>
                  <div><span class="tag-subtle">Jam Layanan</span><br/><strong>${esc(s.hours)}</strong></div>
                </div>
              </div>
            </article>

            ${
              s.type === "formulir_digital"
                ? `
                  <section class="panel">
                    <div class="panel-head"><h2 class="panel-title">Formulir Pengajuan Daring</h2></div>
                    <div class="panel-pad">
                      <form id="svc-apply-form" class="field" style="gap:12px;" novalidate>
                        <div class="field">
                          <label class="field-label" for="svc-name">Nama Lengkap Pemohon (Tidak ditampilkan publik)</label>
                          <input class="input" id="svc-name" required placeholder="Nama sesuai KTP" />
                          <span class="field-error" id="err-svc-name" hidden></span>
                        </div>
                        <div class="field">
                          <label class="field-label" for="svc-district">Kecamatan Domisili</label>
                          <select class="select" id="svc-district">
                            ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                          </select>
                        </div>
                        <div class="field">
                          <label class="field-label" for="svc-note">Rincian Keperluan Pengajuan</label>
                          <textarea class="textarea" id="svc-note" required placeholder="Jelaskan keperluan permohonan secara ringkas."></textarea>
                          <span class="field-error" id="err-svc-note" hidden></span>
                        </div>
                        <button type="submit" class="btn btn-primary">Kirim Pengajuan &amp; Terbitkan Nomor Lacak</button>
                      </form>
                    </div>
                  </section>
                `
                : `
                  <div class="banner banner-info">
                    <div><strong>Pelayanan Tatap Muka di Loket:</strong> Siapkan dokumen persyaratan di atas dan kunjungi loket resmi ${esc(s.agency)} sesuai titik peta.</div>
                  </div>
                `
            }
          </div>

          <aside class="col-5 sticky-col">
            <section class="panel">
              <div class="panel-head"><h2 class="panel-title">Titik Loket Resmi</h2></div>
              <div style="height:220px; border-bottom:1px solid var(--border);"><div id="service-map"></div></div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:10px;">
                <p style="font-size:var(--text-sm);">${esc(s.loketAddress)}</p>
                <button type="button" class="btn btn-outline btn-block" id="btn-copy-loket">Salin Alamat Loket</button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("service-map", [s.lat, s.lng], 15, "standard");
    if (map) {
      window.L.marker([s.lat, s.lng], { icon: createPinIcon("diverifikasi") }).addTo(map);
    }

    document.getElementById("btn-copy-loket").addEventListener("click", () => {
      if (navigator.clipboard) navigator.clipboard.writeText(s.loketAddress).catch(() => {});
      showToast("Alamat loket disalin ke papan klip.");
    });

    const form = document.getElementById("svc-apply-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("svc-name").value.trim();
        const note = document.getElementById("svc-note").value.trim();
        let bad = false;
        if (!name) {
          const el = document.getElementById("err-svc-name");
          el.textContent = "Nama pemohon wajib diisi untuk verifikasi petugas.";
          el.hidden = false;
          bad = true;
        }
        if (!note) {
          const el = document.getElementById("err-svc-note");
          el.textContent = "Rincian keperluan wajib diisi.";
          el.hidden = false;
          bad = true;
        }
        if (bad) return;

        requireCapOrRun("mengajukan permohonan layanan", "applyService", () => {
          const id = `LYN-2026-${String(state.serviceTickets.length + 1).padStart(2, "0")}`;
          state.serviceTickets.unshift({
            id,
            serviceSlug: s.slug,
            serviceTitle: s.title,
            agency: s.agency,
            applicantId: getUser().id,
            status: "Diterima",
            createdAt: nowLabel(),
            note
          });
          addAudit(`Pengajuan layanan ${id} (${s.slug}) dikirim.`);
          addNotification(`Nomor lacak layanan ${id} diterbitkan.`, "#akun");
          saveState();
          showToast(`Pengajuan ${id} berhasil dikirim.`);
          ui.akunTab = "layanan";
          window.location.hash = "#akun";
        });
      });
    }
  }

  /* ========================================================================
     VIEW 5: MUSYAWARAH WARGA (#musyawarah & #musyawarah/:id)
     ======================================================================== */
