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
    const closeCheck = canCloseReport(r, u);

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" style="margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; gap:10px; align-items:center; font-size:var(--text-xs);">
            <a href="#peta" class="prose-link">Peta Laporan</a>
            <span aria-hidden="true">/</span>
            <a href="#laporan" class="prose-link">Buku Laporan</a>
            <span aria-hidden="true">/</span>
            <span class="dossier-code">${esc(r.id)}</span>
          </div>
          <span class="tag-subtle tabular">Pembaruan terakhir: ${esc(r.updatedAt)}</span>
        </nav>

        ${
          r.escalatedToAdmin
            ? `<div class="banner banner-danger" style="margin-bottom:16px;">
                 <div><strong>Eskalasi Admin Aktif:</strong> Laporan melewati <code>[BATAS WAKTU]</code> atau batas pengalihan 2x dan ditandai di antrean Admin.</div>
               </div>`
            : ""
        }

        ${
          r.status === "digabung" && r.mergedInto
            ? `<div class="banner banner-info" style="margin-bottom:16px;">
                 <div>
                   <strong>Laporan Digabung ke Induk ${esc(r.mergedInto)}:</strong>
                   Seluruh pembaruan penanganan dan foto bukti dipusatkan pada laporan induk.
                 </div>
                 <div style="display:flex; gap:8px; flex-wrap:wrap;">
                   <a href="#laporan/${esc(r.mergedInto)}" class="btn btn-primary btn-sm">Buka ${esc(r.mergedInto)}</a>
                   ${u.role === "admin" ? `<button type="button" class="btn btn-outline btn-sm" id="btn-unmerge">Pisahkan</button>` : ""}
                 </div>
               </div>`
            : ""
        }

        ${
          r.status === "ditolak"
            ? `<div class="banner banner-danger" style="margin-bottom:16px;">
                 <div>
                   <strong>Alasan Penolakan:</strong> ${esc(r.rejectReason || "Tidak memenuhi ketentuan layanan.")}
                   ${r.appealStatus === "pending" ? `<div style="margin-top:4px;">Status Banding: Menunggu keputusan Admin.</div>` : ""}
                   ${r.appealStatus === "rejected" ? `<div style="margin-top:4px;">Status Banding: Ditolak (Final).</div>` : ""}
                 </div>
                 ${
                   r.appealStatus === "none" && canRole(u.role, "disputeOrAppeal")
                     ? `<button type="button" class="btn btn-outline btn-sm" id="btn-appeal">Ajukan Banding (1x)</button>`
                     : ""
                 }
               </div>`
            : ""
        }

        <div class="grid-12">
          <div class="col-8" style="display:flex; flex-direction:column; gap:18px;">
            <article class="panel panel-pad">
              <div class="ledger-top" style="margin-bottom:10px;">
                ${renderStatusBadge(r.status)}
                ${r.urgency === "kritis" ? `<span class="escalate-flag">Urgensi: Kritis</span>` : r.urgency === "tinggi" ? `<span class="badge badge-ditindaklanjuti">Urgensi: Tinggi</span>` : ""}
                ${renderCategoryTag(r.category)}
                <span class="tag-subtle">&middot; ${esc(r.district)}</span>
              </div>
              <h1 style="margin-bottom:10px;">${esc(r.title)}</h1>
              <p style="margin-bottom:14px;">${esc(r.description)}</p>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; border-top:1px solid var(--border-hairline); padding-top:12px; font-size:var(--text-xs);">
                <div><span class="tag-subtle">Pihak Berwenang</span><br/><strong>${esc(r.assignedTo)}</strong></div>
                <div><span class="tag-subtle">Identitas Pelapor</span><br/><strong>${esc(r.reporterPublicLabel)}</strong></div>
                <div><span class="tag-subtle">Riwayat Pengalihan</span><br/><strong class="tabular">${r.transferCount || 0} dari maks. 2 kali</strong></div>
              </div>
            </article>

            <!-- Evidence Photo / Before-After Slider -->
            <section class="panel" aria-label="Dokumentasi foto bukti">
              <div class="panel-head">
                <h2 class="panel-title">Dokumentasi &amp; Bukti Terbuka</h2>
                <span class="tag-subtle">Metadata EXIF dihapus otomatis</span>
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
                      <p class="field-hint" style="margin-top:8px;">Geser pembatas tengah dengan kursor, sentuhan, atau tombol panah keyboard.</p>
                    `
                    : r.beforePhoto
                    ? `
                      <div style="border-radius:var(--r-sm); overflow:hidden; border:1px solid var(--border); aspect-ratio:16/10; background:var(--surface-panel);">
                        <img src="${esc(r.beforePhoto)}" alt="Foto kondisi laporan ${esc(r.id)}" width="760" height="475" fetchpriority="high" style="width:100%; height:100%; object-fit:cover; display:block;" />
                      </div>
                    `
                    : `<p class="field-hint">Laporan ini dikirim tanpa lampiran foto lapangan.</p>`
                }
              </div>
            </section>

            <!-- Chronological 8-Status Timeline -->
            <section class="panel" aria-label="Linimasa penanganan">
              <div class="panel-head">
                <h2 class="panel-title">Jejak Audit &amp; Riwayat Status (${r.timeline.length})</h2>
              </div>
              <div class="panel-pad">
                <ol class="timeline">
                  ${r.timeline
                    .map((ev) => {
                      const meta = DATA.STATUS_META[ev.status] || DATA.STATUS_META.diterima;
                      return `
                        <li class="timeline-item">
                          <span class="timeline-dot ${meta.dotClass}" aria-hidden="true"></span>
                          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:3px;">
                            <strong style="font-size:var(--text-sm);">${esc(meta.label)}</strong>
                            <span class="tag-subtle tabular">${esc(ev.at)}</span>
                          </div>
                          <p style="font-size:var(--text-sm); margin-bottom:2px;">${esc(ev.note)}</p>
                          <span class="tag-subtle">Pelaksana: ${esc(ev.actor)}</span>
                        </li>
                      `;
                    })
                    .join("")}
                </ol>
              </div>
            </section>
          </div>

          <aside class="col-4 sticky-col" style="display:flex; flex-direction:column; gap:16px;">
            <section class="panel">
              <div class="panel-head">
                <h2 class="panel-title">Titik Koordinat</h2>
                <span class="tag-subtle tabular">${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}</span>
              </div>
              <div style="height:200px; border-bottom:1px solid var(--border);">
                <div id="detail-map"></div>
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px;">
                <p style="font-size:var(--text-xs); color:var(--ink-700); margin-bottom:4px;">${esc(r.address)}</p>
                <button type="button" class="btn ${isFollowed ? "btn-teal" : "btn-outline"} btn-block" id="btn-follow">
                  ${isFollowed ? `Dipantau (${r.followers} warga)` : `Ikut Pantau (${r.followers} warga)`}
                </button>
                ${
                  r.status === "tuntas" && canRole(u.role, "disputeOrAppeal")
                    ? `<button type="button" class="btn btn-danger-outline btn-block" id="btn-dispute">Belum Selesai? Sanggah</button>
                       <span class="field-hint" style="text-align:center;">Batas waktu sanggah: ${esc(r.disputeWindowLabel || "[BATAS SANGGAH]")}</span>`
                    : ""
                }
                ${
                  relatedTopic
                    ? `<a href="#musyawarah/${esc(relatedTopic.id)}" class="btn btn-outline btn-block">Diskusi Musyawarah (${relatedTopic.comments.length})</a>`
                    : `<a href="#musyawarah" class="btn btn-ghost btn-block">Bahas di Ruang Musyawarah</a>`
                }
              </div>
            </section>

            ${renderContextualRoleActions(r, u, closeCheck)}
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("detail-map", [r.lat, r.lng], 15, "standard");
    if (map) {
      window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) }).addTo(map);
    }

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

    document.getElementById("btn-follow").addEventListener("click", () => {
      const following = state.followedIds.includes(r.id);
      openConfirmDialog({
        title: following ? "Berhenti memantau laporan?" : "Ikut pantau laporan ini?",
        subtitle: `${r.id} · ${r.district}`,
        message: following
          ? "Anda tidak akan lagi menerima pembaruan status untuk laporan ini di Pusat Notifikasi."
          : "Pembaruan status dan bukti penanganan laporan ini akan masuk ke Pusat Notifikasi Anda.",
        details: [
          { label: "Laporan", value: r.title },
          { label: "Pemantau saat ini", value: `${r.followers} warga` }
        ],
        confirmLabel: following ? "Berhenti Pantau" : "Ya, Ikut Pantau",
        tone: following ? "danger" : "teal",
        onConfirm: () => {
          if (following) {
            state.followedIds = state.followedIds.filter((id) => id !== r.id);
            r.followers = Math.max(0, r.followers - 1);
            showToast(`Berhenti memantau ${r.id}.`, "info");
          } else {
            state.followedIds.push(r.id);
            r.followers += 1;
            showToast(`Memantau pembaruan ${r.id}.`, "success");
          }
          saveState();
          renderRoute();
        }
      });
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
    if (u.role === "guest" || u.role === "warga") return "";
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
        <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px;">${btns.join("")}</div>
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

  /* ========================================================================
     VIEW 3: BUAT LAPORAN BARU < 60 DETIK (#lapor)
     Research Basis: FixMyStreet existing-pins overlay + landmark quick jump + inline errors
     ======================================================================== */
