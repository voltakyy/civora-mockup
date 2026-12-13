"use strict";
  function renderReportDetailView(main, reportId) {
    const r = findReport(reportId);
    if (!r) {
      main.innerHTML = `
        <div class="container">
          <div class="empty-state">
            <h1>Laporan tidak ditemukan</h1>
            <p>Kode laporan yang diminta tidak tercatat pada sesi aktif.</p>
            <a href="#peta" class="btn btn-primary">Kembali ke Peta</a>
          </div>
        </div>
      `;
      return;
    }

    const u = getUser();
    const isFollowed = state.followedIds.includes(r.id);
    const relatedTopic = state.discussions.find((d) => d.linkedReportId === r.id && !d.hiddenByModerator);
    const relatedEvent = (state.events || []).find((ev) => ev.linkedReportId === r.id);
    const mergedChildren = state.reports.filter((x) => x.mergedInto === r.id && x.status === "digabung");
    const closeCheck = canCloseReport(r, u);
    const timelineFilter = ui.detailTimelineFilter || "all";

    const statusMeta = DATA.STATUS_META[r.status] || DATA.STATUS_META.diterima;
    const stepIdx = r.status === "diterima" ? 1 : (r.status === "diverifikasi" || r.status === "dialihkan" || r.status === "dibuka_kembali") ? 2 : r.status === "ditindaklanjuti" ? 3 : r.status === "tuntas" ? 4 : 1;
    const isExc = ["ditolak", "digabung", "dialihkan", "dibuka_kembali"].includes(r.status);
    const steps = ["Diterima", "Diverifikasi", "Ditindaklanjuti", "Tuntas"];

    const filteredTimeline = timelineFilter === "all"
      ? r.timeline
      : timelineFilter === "status"
      ? r.timeline.filter((ev) => ["diterima", "diverifikasi", "ditindaklanjuti", "tuntas", "ditolak", "digabung", "dialihkan", "dibuka_kembali"].includes(ev.status))
      : r.timeline.filter((ev) => (ev.note || "").length > 0);

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" class="detail-breadcrumb">
          <div class="detail-crumb-links">
            <a href="#dashboard" class="btn btn-outline btn-sm">&larr; Kembali</a>
            <a href="#peta" class="prose-link">Peta</a>
            <span aria-hidden="true">/</span>
            <a href="#laporan" class="prose-link">Daftar Laporan</a>
            <span aria-hidden="true">/</span>
            <span class="dossier-code">${esc(r.id)}</span>
          </div>
          <div style="display:flex; align-items:center; gap:var(--s-2); flex-wrap:wrap;">
            <span class="tag-subtle tabular">Pembaruan: ${esc(r.updatedAt)}</span>
            <button type="button" class="btn btn-outline btn-sm" id="btn-copy-code">Salin Kode</button>
          </div>
        </nav>

        ${
          r.escalatedToAdmin
            ? `<div class="banner banner-danger" style="margin-bottom:var(--s-4);">
                 <div><strong>Eskalasi Admin Aktif:</strong> Laporan melewati <code>[BATAS WAKTU]</code> atau batas pengalihan 2x dan ditandai di antrean Admin.</div>
               </div>`
            : ""
        }

        ${
          r.status === "digabung" && r.mergedInto
            ? `<div class="banner banner-info" style="margin-bottom:var(--s-4);">
                 <div>
                   <strong>Laporan Digabung ke Induk ${esc(r.mergedInto)}:</strong>
                   Seluruh pembaruan penanganan dan foto bukti dipusatkan pada laporan induk.
                 </div>
                 <div style="display:flex; gap:var(--s-2); flex-wrap:wrap;">
                   <a href="#laporan/${esc(r.mergedInto)}" class="btn btn-primary btn-sm">Buka ${esc(r.mergedInto)}</a>
                   ${u.role === "admin" ? `<button type="button" class="btn btn-outline btn-sm" id="btn-unmerge">Pisahkan</button>` : ""}
                 </div>
               </div>`
            : ""
        }

        ${
          r.status === "ditolak"
            ? `<div class="banner banner-danger" style="margin-bottom:var(--s-4);">
                 <div>
                   <strong>Alasan Penolakan:</strong> ${esc(r.rejectReason || "Tidak memenuhi ketentuan layanan.")}
                   ${r.appealStatus === "pending" ? `<div style="margin-top:var(--s-1);">Status Banding: Menunggu keputusan Admin.</div>` : ""}
                   ${r.appealStatus === "rejected" ? `<div style="margin-top:var(--s-1);">Status Banding: Ditolak (Final).</div>` : ""}
                 </div>
                 ${
                   r.appealStatus === "none" && (u.role === "warga" || u.role === "guest")
                     ? `<button type="button" class="btn btn-outline btn-sm" id="btn-appeal">Ajukan Banding (1x)</button>`
                     : ""
                 }
               </div>`
            : ""
        }

        <!-- 4-Stage Progress Stepper Banner -->
        <section class="panel dossier-stepper-card" aria-label="Tahap penanganan laporan">
          <div class="dossier-stepper-grid">
            ${steps.map((lbl, idx) => {
              const n = idx + 1;
              const cls = n < stepIdx ? "is-done" : n === stepIdx ? (r.status === "tuntas" ? "is-tuntas" : isExc ? "is-warn" : "is-now") : "";
              return `<div class="dossier-step ${cls}"><span class="dossier-step-dot tabular">${n < stepIdx || r.status === "tuntas" ? "&#10003;" : n}</span><span class="dossier-step-lbl">${lbl}</span></div>`;
            }).join("")}
          </div>
          <p class="dossier-step-hint"><strong>${esc(statusMeta.label)}:</strong> ${esc(statusMeta.hint || "Pembaruan tercatat terbuka.")}</p>
        </section>

        <div class="grid-12">
          <div class="col-8" style="display:flex; flex-direction:column; gap:var(--s-4);">
            <!-- Dossier Summary & 6-Cell Metadata -->
            <article class="panel panel-pad">
              <div class="ledger-top" style="margin-bottom:var(--s-3);">
                ${renderStatusBadge(r.status)}
                ${r.urgency === "kritis" ? `<span class="escalate-flag">Urgensi: Kritis</span>` : r.urgency === "tinggi" ? `<span class="badge badge-ditindaklanjuti">Urgensi: Tinggi</span>` : `<span class="tag-subtle">Urgensi: Normal</span>`}
                ${renderCategoryTag(r.category)}
              </div>
              <h1 style="margin-bottom:var(--s-3);">${esc(r.title)}</h1>
              <p style="margin-bottom:var(--s-4); color:var(--ink-700);">${esc(r.description)}</p>
              <dl class="dossier-meta-grid">
                <div><dt>Pihak Berwenang</dt><dd>${esc(r.assignedTo)}</dd></div>
                <div><dt>Identitas Pelapor</dt><dd>${esc(r.reporterPublicLabel)}</dd></div>
                <div><dt>Tanggal Masuk</dt><dd class="tabular">${esc(r.createdAt || r.updatedAt)}</dd></div>
                <div><dt>Riwayat Pengalihan</dt><dd class="tabular">${r.transferCount || 0} dari maks. 2 kali</dd></div>
                <div><dt>Batas Waktu</dt><dd>${r.isOverdue || r.escalatedToAdmin ? `<span class="escalate-flag">Melewati [BATAS WAKTU]</span>` : "[BATAS WAKTU]"}</dd></div>
                <div><dt>Pemantau Warga</dt><dd class="tabular">${r.followers} warga</dd></div>
              </dl>
            </article>

            <!-- Evidence Gallery / Before-After Slider + Lightbox -->
            <section class="panel" aria-label="Dokumentasi foto bukti">
              <div class="panel-head">
                <h2 class="panel-title">Dokumentasi &amp; Bukti Terbuka</h2>
                <div style="display:flex; align-items:center; gap:var(--s-2);">
                  <span class="tag-subtle">EXIF dihapus otomatis</span>
                  ${(r.afterPhoto || r.beforePhoto) ? `<button type="button" class="btn btn-outline btn-sm" id="btn-lightbox">Lihat Penuh</button>` : ""}
                </div>
              </div>
              <div class="panel-pad">
                ${
                  r.beforePhoto && r.afterPhoto
                    ? `
                      <div class="compare-box" id="compare-box">
                        <img src="${esc(r.afterPhoto)}" alt="Kondisi sesudah penanganan ${esc(r.id)}" width="760" height="475" fetchpriority="high" />
                        <div class="compare-before" id="compare-before" style="clip-path: inset(0 50% 0 0);">
                          <img src="${esc(r.beforePhoto)}" alt="Kondisi sebelum penanganan ${esc(r.id)}" width="760" height="475" />
                        </div>
                        <div class="compare-divider" id="compare-divider" style="left:50%;">
                          <div class="compare-knob" aria-hidden="true">&harr;</div>
                        </div>
                        <span class="compare-label compare-label-left">Sebelum</span>
                        <span class="compare-label compare-label-right">Sesudah (Tuntas)</span>
                        <input type="range" min="5" max="95" value="50" class="compare-range" id="compare-range" aria-label="Geser perbandingan foto sebelum dan sesudah" />
                      </div>
                      <p class="field-hint" style="margin-top:var(--s-2);">Geser pembatas tengah dengan kursor, sentuhan, atau tombol panah keyboard.</p>
                    `
                    : r.beforePhoto
                    ? `
                      <div class="dossier-single-photo">
                        <img src="${esc(r.beforePhoto)}" alt="Foto kondisi laporan ${esc(r.id)}" width="760" height="475" fetchpriority="high" />
                      </div>
                    `
                    : `<div class="empty-state"><p>Laporan ini dikirim tanpa lampiran foto lapangan.</p></div>`
                }
              </div>
            </section>

            <!-- Related Records (Duplicates, Forum, Work Event) -->
            ${(mergedChildren.length || relatedTopic || relatedEvent) ? `
              <section class="panel" aria-label="Laporan dan agenda terkait">
                <div class="panel-head"><h2 class="panel-title">Tautan Terkait</h2></div>
                <div class="ledger ledger-inside">
                  ${mergedChildren.map((ch) => `
                    <a href="#laporan/${esc(ch.id)}" class="ledger-row">
                      <div class="ledger-main">
                        <div class="ledger-top"><span class="dossier-code">${esc(ch.id)}</span><span class="badge badge-digabung">Duplikat Digabung</span></div>
                        <div class="ledger-title" style="font-size:var(--text-sm);">${esc(ch.title)}</div>
                      </div>
                    </a>
                  `).join("")}
                  ${relatedTopic ? `
                    <a href="#musyawarah/${esc(relatedTopic.id)}" class="ledger-row">
                      <div class="ledger-main">
                        <div class="ledger-top"><span class="badge badge-diverifikasi">Forum Warga</span><span class="tag-subtle tabular">${relatedTopic.comments.length} tanggapan</span></div>
                        <div class="ledger-title" style="font-size:var(--text-sm);">${esc(relatedTopic.title)}</div>
                      </div>
                    </a>
                  ` : ""}
                  ${relatedEvent ? `
                    <a href="#komunitas" class="ledger-row">
                      <div class="ledger-main">
                        <div class="ledger-top"><span class="badge badge-tuntas">Kerja Bakti</span><span class="tag-subtle tabular">${esc(relatedEvent.day)} ${esc(relatedEvent.month)}</span></div>
                        <div class="ledger-title" style="font-size:var(--text-sm);">${esc(relatedEvent.title)}</div>
                      </div>
                    </a>
                  ` : ""}
                </div>
              </section>
            ` : ""}

            <!-- Chronological Filterable Audit Timeline -->
            <section class="panel" aria-label="Linimasa penanganan">
              <div class="panel-head">
                <h2 class="panel-title">Jejak Audit &amp; Riwayat Status (${r.timeline.length})</h2>
                <div class="chip-group" role="group" aria-label="Filter riwayat">
                  <button type="button" class="chip-btn ${timelineFilter === "all" ? "is-active" : ""}" data-tl-filter="all">Semua</button>
                  <button type="button" class="chip-btn ${timelineFilter === "status" ? "is-active" : ""}" data-tl-filter="status">Status</button>
                </div>
              </div>
              <div class="panel-pad">
                <ol class="timeline">
                  ${filteredTimeline.map((ev) => {
                    const meta = DATA.STATUS_META[ev.status] || DATA.STATUS_META.diterima;
                    return `
                      <li class="timeline-item">
                        <span class="timeline-dot ${meta.dotClass}" aria-hidden="true"></span>
                        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:var(--s-2); margin-bottom:var(--s-1);">
                          <strong style="font-size:var(--text-sm);">${esc(meta.label)}</strong>
                          <span class="tag-subtle tabular">${esc(ev.at)}</span>
                        </div>
                        <p style="font-size:var(--text-sm); margin-bottom:var(--s-1);">${esc(ev.note)}</p>
                        <span class="tag-subtle">Pelaksana: ${esc(ev.actor)}</span>
                      </li>
                    `;
                  }).join("")}
                </ol>
              </div>
            </section>
          </div>

          <aside class="col-4 sticky-col" style="display:flex; flex-direction:column; gap:var(--s-4);">
            <section class="panel">
              <div class="panel-head">
                <h2 class="panel-title">Lokasi Laporan</h2>
                <span class="tag-subtle">${esc(r.district)}</span>
              </div>
              <div style="height:200px; border-bottom:1px solid var(--border);">
                <div id="detail-map"></div>
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:var(--s-2);">
                <p style="font-size:var(--text-xs); color:var(--ink-700); margin-bottom:var(--s-1);">${esc(r.address)}</p>
                <a href="#peta" class="btn btn-outline btn-block">Buka di Peta Penuh</a>
                ${
                  u.role === "warga" || u.role === "guest"
                    ? `<button type="button" class="btn ${isFollowed ? "btn-teal" : "btn-outline"} btn-block" id="btn-follow">
                         ${isFollowed ? `&#10003; Dipantau (${r.followers} warga)` : `Ikut Pantau (${r.followers} warga)`}
                       </button>`
                    : `<div class="tag-subtle" style="text-align:center; padding:6px 8px; background:var(--surface-panel); border-radius:6px;">${r.followers} warga memantau laporan ini</div>`
                }
                ${
                  r.status === "tuntas" && (u.role === "warga" || u.role === "guest")
                    ? `<button type="button" class="btn btn-danger-outline btn-block" id="btn-dispute">Belum Selesai? Sanggah</button>
                       <span class="field-hint" style="text-align:center;">Batas sanggah: ${esc(r.disputeWindowLabel || "[BATAS SANGGAH]")}</span>`
                    : ""
                }
                ${
                  relatedTopic
                    ? `<a href="#musyawarah/${esc(relatedTopic.id)}" class="btn btn-ghost btn-block">Diskusi Forum Warga (${relatedTopic.comments.length})</a>`
                    : `<a href="#musyawarah" class="btn btn-ghost btn-block">Bahas di Forum Warga</a>`
                }
              </div>
            </section>

            ${renderContextualRoleActions(r, u, closeCheck)}
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("detail-map", [r.lat, r.lng], 15, "standard");
    if (map) window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) }).addTo(map);

    const range = document.getElementById("compare-range");
    if (range) {
      range.addEventListener("input", () => {
        const val = Number(range.value);
        const before = document.getElementById("compare-before");
        const divider = document.getElementById("compare-divider");
        if (before) before.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
        if (divider) divider.style.left = `${val}%`;
      });
    }

    const copyBtn = document.getElementById("btn-copy-code");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        try { navigator.clipboard.writeText(r.id); } catch (_) {}
        showToast(`Kode ${r.id} disalin.`, "success");
      });
    }

    const lbBtn = document.getElementById("btn-lightbox");
    if (lbBtn) {
      lbBtn.addEventListener("click", () => {
        const imgs = [];
        if (r.beforePhoto) imgs.push({ src: r.beforePhoto, cap: "Foto Sebelum / Laporan Awal" });
        if (r.afterPhoto) imgs.push({ src: r.afterPhoto, cap: "Foto Sesudah Penanganan (Tuntas)" });
        openModal(
          `Dokumentasi ${r.id}`,
          "Metadata lokasi EXIF telah dihapus otomatis demi privasi pelapor.",
          `<div style="display:grid; gap:var(--s-4);">
            ${imgs.map((im) => `<figure style="margin:0;"><img src="${esc(im.src)}" alt="${esc(im.cap)}" style="width:100%; border-radius:var(--r-sm); display:block;" /><figcaption class="tag-subtle" style="margin-top:var(--s-1);">${esc(im.cap)}</figcaption></figure>`).join("")}
            <button type="button" class="btn btn-outline btn-block" id="lb-close">Tutup Pratinjau</button>
          </div>`,
          (root) => { root.querySelector("#lb-close").addEventListener("click", closeModal); }
        );
      });
    }

    main.querySelectorAll("[data-tl-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.detailTimelineFilter = btn.getAttribute("data-tl-filter");
        renderReportDetailView(main, reportId);
      });
    });

    const followBtn = document.getElementById("btn-follow");
    if (followBtn) followBtn.addEventListener("click", () => {
      const already = state.followedIds.includes(r.id);
      openModal(
        already ? "Berhenti memantau laporan?" : "Ikut pantau laporan ini?",
        `${r.id} · ${r.district}`,
        `
          <div class="field" style="gap:12px;">
            <p style="font-size:var(--text-sm); color:var(--ink-700); margin:0;">
              ${
                already
                  ? "Anda tidak akan lagi menerima notifikasi perubahan status untuk laporan ini."
                  : "Anda akan menerima notifikasi saat status laporan ini diperbarui atau ditandai Tuntas."
              }
            </p>
            <div style="background:var(--surface-panel); border:1px solid var(--border); border-radius:6px; padding:10px 12px; font-size:var(--text-xs);">
              <strong style="display:block; color:var(--ink-900); margin-bottom:2px;">${esc(r.id)}</strong>
              <span style="color:var(--ink-700);">${esc(r.title)}</span>
            </div>
            <div style="display:flex; gap:8px; justify-content:flex-end; border-top:1px solid var(--border-hairline); padding-top:10px;">
              <button type="button" class="btn btn-outline" id="follow-cancel">Batal</button>
              <button type="button" class="btn ${already ? "btn-danger-solid" : "btn-primary"}" id="follow-confirm">
                ${already ? "Ya, Berhenti Pantau" : "Ya, Ikut Pantau"}
              </button>
            </div>
          </div>
        `,
        (root) => {
          root.querySelector("#follow-cancel").addEventListener("click", closeModal);
          root.querySelector("#follow-confirm").addEventListener("click", () => {
            if (already) {
              state.followedIds = state.followedIds.filter((id) => id !== r.id);
              r.followers = Math.max(0, r.followers - 1);
              showToast(`Berhenti memantau ${r.id}.`);
            } else {
              if (!state.followedIds.includes(r.id)) {
                state.followedIds.push(r.id);
                r.followers += 1;
              }
              showToast(`Memantau pembaruan ${r.id}.`);
            }
            saveState();
            closeModal();
            renderRoute();
          });
        }
      );
    });

    const disputeBtn = document.getElementById("btn-dispute");
    if (disputeBtn) disputeBtn.addEventListener("click", () => actionDisputeTuntas(r.id));
    const appealBtn = document.getElementById("btn-appeal");
    if (appealBtn) appealBtn.addEventListener("click", () => actionSubmitAppeal(r.id));
    const unmergeBtn = document.getElementById("btn-unmerge");
    if (unmergeBtn) unmergeBtn.addEventListener("click", () => actionUnmergeReport(r.id));

    bindContextualRoleActionEvents(r.id);
  }

  function renderContextualRoleActions(r, u, closeCheck) {
    if (u.role === "guest") {
      return `
        <section class="panel">
          <div class="panel-head"><h2 class="panel-title">Ingin Ikut Menanggapi?</h2></div>
          <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:var(--s-2);">
            <p class="field-hint">Masuk menggunakan nomor HP (OTP) untuk memantau, menyanggah bukti, atau ikut berdiskusi.</p>
            <a href="#masuk" class="btn btn-primary btn-block">Masuk Pakai Nomor HP</a>
          </div>
        </section>
      `;
    }
    if (u.role === "warga") return "";
    const btns = [];
    if ((u.role === "komunitas" || u.role === "admin") && r.status === "diterima") {
      btns.push(`<button type="button" class="btn btn-primary btn-block" data-act="verify">Verifikasi Lapangan</button>`);
      btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="merge">Gabungkan Duplikat</button>`);
    }
    if (u.role === "admin" && r.status === "diverifikasi") {
      btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="unverify">Batalkan Verifikasi</button>`);
    }
    if ((u.role === "petugas" && r.assignedTo === u.agency) || u.role === "admin") {
      if (r.status === "diverifikasi") {
        btns.push(`<button type="button" class="btn btn-primary btn-block" data-act="followup">Mulai Tindaklanjuti</button>`);
      }
      if (r.status === "diverifikasi" || r.status === "ditindaklanjuti") {
        btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="transfer">Alihkan Dinas (${r.transferCount || 0}/2)</button>`);
      }
    }
    // Opsi B: Petugas may merge within same agency & district
    if (u.role === "petugas" && r.assignedTo === u.agency && (r.status === "diverifikasi" || r.status === "ditindaklanjuti")) {
      btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="merge">Gabungkan Duplikat (Satu Dinas)</button>`);
    }
    if (u.role === "petugas" || u.role === "komunitas") {
      if (r.status === "diverifikasi" || r.status === "ditindaklanjuti") {
        if (closeCheck.ok) {
          btns.push(`<button type="button" class="btn btn-teal btn-block" data-act="close">Unggah Bukti &amp; Tuntas</button>`);
        } else {
          btns.push(`<button type="button" class="btn btn-outline btn-block" disabled>Tutup Tuntas (Terkunci)</button>`);
          btns.push(`<p class="field-hint">${esc(closeCheck.reason)}</p>`);
        }
      }
    }
    if (u.role === "admin" && (r.status === "diterima" || r.status === "diverifikasi")) {
      btns.push(`<button type="button" class="btn btn-danger-outline btn-block" data-act="reject">Tolak Laporan</button>`);
    }
    if (btns.length === 0) return "";
    return `
      <section class="panel">
        <div class="panel-head"><h2 class="panel-title">Tindakan ${esc(u.shortRole)}</h2></div>
        <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:var(--s-2);">${btns.join("")}</div>
      </section>
    `;
  }

  function bindContextualRoleActionEvents(reportId) {
    document.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        if (act === "verify") actionVerifyReport(reportId);
        if (act === "unverify") actionCancelVerify(reportId);
        if (act === "merge") actionMergeReport(reportId);
        if (act === "followup") actionStartFollowUp(reportId);
        if (act === "transfer") actionTransferReport(reportId);
        if (act === "close") actionCloseTuntas(reportId);
        if (act === "reject") actionRejectReport(reportId);
      });
    });
  }
