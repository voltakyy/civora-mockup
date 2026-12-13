"use strict";
  function renderServiceDetailView(main, slug) {
    const s = DATA.SERVICES.find((x) => x.slug === slug);
    if (!s) {
      window.location.hash = "#layanan";
      return;
    }

    const u = getUser();
    const isStaffOnly = u.role === "petugas" || u.role === "admin";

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

                ${
                  s.officialUrl
                    ? `<div class="svc-official-box">
                         <div>
                           <strong>Portal Resmi ${esc(s.agency)}</strong>
                           <div class="tag-subtle" style="font-size:12px;">${esc(s.officialUrl)}</div>
                         </div>
                         <a href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Buka Web Resmi &#8599;</a>
                       </div>`
                    : ""
                }
              </div>
            </article>

            ${
              s.type === "formulir_digital"
                ? isStaffOnly
                  ? `
                    <div class="banner banner-info">
                      <div><strong>Khusus Akun Warga &amp; Komunitas:</strong> Anda sedang aktif sebagai <strong>${esc(u.shortRole)}</strong>. Untuk memproses pengajuan layanan masuk, buka <a href="#tugas" class="prose-link" id="svc-go-queue">Ruang Kerja Layanan</a>.</div>
                    </div>
                  `
                  : `
                    <section class="panel">
                      <div class="panel-head"><h2 class="panel-title">Formulir Pengajuan Daring</h2></div>
                      <div class="panel-pad">
                        <form id="svc-apply-form" class="field" style="gap:12px;" novalidate>
                          <div class="field">
                            <label class="field-label" for="svc-name">Nama Lengkap Pemohon (Tidak ditampilkan publik)</label>
                            <input class="input" id="svc-name" required placeholder="Nama sesuai KTP" />
                            <span class="field-error" id="err-svc-name" hidden></span>
                          </div>
                          <div class="wilayah-pair-grid">
                            <div class="field">
                              <label class="field-label" for="svc-district">Kecamatan Domisili</label>
                              <select class="select" id="svc-district">
                                ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                              </select>
                            </div>
                            <div class="field">
                              <label class="field-label" for="svc-kelurahan">Kelurahan Domisili</label>
                              <select class="select" id="svc-kelurahan">
                                ${getKelurahanList(DATA.DISTRICTS[0]).map((k) => `<option value="${esc(k)}">Kel. ${esc(k)}</option>`).join("")}
                              </select>
                            </div>
                          </div>
                          <div class="field">
                            <label class="field-label" for="svc-note">Rincian Keperluan Pengajuan</label>
                            <textarea class="textarea" id="svc-note" required placeholder="Jelaskan keperluan permohonan secara ringkas (min. 10 karakter)."></textarea>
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
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${s.officialUrl ? `<a href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-block">Buka Web Resmi ${esc(s.officialDomain || "Instansi")} &#8599;</a>` : ""}
                  <button type="button" class="btn btn-outline btn-block" id="btn-copy-loket">Salin Alamat Loket</button>
                </div>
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

    const staffQueueLink = document.getElementById("svc-go-queue");
    if (staffQueueLink) staffQueueLink.addEventListener("click", () => { ui.akunTab = "layanan"; });

    const form = document.getElementById("svc-apply-form");
    const distSel = document.getElementById("svc-district");
    const kelSel = document.getElementById("svc-kelurahan");
    if (distSel && kelSel) {
      distSel.addEventListener("change", () => {
        const kels = getKelurahanList(distSel.value);
        kelSel.innerHTML = kels.map((k) => `<option value="${esc(k)}">Kel. ${esc(k)}</option>`).join("");
      });
    }
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("svc-name");
        const noteEl = document.getElementById("svc-note");
        const errName = document.getElementById("err-svc-name");
        const errNote = document.getElementById("err-svc-note");
        const name = nameEl.value.trim();
        const note = noteEl.value.trim();
        const selDist = distSel ? distSel.value : DATA.DISTRICTS[0];
        const selKel = kelSel ? kelSel.value : "";
        let bad = false;
        setFieldError(nameEl, errName, "");
        setFieldError(noteEl, errNote, "");
        if (name.length < 2) {
          setFieldError(nameEl, errName, "Nama pemohon wajib diisi (min. 2 karakter).");
          bad = true;
        }
        if (note.length < 10) {
          setFieldError(noteEl, errNote, "Tuliskan rincian keperluan minimal 10 karakter.");
          bad = true;
        }
        if (bad) return;

        requireLoginOrRun("mengajukan permohonan layanan", () => {
          openConfirmModal({
            title: "Kirim Pengajuan Layanan?",
            subtitle: `${s.title} · ${s.agency}`,
            message: "Nomor lacak resmi akan diterbitkan dan pengajuan Anda akan masuk ke antrean petugas dinas.",
            detailLabel: `Pemohon: ${name} (${selKel ? `Kel. ${selKel}, ` : ""}${selDist})`,
            detailText: note,
            confirmLabel: "Ya, Kirim Pengajuan",
            confirmClass: "btn-primary",
            onConfirm: () => {
              const id = `LYN-2026-${String(state.serviceTickets.length + 1).padStart(2, "0")}`;
              state.serviceTickets.unshift({
                id,
                serviceSlug: s.slug,
                serviceTitle: s.title,
                agency: s.agency,
                applicantId: getUser().id,
                district: selDist,
                kelurahan: selKel,
                status: "Diterima",
                createdAt: nowLabel(),
                note: `${note} (${selKel ? `Kel. ${selKel}, ` : ""}${selDist})`
              });
              addAudit(`Pengajuan layanan ${id} (${s.slug}) dikirim.`);
              addNotification(`Nomor lacak layanan ${id} (${s.category}) berhasil diterbitkan.`, "#tugas", "layanan");
              saveState();
              updateChrome();
              showToast(`Pengajuan ${id} berhasil dikirim.`);
              ui.akunTab = "layanan";
              window.location.hash = "#tugas";
            }
          });
        });
      });
    }
  }

  /* ========================================================================
     VIEW 5: MUSYAWARAH WARGA (#musyawarah & #musyawarah/:id)
     ======================================================================== */
