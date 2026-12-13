"use strict";
  function renderWargaWorkspace(host, u) {
    const activeTab = ["laporan", "layanan", "kegiatan", "draf"].includes(ui.akunTab) ? ui.akunTab : "laporan";
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const myEvents = (state.events || []).filter((ev) => (state.joinedEventIds || []).includes(ev.id));
    const draft = loadDraft();

    host.innerHTML = `
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Aktivitas warga">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "laporan"}" data-tab="laporan">Laporan (${myReports.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "layanan"}" data-tab="layanan">Layanan (${state.serviceTickets.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "kegiatan"}" data-tab="kegiatan">Kerja Bakti (${myEvents.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "draf"}" data-tab="draf">Draf (${draft ? 1 : 0})</button>
        </div>
      </div>
      <div id="warga-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-tab");
        updateChrome();
        renderWargaWorkspace(host, u);
      });
    });

    const body = host.querySelector("#warga-tab-body");
    if (activeTab === "laporan") {
      body.innerHTML =
        myReports.length === 0
          ? `<div class="empty-state"><h2>Belum ada laporan yang dipantau</h2><p>Buat laporan baru atau tekan Ikut Pantau pada titik laporan di peta.</p><a href="#peta" class="btn btn-primary btn-sm">Buka Peta Laporan</a></div>`
          : `<div class="ledger">
              ${myReports
                .map(
                  (r) => `
                  <a href="#laporan/${esc(r.id)}" class="ledger-row" style="align-items:center;">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        ${renderCategoryTag(r.category)}
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">${esc(r.address)} &middot; Pembaruan: ${esc(r.updatedAt)}</div>
                    </div>
                    <span class="prose-link" style="font-size:var(--text-xs);">Periksa</span>
                  </a>
                `
                )
                .join("")}
            </div>`;
    } else if (activeTab === "layanan") {
      body.innerHTML =
        state.serviceTickets.length === 0
          ? `<div class="empty-state"><h2>Belum ada pengajuan layanan digital</h2><p>Ajukan permohonan surat pengantar atau jadwal layanan melalui halaman Layanan Harian.</p><a href="#layanan" class="btn btn-primary btn-sm">Buka Layanan Harian</a></div>`
          : `<div class="ledger">
              ${state.serviceTickets
                .map(
                  (t) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(t.id)}</span>
                        <span class="badge ${t.status === "Selesai" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(t.status)}</span>
                        <span class="tag-subtle tabular">${esc(t.createdAt)}</span>
                      </div>
                      <h2 class="ledger-title">${esc(t.serviceTitle)}</h2>
                      <div class="ledger-sub">${esc(t.note)} &middot; Pelaksana: <strong>${esc(t.agency)}</strong></div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
    } else if (activeTab === "kegiatan") {
      body.innerHTML =
        myEvents.length === 0
          ? `<div class="empty-state"><h2>Belum terdaftar pada kerja bakti</h2><p>Pilih agenda kerja bakti lingkungan terdekat pada halaman Komunitas.</p><a href="#komunitas" class="btn btn-primary btn-sm">Lihat Agenda Kerja Bakti</a></div>`
          : `<div class="ledger">
              ${myEvents
                .map(
                  (ev) => `
                  <div class="ledger-row" style="align-items:center;">
                    <div class="date-stamp">
                      <span class="date-stamp-month">${esc(ev.month)}</span>
                      <span class="date-stamp-day tabular">${esc(ev.day)}</span>
                    </div>
                    <div class="ledger-main">
                      <span class="badge badge-tuntas" style="width:fit-content;">Terdaftar &middot; Grup WA</span>
                      <h2 class="ledger-title">${esc(ev.title)}</h2>
                      <div class="ledger-sub">${esc(ev.location)} &middot; ${esc(ev.time)}</div>
                    </div>
                    ${ev.waGroupUrl ? `<a href="${esc(ev.waGroupUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Buka Grup WA</a>` : ""}
                  </div>
                `
                )
                .join("")}
            </div>`;
    } else {
      body.innerHTML = draft
        ? `<div class="panel panel-pad">
             <h2 style="font-size:var(--text-base); margin-bottom:6px;">${esc(draft.title || "Draf Laporan Tersimpan")}</h2>
             <p style="font-size:var(--text-sm); margin-bottom:12px;">${esc(draft.address)} &middot; ${esc(draft.description || "Belum ada deskripsi")}</p>
             <div style="display:flex; gap:8px;">
               <a href="#lapor" class="btn btn-action btn-sm">Lanjutkan Pengisian</a>
               <button type="button" class="btn btn-danger-outline btn-sm" id="btn-clear-draft">Hapus Draf</button>
             </div>
           </div>`
        : `<div class="empty-state"><h2>Tidak ada draf laporan tersimpan</h2><p>Saat Anda mengisi formulir laporan pada koneksi lambat, isian otomatis diamankan di perangkat ini.</p><a href="#lapor" class="btn btn-action btn-sm">Buat Laporan</a></div>`;
      const clr = body.querySelector("#btn-clear-draft");
      if (clr) {
        clr.addEventListener("click", () => {
          openConfirmModal({
            title: "Hapus draf laporan?",
            subtitle: "Draf yang tersimpan di perangkat ini akan dihapus permanen.",
            detailLabel: "Draf tersimpan",
            detailText: draft.title || draft.description || "Laporan baru",
            confirmLabel: "Ya, Hapus Draf",
            confirmClass: "btn-danger-solid",
            onConfirm: () => {
              clearDraft();
              showToast("Draf offline dihapus.");
              renderWargaWorkspace(host, u);
            }
          });
        });
      }
    }
  }

  function renderKomunitasWorkspace(host, u) {
    const activeTab = ["verifikasi", "tugas"].includes(ui.akunTab) ? ui.akunTab : "verifikasi";
    const needVerify = state.reports.filter((r) => r.status === "diterima");
    const assignedToKomunitas = state.reports.filter(
      (r) => r.assignedTo === "Komunitas Lapangan" && (r.status === "diverifikasi" || r.status === "ditindaklanjuti")
    );

    host.innerHTML = `
      <div class="banner banner-info" style="margin-bottom:16px;">
        <span><strong>Pemisahan Kewenangan Komunitas:</strong> Boleh memverifikasi laporan awal dan menutup Tuntas laporan yang ditugaskan ke Komunitas Lapangan, tetapi <strong>dilarang menutup laporan yang diverifikasi oleh akun yang sama</strong>.</span>
      </div>
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Tugas komunitas lapangan">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "verifikasi"}" data-ktab="verifikasi">Verifikasi (${needVerify.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "tugas"}" data-ktab="tugas">Tugas (${assignedToKomunitas.length})</button>
        </div>
      </div>
      <div id="komunitas-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-ktab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-ktab");
        updateChrome();
        renderKomunitasWorkspace(host, u);
      });
    });

    const body = host.querySelector("#komunitas-tab-body");
    if (activeTab === "verifikasi") {
      body.innerHTML =
        needVerify.length === 0
          ? `<div class="empty-state"><h2>Antrean verifikasi kosong</h2><p>Seluruh laporan berstatus Diterima telah selesai diperiksa.</p><a href="#laporan" class="btn btn-outline btn-sm">Lihat Semua Laporan</a></div>`
          : `<div class="ledger">
              ${needVerify
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        ${renderCategoryTag(r.category)}
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">${esc(r.address)}</div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                        <button type="button" class="btn btn-primary btn-sm" data-k-verify="${esc(r.id)}">Verifikasi</button>
                        <button type="button" class="btn btn-outline btn-sm" data-k-merge="${esc(r.id)}">Gabungkan Duplikat</button>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Buka Detail</a>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-k-verify]").forEach((b) => b.addEventListener("click", () => actionVerifyReport(b.getAttribute("data-k-verify"))));
      body.querySelectorAll("[data-k-merge]").forEach((b) => b.addEventListener("click", () => actionMergeReport(b.getAttribute("data-k-merge"))));
    } else {
      body.innerHTML =
        assignedToKomunitas.length === 0
          ? `<div class="empty-state"><h2>Tidak ada tugas aktif</h2><p>Belum ada laporan berstatus Diverifikasi yang ditugaskan ke Komunitas Lapangan.</p></div>`
          : `<div class="ledger">
              ${assignedToKomunitas
                .map((r) => {
                  const check = canCloseReport(r, u);
                  return `
                    <div class="ledger-row">
                      <div class="ledger-main">
                        <div class="ledger-top">
                          <span class="dossier-code">${esc(r.id)}</span>
                          ${renderStatusBadge(r.status)}
                        </div>
                        <h2 class="ledger-title">${esc(r.title)}</h2>
                        <div class="ledger-sub">${esc(r.address)}</div>
                        <div style="margin-top:8px;">
                          ${
                            check.ok
                              ? `<button type="button" class="btn btn-teal btn-sm" data-k-close="${esc(r.id)}">Unggah Bukti &amp; Tuntas</button>`
                              : `<div class="banner banner-warning" style="font-size:var(--text-xs); padding:8px 10px;"><span>${esc(check.reason)}</span></div>`
                          }
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>`;
      body.querySelectorAll("[data-k-close]").forEach((b) => b.addEventListener("click", () => actionCloseTuntas(b.getAttribute("data-k-close"))));
    }
  }

  function renderPetugasWorkspace(host, u) {
    const activeTab = ["laporan", "layanan"].includes(ui.akunTab) ? ui.akunTab : "laporan";
    const queue = state.reports.filter(
      (r) => r.assignedTo === u.agency && (r.status === "diverifikasi" || r.status === "ditindaklanjuti")
    );
    const agencyTickets = state.serviceTickets.filter((t) => t.agency === u.agency);
    if (!ui.petugasSelectedId || !queue.some((r) => r.id === ui.petugasSelectedId)) {
      ui.petugasSelectedId = queue[0] ? queue[0].id : null;
    }
    const sel = queue.find((r) => r.id === ui.petugasSelectedId);

    host.innerHTML = `
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Ruang tugas petugas dinas">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "laporan"}" data-ptab="laporan">Laporan (${queue.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "layanan"}" data-ptab="layanan">Layanan (${agencyTickets.length})</button>
        </div>
      </div>
      <div id="petugas-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-ptab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-ptab");
        updateChrome();
        renderPetugasWorkspace(host, u);
      });
    });

    const body = host.querySelector("#petugas-tab-body");
    if (activeTab === "layanan") {
      body.innerHTML =
        agencyTickets.length === 0
          ? `<div class="empty-state"><h2>Belum ada pengajuan layanan masuk</h2><p>Permohonan formulir digital untuk ${esc(u.agency)} akan tampil di sini.</p></div>`
          : `<div class="ledger">
              ${agencyTickets
                .map(
                  (t) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(t.id)}</span>
                        <span class="badge ${t.status === "Selesai" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(t.status)}</span>
                        <span class="tag-subtle tabular">${esc(t.createdAt)}</span>
                      </div>
                      <h2 class="ledger-title">${esc(t.serviceTitle)}</h2>
                      <div class="ledger-sub">${esc(t.note)}</div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                        ${t.status === "Diterima" ? `<button type="button" class="btn btn-primary btn-sm" data-svc-step="${esc(t.id)}" data-next="Diproses">Mulai Proses</button>` : ""}
                        ${t.status !== "Selesai" ? `<button type="button" class="btn btn-teal btn-sm" data-svc-step="${esc(t.id)}" data-next="Selesai">Tandai Selesai</button>` : `<span class="tag-subtle">Telah diselesaikan.</span>`}
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-svc-step]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.getAttribute("data-svc-step");
          const next = b.getAttribute("data-next");
          const tk = state.serviceTickets.find((x) => x.id === id);
          if (!tk) return;
          openConfirmModal({
            title: next === "Selesai" ? `Tandai layanan ${id} Selesai?` : `Mulai proses layanan ${id}?`,
            subtitle: "Status pengajuan akan diperbarui dan notifikasi dikirim ke pemohon.",
            detailLabel: id,
            detailText: tk.serviceTitle,
            confirmLabel: next === "Selesai" ? "Ya, Tandai Selesai" : "Ya, Mulai Proses",
            confirmClass: next === "Selesai" ? "btn-teal" : "btn-primary",
            onConfirm: () => {
              tk.status = next;
              addAudit(`Petugas memperbarui layanan ${id} menjadi ${next}.`);
              addNotification(`Pengajuan layanan ${id} (${tk.serviceTitle}) kini berstatus ${next}.`, "#tugas", "layanan");
              saveState();
              updateChrome();
              showToast(`Layanan ${id} diperbarui ke ${next}.`);
              renderPetugasWorkspace(host, u);
            }
          });
        });
      });
      return;
    }

    if (queue.length === 0) {
      body.innerHTML = `<div class="empty-state"><h2>Antrean ${esc(u.agency)} kosong</h2><p>Seluruh laporan terverifikasi untuk dinas ini telah diselesaikan.</p></div>`;
      return;
    }

    body.innerHTML = `
      <div class="grid-12">
        <div class="col-5">
          <div class="ledger">
            ${queue
              .map(
                (r) => `
                <div class="ledger-row is-interactive ${sel && sel.id === r.id ? "is-selected" : ""}" data-p-sel="${esc(r.id)}" tabindex="0" role="button">
                  <div class="ledger-main">
                    <div class="ledger-top">
                      <span class="dossier-code">${esc(r.id)}</span>
                      ${renderStatusBadge(r.status)}
                      ${r.isOverdue ? `<span class="escalate-flag">Lewat [BATAS WAKTU]</span>` : ""}
                    </div>
                    <h2 class="ledger-title" style="font-size:var(--text-sm);">${esc(r.title)}</h2>
                    <div class="ledger-sub">${esc(r.district)} &middot; Pengalihan: ${r.transferCount || 0}/2</div>
                  </div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="col-7">
          ${
            sel
              ? `<article class="panel panel-pad">
                   <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                     <div class="ledger-top">
                       <span class="dossier-code">${esc(sel.id)}</span>
                       ${renderStatusBadge(sel.status)}
                     </div>
                     <a href="#laporan/${esc(sel.id)}" class="prose-link" style="font-size:var(--text-xs);">Buka Halaman Detail</a>
                   </div>
                   <h2 style="margin-bottom:8px;">${esc(sel.title)}</h2>
                   <p style="font-size:var(--text-sm); margin-bottom:10px;">${esc(sel.description)}</p>
                   <p class="tag-subtle" style="margin-bottom:16px;">Titik Lokasi: ${esc(sel.address)} &middot; Riwayat alih dinas: ${sel.transferCount || 0}/2</p>

                   <div style="display:flex; flex-wrap:wrap; gap:8px; border-top:1px solid var(--border-hairline); padding-top:14px;">
                     ${sel.status === "diverifikasi" ? `<button type="button" class="btn btn-primary" id="p-followup">Mulai Tindaklanjuti</button>` : ""}
                     <button type="button" class="btn btn-teal" id="p-close">Unggah Bukti &amp; Tuntas</button>
                     <button type="button" class="btn btn-outline" id="p-transfer">Alihkan Dinas (${sel.transferCount || 0}/2)</button>
                   </div>
                 </article>`
              : ""
          }
        </div>
      </div>
    `;

    body.querySelectorAll("[data-p-sel]").forEach((el) => {
      const pick = () => {
        ui.petugasSelectedId = el.getAttribute("data-p-sel");
        renderPetugasWorkspace(host, u);
      };
      el.addEventListener("click", pick);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick();
        }
      });
    });
    const fBtn = body.querySelector("#p-followup");
    if (fBtn && sel) fBtn.addEventListener("click", () => actionStartFollowUp(sel.id));
    const cBtn = body.querySelector("#p-close");
    if (cBtn && sel) cBtn.addEventListener("click", () => actionCloseTuntas(sel.id));
    const tBtn = body.querySelector("#p-transfer");
    if (tBtn && sel) tBtn.addEventListener("click", () => actionTransferReport(sel.id));
  }

  function renderAdminWorkspace(host, u) {
    const activeTab = ["eskalasi", "banding", "duplikat", "musyawarah", "rbac", "audit"].includes(ui.akunTab) ? ui.akunTab : "eskalasi";
    const escalated = state.reports.filter((r) => r.isOverdue || r.escalatedToAdmin);
    const appeals = state.reports.filter((r) => r.status === "ditolak" && r.appealStatus === "pending");
    const merged = state.reports.filter((r) => r.status === "digabung");
    const flaggedTopics = state.discussions.filter((d) => d.flagged && !d.hiddenByModerator);

    host.innerHTML = `
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Moderasi dan tata kelola admin">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "eskalasi"}" data-atab="eskalasi">Eskalasi (${escalated.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "banding"}" data-atab="banding">Banding (${appeals.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "duplikat"}" data-atab="duplikat">Digabung (${merged.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "musyawarah"}" data-atab="musyawarah">Moderasi (${flaggedTopics.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "rbac"}" data-atab="rbac">RBAC</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "audit"}" data-atab="audit">Audit (${state.auditLog.length})</button>
        </div>
      </div>
      <div id="admin-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-atab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-atab");
        updateChrome();
        renderAdminWorkspace(host, u);
      });
    });

    const body = host.querySelector("#admin-tab-body");
    if (activeTab === "eskalasi") {
      body.innerHTML =
        escalated.length === 0
          ? `<div class="empty-state"><h2>Tidak ada eskalasi aktif</h2><p>Seluruh laporan berjalan dalam batas waktu dan batas pengalihan dinas.</p><a href="#laporan" class="btn btn-outline btn-sm">Pantau Daftar Laporan</a></div>`
          : `<div class="ledger">
              ${escalated
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        <span class="escalate-flag">Eskalasi Admin</span>
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">Penanggung jawab: ${esc(r.assignedTo)} &middot; Pengalihan: ${r.transferCount || 0}/2</div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                        ${r.status === "diterima" ? `<button type="button" class="btn btn-primary btn-sm" data-a-verify="${esc(r.id)}">Verifikasi Sekarang</button>` : ""}
                        <button type="button" class="btn btn-outline btn-sm" data-a-resolve-esc="${esc(r.id)}">Tandai Eskalasi Selesai</button>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Buka Detail</a>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-a-verify]").forEach((b) => b.addEventListener("click", () => actionVerifyReport(b.getAttribute("data-a-verify"))));
      body.querySelectorAll("[data-a-resolve-esc]").forEach((b) =>
        b.addEventListener("click", () => {
          const r = findReport(b.getAttribute("data-a-resolve-esc"));
          if (!r) return;
          openConfirmModal({
            title: `Selesaikan Eskalasi ${r.id}?`,
            subtitle: "Penandaan eskalasi akan dihapus dari antrean Admin setelah Anda menuliskan catatan tindak lanjut.",
            detailLabel: `${r.id} · ${r.assignedTo}`,
            detailText: r.title,
            confirmLabel: "Ya, Selesaikan Eskalasi",
            confirmClass: "btn-primary",
            requireReason: true,
            reasonLabel: "Catatan Penyelesaian Eskalasi (Wajib)",
            reasonPlaceholder: "Contoh: Sudah dikonfirmasi ke kepala seksi dinas terkait, jadwal perbaikan disepakati.",
            onConfirm: (note) => {
              r.isOverdue = false;
              r.escalatedToAdmin = false;
              r.updatedAt = nowLabel();
              r.timeline.push({
                at: r.updatedAt,
                status: r.status,
                actor: u.name,
                note: `Eskalasi diselesaikan Admin: ${note}`
              });
              addAudit(`Admin menyelesaikan eskalasi ${r.id}: ${note}`);
              saveState();
              showToast(`Eskalasi ${r.id} diselesaikan.`);
              renderRoute();
            }
          });
        })
      );
    } else if (activeTab === "banding") {
      body.innerHTML =
        appeals.length === 0
          ? `<div class="empty-state"><h2>Tidak ada antrean banding</h2><p>Banding 1x dari pelapor atas laporan berstatus Ditolak akan masuk ke antrean ini.</p><a href="#laporan" class="btn btn-outline btn-sm">Periksa Daftar Laporan</a></div>`
          : `<div class="ledger">
              ${appeals
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <span class="dossier-code" style="width:fit-content;">${esc(r.id)}</span>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <p style="font-size:var(--text-xs);"><strong>Alasan Penolakan Awal:</strong> ${esc(r.rejectReason)}</p>
                      <p style="font-size:var(--text-xs);"><strong>Alasan Banding Pelapor:</strong> ${esc(r.appealReason)}</p>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                        <button type="button" class="btn btn-teal btn-sm" data-app-ok="${esc(r.id)}">Terima Banding (Kembali ke Diterima)</button>
                        <button type="button" class="btn btn-danger-outline btn-sm" data-app-no="${esc(r.id)}">Tolak Banding (Final)</button>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-app-ok]").forEach((b) => b.addEventListener("click", () => actionReviewAppeal(b.getAttribute("data-app-ok"), true)));
      body.querySelectorAll("[data-app-no]").forEach((b) => b.addEventListener("click", () => actionReviewAppeal(b.getAttribute("data-app-no"), false)));
    } else if (activeTab === "duplikat") {
      body.innerHTML =
        merged.length === 0
          ? `<div class="empty-state"><h2>Tidak ada laporan berstatus Digabung</h2><p>Laporan duplikat yang digabungkan dapat dipisahkan kembali dari tab ini.</p><a href="#laporan" class="btn btn-outline btn-sm">Buka Daftar Laporan</a></div>`
          : `<div class="ledger">
              ${merged
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        <span class="tag-subtle">Induk: <strong>${esc(r.mergedInto)}</strong></span>
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">Status sebelum digabung: ${esc(r.previousStatus || "diterima")}</div>
                      <div style="display:flex; gap:8px; margin-top:8px;">
                        <button type="button" class="btn btn-outline btn-sm" data-a-unmerge="${esc(r.id)}">Pisahkan Laporan</button>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Buka Detail</a>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-a-unmerge]").forEach((b) => b.addEventListener("click", () => actionUnmergeReport(b.getAttribute("data-a-unmerge"))));
    } else if (activeTab === "musyawarah") {
      body.innerHTML =
        flaggedTopics.length === 0
          ? `<div class="empty-state"><h2>Tidak ada konten Forum Warga yang dilaporkan</h2><p>Topik warga yang ditandai lewat tombol Laporkan akan diperiksa di sini.</p><a href="#musyawarah" class="btn btn-outline btn-sm">Buka Forum Warga</a></div>`
          : `<div class="ledger">
              ${flaggedTopics
                .map(
                  (d) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <span class="dossier-code" style="width:fit-content;">${esc(d.id)}</span>
                      <h2 class="ledger-title">${esc(d.title)}</h2>
                      <p style="font-size:var(--text-sm);">${esc(d.body)}</p>
                      ${
                        d.flagReason
                          ? `<div style="margin-top:6px; padding:8px 10px; background:#FEF2F2; border:1px solid #FECACA; border-radius:6px; font-size:var(--text-xs); color:#991B1B;"><strong>Alasan Pelaporan:</strong> ${esc(d.flagReason)}${d.flagDetail ? ` &mdash; ${esc(d.flagDetail)}` : ""}</div>`
                          : ""
                      }
                      <div style="display:flex; gap:8px; margin-top:8px;">
                        <button type="button" class="btn btn-outline btn-sm" data-mod-keep="${esc(d.id)}">Pertahankan Tayang</button>
                        <button type="button" class="btn btn-danger-outline btn-sm" data-mod-hide="${esc(d.id)}">Sembunyikan Topik</button>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-mod-keep]").forEach((b) =>
        b.addEventListener("click", () => {
          const t = state.discussions.find((x) => x.id === b.getAttribute("data-mod-keep"));
          if (!t) return;
          openConfirmModal({
            title: `Pertahankan Topik ${t.id}?`,
            subtitle: "Penandaan laporan akan dicabut dan topik tetap tayang di Forum Warga.",
            detailLabel: t.id,
            detailText: t.title,
            confirmLabel: "Ya, Pertahankan",
            confirmClass: "btn-primary",
            onConfirm: () => {
              t.flagged = false;
              addAudit(`Moderator mempertahankan topik ${t.id}.`);
              saveState();
              showToast("Topik dipertahankan.");
              renderRoute();
            }
          });
        })
      );
      body.querySelectorAll("[data-mod-hide]").forEach((b) =>
        b.addEventListener("click", () => {
          const t = state.discussions.find((x) => x.id === b.getAttribute("data-mod-hide"));
          if (!t) return;
          openConfirmModal({
            title: `Sembunyikan Topik ${t.id}?`,
            subtitle: "Topik tidak akan tampil lagi di Forum Warga publik.",
            detailLabel: t.id,
            detailText: t.title,
            confirmLabel: "Ya, Sembunyikan",
            confirmClass: "btn-danger-solid",
            requireReason: true,
            reasonLabel: "Alasan Penyembunyian (Wajib)",
            reasonPlaceholder: "Contoh: Terbukti melanggar aturan Forum Warga (spam / data pribadi).",
            onConfirm: (note) => {
              t.hiddenByModerator = true;
              addAudit(`Moderator menyembunyikan topik ${t.id}: ${note}`);
              saveState();
              showToast("Topik disembunyikan.");
              renderRoute();
            }
          });
        })
      );
    } else if (activeTab === "rbac") {
      const matrix = getRbacMatrix();
      const roleLabels = { guest: "Tamu", warga: "Warga", komunitas: "Komunitas", petugas: "Petugas", admin: "Admin" };
      const roleKeys = ["guest", "warga", "komunitas", "petugas", "admin"];

      const renderRbacCell = (row, rKey) => {
        const val = row[rKey] || "Tidak";
        const isLocked = Array.isArray(row.lockedRoles) && row.lockedRoles.includes(rKey);
        let inner = "";
        let cls = "is-no";
        if (val === "Ya") {
          cls = "is-yes";
          inner = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Ya</span>`;
        } else if (val === "Tidak") {
          cls = "is-no";
          inner = `<span aria-hidden="true">&mdash;</span><span>Tidak</span>`;
        } else {
          cls = "is-cond";
          const label = val === "OTP" ? "Perlu OTP" : val;
          inner = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 1.5"/></svg><span>${esc(label)}</span>`;
        }
        if (isLocked) {
          return `<span class="rbac-cell ${cls} is-locked" title="Terkunci sistem agar akses inti tidak rusak">${inner}</span>`;
        }
        return `<button type="button" class="rbac-cell rbac-edit-btn ${cls}" data-rbac-key="${esc(row.key)}" data-rbac-role="${rKey}" title="Klik untuk mengubah izin ${esc(roleLabels[rKey])}">${inner}</button>`;
      };

      const grouped = [];
      let lastGrp = "";
      matrix.forEach((row) => {
        if (row.group && row.group !== lastGrp) {
          grouped.push(`<tr class="rbac-group-row"><td colspan="6">${esc(row.group)}</td></tr>`);
          lastGrp = row.group;
        }
        grouped.push(`
          <tr>
            <td class="rbac-cap">${esc(row.capability)}</td>
            ${roleKeys.map((rk) => `<td class="rbac-val">${renderRbacCell(row, rk)}</td>`).join("")}
          </tr>
        `);
      });

      body.innerHTML = `
        <section class="rbac-panel">
          <div class="rbac-head">
            <div>
              <h2>Matriks Kewenangan Peran (RBAC)</h2>
              <p>Klik sel izin untuk mengubah hak akses peran secara langsung (selalu dengan konfirmasi &amp; tercatat di Jejak Audit).</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:12px;">
              <div class="rbac-legend" aria-label="Legenda simbol">
                <span class="rbac-cell is-yes"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Diizinkan</span></span>
                <span class="rbac-cell is-cond"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 1.5"/></svg><span>Bersyarat</span></span>
                <span class="rbac-cell is-no"><span aria-hidden="true">&mdash;</span><span>Tidak</span></span>
              </div>
              <button type="button" class="btn btn-outline btn-sm" id="btn-rbac-reset">Reset Default</button>
            </div>
          </div>

          <div class="ops-table-wrap" tabindex="0" role="region" aria-label="Tabel matriks kewenangan peran CIVORA">
            <table class="ops-table rbac-table">
              <thead>
                <tr>
                  <th class="rbac-col-cap">Kewenangan Operasi</th>
                  <th class="rbac-col-role">Tamu</th>
                  <th class="rbac-col-role">Warga</th>
                  <th class="rbac-col-role">Komunitas</th>
                  <th class="rbac-col-role">Petugas</th>
                  <th class="rbac-col-role">Admin</th>
                </tr>
              </thead>
              <tbody>${grouped.join("")}</tbody>
            </table>
          </div>

          <div class="rbac-notes">
            <div><strong>* Petugas Dinas (Opsi B):</strong> Hanya boleh menggabungkan duplikat apabila kedua laporan berada pada <em>dinas dan kecamatan yang sama</em> dengan alasan tertulis wajib. Aksi <em>Pisahkan (Unmerge)</em> tetap khusus Admin.</div>
            <div><strong>** Komunitas Lapangan (SoD):</strong> Hanya boleh menutup <em>Tuntas</em> laporan yang ditugaskan kepadanya, dan <em>dilarang</em> menutup laporan yang diverifikasi oleh akun yang sama.</div>
          </div>
        </section>
      `;

      body.querySelectorAll("[data-rbac-key]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const capKey = btn.getAttribute("data-rbac-key");
          const rKey = btn.getAttribute("data-rbac-role");
          const row = getRbacMatrix().find((x) => x.key === capKey);
          if (!row) return;
          const currentVal = row[rKey] || "Tidak";
          const options = rKey === "guest" && capKey === "create_report"
            ? ["OTP", "Tidak"]
            : capKey === "merge_duplicate" && rKey === "petugas"
            ? ["Terbatas*", "Ya", "Tidak"]
            : capKey === "close_tuntas" && rKey === "komunitas"
            ? ["Terbatas**", "Tidak"]
            : ["Ya", "Tidak"];

          openModal(
            `Ubah Izin RBAC: ${roleLabels[rKey]}`,
            row.capability,
            `
              <form id="rbac-edit-form" class="field" style="gap:12px;" novalidate>
                <div class="field">
                  <label class="field-label" for="rbac-new-val">Status Kewenangan untuk ${esc(roleLabels[rKey])}</label>
                  <select class="select" id="rbac-new-val">
                    ${options.map((o) => `<option value="${esc(o)}" ${o === currentVal ? "selected" : ""}>${esc(o === "OTP" ? "Perlu OTP" : o)}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label class="field-label" for="rbac-reason">Alasan Perubahan Kewenangan (Wajib)</label>
                  <textarea class="textarea" id="rbac-reason" required maxlength="240" style="min-height:76px;" placeholder="Contoh: Penyesuaian kebijakan operasional triwulan ini."></textarea>
                  <span class="field-error" id="rbac-err" hidden></span>
                </div>
                <div style="display:flex; gap:8px; justify-content:flex-end; border-top:1px solid var(--border-hairline); padding-top:10px;">
                  <button type="button" class="btn btn-outline" id="rbac-cancel">Batal</button>
                  <button type="submit" class="btn btn-primary">Simpan Perubahan RBAC</button>
                </div>
              </form>
            `,
            (root) => {
              root.querySelector("#rbac-cancel").addEventListener("click", closeModal);
              root.querySelector("#rbac-edit-form").addEventListener("submit", (e) => {
                e.preventDefault();
                const nextVal = root.querySelector("#rbac-new-val").value;
                const reason = (root.querySelector("#rbac-reason").value || "").trim();
                const err = root.querySelector("#rbac-err");
                if (reason.length < 5) {
                  err.textContent = "Tuliskan alasan perubahan minimal 5 karakter.";
                  err.hidden = false;
                  return;
                }
                row[rKey] = nextVal;
                addAudit(`Admin mengubah RBAC [${roleLabels[rKey]}] "${row.capability}": ${currentVal} -> ${nextVal}. Alasan: ${reason}`);
                saveState();
                closeModal();
                showToast(`RBAC ${roleLabels[rKey]} diperbarui menjadi ${nextVal}.`);
                renderRoute();
              });
            }
          );
        });
      });

      const resetBtn = body.querySelector("#btn-rbac-reset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          openConfirmModal({
            title: "Kembalikan Matriks RBAC ke Default?",
            subtitle: "Seluruh perubahan hak akses kustom akan dikembalikan ke standar awal CIVORA.",
            confirmLabel: "Ya, Reset Default",
            confirmClass: "btn-danger-solid",
            onConfirm: () => {
              state.rbacMatrix = JSON.parse(JSON.stringify(DATA.RBAC_MATRIX));
              addAudit("Admin mengembalikan Matriks RBAC ke konfigurasi default.");
              saveState();
              showToast("Matriks RBAC dikembalikan ke default.");
              renderRoute();
            }
          });
        });
      }
    } else {
      body.innerHTML = `<div class="panel panel-pad"><ol class="timeline">${state.auditLog
        .map(
          (item) => `
          <li class="timeline-item">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div style="font-size:var(--text-xs);"><strong>${esc(item.actor)}</strong> &middot; <span class="tag-subtle tabular">${esc(item.at)}</span></div>
            <p style="font-size:var(--text-sm);">${esc(item.action)}</p>
          </li>
        `
        )
        .join("")}</ol></div>`;
    }
  }

  /* ---------- Global Bindings & Initial Boot ---------- */
  const roleTrigger = document.getElementById("role-trigger-btn");
  if (roleTrigger) roleTrigger.addEventListener("click", () => { window.location.hash = "#akun"; });

  const globalSearchBtn = document.getElementById("global-search-btn");
  const mobileSearchBtn = document.getElementById("mobile-search-btn");
  if (globalSearchBtn) globalSearchBtn.addEventListener("click", openGlobalSearchModal);
  if (mobileSearchBtn) mobileSearchBtn.addEventListener("click", openGlobalSearchModal);

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openGlobalSearchModal();
    }
  });

  const sidebarOpenBtn = document.getElementById("sidebar-open-btn");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarOpenBtn) {
    sidebarOpenBtn.addEventListener("click", () => {
      const sb = document.getElementById("portal-sidebar");
      if (sb) sb.classList.add("is-open");
      if (sidebarBackdrop) sidebarBackdrop.hidden = false;
      sidebarOpenBtn.setAttribute("aria-expanded", "true");
    });
  }
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeMobileSidebar);
