"use strict";
  function getDashCoverImg(r) {
    if (r.afterPhoto) return r.afterPhoto;
    if (r.beforePhoto) return r.beforePhoto;
    const byId = {
      "CVR-001": "assets/img/impact-after.jpg",
      "CVR-002": "assets/img/report-pju.jpg",
      "CVR-003": "assets/img/prop-mobility.jpg",
      "CVR-004": "assets/img/impact-before.jpg",
      "CVR-005": "assets/img/prop-community.jpg",
      "CVR-006": "assets/img/prop-green.jpg",
      "CVR-007": "assets/img/prop-mobility.jpg",
      "CVR-008": "assets/img/svc-admin.jpg",
    };
    if (byId[r.id]) return byId[r.id];
    const byCat = {
      jalan: "assets/img/prop-mobility.jpg",
      drainase: "assets/img/impact-before.jpg",
      pju: "assets/img/report-pju.jpg",
      lingkungan: "assets/img/prop-green.jpg",
      fasum: "assets/img/prop-community.jpg",
    };
    return byCat[r.category] || "assets/img/prop-community.jpg";
  }

  function renderDashboardView(main) {
    const u = getUser();
    if (u.role === "komunitas") { renderKomunitasDashboard(main, u); return; }
    if (u.role === "petugas") { renderPetugasDashboard(main, u); return; }
    if (u.role === "admin") { renderAdminDashboard(main, u); return; }
    if (u.role === "warga") { renderWargaDashboard(main, u); return; }
    renderGuestDashboard(main, u);
  }

  /* ---------- 1. GUEST: Public Overview & Proof Gallery ---------- */
  function renderGuestDashboard(main) {
    const tuntas = state.reports.filter((r) => r.status === "tuntas");
    const active = state.reports.filter((r) => ["diterima", "diverifikasi", "ditindaklanjuti", "dialihkan", "dibuka_kembali"].includes(r.status));
    const recent = state.reports.slice(0, 4);

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Pantauan Terbuka Kota Semarang</h1>
            <p class="ops-sub">${active.length} laporan aktif &middot; ${tuntas.length} tuntas berbukti foto. Masuk dengan akun OTP untuk membuat laporan.</p>
          </div>
          <div class="ops-head-links">
            <a href="#peta" class="btn btn-outline btn-sm">Buka Peta</a>
          </div>
        </header>

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan laporan kota">
          <div class="ops-stat"><span>Laporan Tercatat</span><strong class="tabular">${state.reports.length}</strong></div>
          <div class="ops-stat"><span>Sedang Diproses</span><strong class="tabular">${active.length}</strong></div>
          <div class="ops-stat"><span>Tuntas Berbukti</span><strong class="tabular is-teal">${tuntas.length}</strong></div>
          <div class="ops-stat"><span>Layanan Harian</span><strong class="tabular">${DATA.SERVICES.length}</strong></div>
        </div>

        <div class="ops-section-head">
          <h2>Laporan Terbaru</h2>
          <a href="#laporan" class="prose-link">Lihat semua (${state.reports.length})</a>
        </div>
        <div class="dash-deck-grid">
          ${recent.map((r) => `
            <a href="#laporan/${esc(r.id)}" class="dash-card">
              <div class="dash-card-media">
                <img src="${esc(getDashCoverImg(r))}" alt="${esc(r.title)}" width="360" height="202" loading="lazy" />
              </div>
              <div class="dash-card-body">
                <div class="ops-meta-line">
                  <span class="ops-code">${esc(r.id)}</span>
                  <span>${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                </div>
                <h3 class="dash-card-title">${esc(r.title)}</h3>
                <div class="dash-card-foot">
                  <span class="tag-subtle">${esc(r.district)}</span>
                  <span class="tag-subtle tabular">${esc(r.updatedAt.split(" ")[0])}</span>
                </div>
              </div>
            </a>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ---------- 2. WARGA: Calm Personal Activity View ---------- */
  function renderWargaDashboard(main, u) {
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const myEvents = state.events || [];
    const dispName = state.accountPrefs?.displayName || u.name;

    main.innerHTML = `
      <div class="container">
        ${renderDraftRecoveryStrip()}
        <header class="ops-head">
          <div>
            <h1>Halo, ${esc(dispName)}</h1>
            <p class="ops-sub">${myReports.length} laporan dipantau &middot; ${state.serviceTickets.length} pengajuan layanan di ${esc(u.wilayah || "Kota Semarang")}.</p>
          </div>
          <div class="ops-head-links">
            <a href="#layanan" class="btn btn-outline btn-sm">Layanan Harian</a>
            <a href="#peta" class="btn btn-outline btn-sm">Peta Laporan</a>
          </div>
        </header>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head">
              <h2>Laporan Saya &amp; Dipantau</h2>
              <a href="#tugas" class="prose-link" data-jump-tab="laporan">Kelola semua</a>
            </div>
            <div class="ops-rows">
              ${myReports.length === 0
                ? `<div class="ops-empty">Belum ada laporan. Gunakan tombol Buat Laporan di bagian atas untuk memulai.</div>`
                : myReports.slice(0, 5).map((r) => `
                  <a href="#laporan/${esc(r.id)}" class="ops-row">
                    <div class="ops-row-main">
                      <div class="ops-meta-line">
                        <span class="ops-code">${esc(r.id)}</span>
                        <span>${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                        <span>&middot;</span>
                        <span>${esc(r.district)}</span>
                      </div>
                      <div class="ops-row-title">${esc(r.title)}</div>
                    </div>
                    <span class="ops-row-arrow" aria-hidden="true">&rarr;</span>
                  </a>
                `).join("")}
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head">
              <h2>Agenda Kerja Bakti</h2>
              <a href="#komunitas" class="prose-link">Semua agenda</a>
            </div>
            <div class="ops-rows">
              ${myEvents.slice(0, 3).map((ev) => `
                <a href="#komunitas" class="ops-row">
                  <div class="date-stamp">
                    <span class="date-stamp-month">${esc(ev.month)}</span>
                    <span class="date-stamp-day tabular">${esc(ev.day)}</span>
                  </div>
                  <div class="ops-row-main">
                    <div class="ops-meta-line"><span>${esc(ev.district)}</span></div>
                    <div class="ops-row-title">${esc(ev.title)}</div>
                    <div class="ops-row-sub">${esc(ev.location)}</div>
                  </div>
                </a>
              `).join("")}
            </div>
          </section>
        </div>
      </div>
    `;
    main.querySelectorAll("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", () => { ui.akunTab = el.getAttribute("data-jump-tab"); });
    });
  }

  /* ---------- 3. KOMUNITAS: Field Verification Checklist ---------- */
  function renderKomunitasDashboard(main, u) {
    const needVerify = state.reports.filter((r) => r.status === "diterima");
    const assigned = state.reports.filter((r) => r.assignedTo === "Komunitas Lapangan" && (r.status === "diverifikasi" || r.status === "ditindaklanjuti"));

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>${esc(u.name)}</h1>
            <p class="ops-sub">${needVerify.length} laporan menunggu verifikasi awal &middot; ${assigned.length} tugas komunitas aktif. Laporan yang diverifikasi sendiri tidak dapat ditutup sendiri.</p>
          </div>
          <div class="ops-head-links">
            <a href="#komunitas" class="btn btn-outline btn-sm">Agenda Kerja Bakti</a>
          </div>
        </header>

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan komunitas">
          <a href="#tugas" class="ops-stat" data-jump-tab="verifikasi"><span>Menunggu Verifikasi</span><strong class="tabular is-teal">${needVerify.length}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="tugas"><span>Tugas Lapangan</span><strong class="tabular">${assigned.length}</strong></a>
          <a href="#komunitas" class="ops-stat"><span>Agenda Aktif</span><strong class="tabular">${(state.events || []).length}</strong></a>
        </div>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head">
              <h2>Antrean Verifikasi Awal (${needVerify.length})</h2>
              <a href="#tugas" class="prose-link" data-jump-tab="verifikasi">Buka ruang tugas</a>
            </div>
            <div class="ops-rows">
              ${needVerify.length === 0
                ? `<div class="ops-empty">Tidak ada laporan baru menunggu verifikasi.</div>`
                : needVerify.map((r) => `
                  <a href="#laporan/${esc(r.id)}" class="ops-row">
                    <div class="ops-row-main">
                      <div class="ops-meta-line">
                        <span class="ops-code">${esc(r.id)}</span>
                        <span>${esc(getCategoryLabel(r.category))}</span>
                      </div>
                      <div class="ops-row-title">${esc(r.title)}</div>
                      <div class="ops-row-sub">${esc(r.address)}</div>
                    </div>
                    <span class="ops-text-action">Periksa</span>
                  </a>
                `).join("")}
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head">
              <h2>Ditugaskan ke Komunitas (${assigned.length})</h2>
              <a href="#tugas" class="prose-link" data-jump-tab="tugas">Lihat semua</a>
            </div>
            <div class="ops-rows">
              ${assigned.length === 0
                ? `<div class="ops-empty">Belum ada tugas lapangan yang dibebankan ke komunitas.</div>`
                : assigned.map((r) => `
                  <a href="#laporan/${esc(r.id)}" class="ops-row">
                    <div class="ops-row-main">
                      <div class="ops-meta-line">
                        <span class="ops-code">${esc(r.id)}</span>
                        <span>${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                      </div>
                      <div class="ops-row-title">${esc(r.title)}</div>
                      <div class="ops-row-sub">${r.verifierId === u.id ? "Diverifikasi oleh akun ini (terkunci untuk tutup)" : "Dapat ditindaklanjuti & unggah bukti"}</div>
                    </div>
                    <span class="ops-row-arrow" aria-hidden="true">&rarr;</span>
                  </a>
                `).join("")}
            </div>
          </section>
        </div>
      </div>
    `;
    main.querySelectorAll("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", () => { ui.akunTab = el.getAttribute("data-jump-tab"); });
    });
  }

  /* ---------- 4. PETUGAS: Compact Agency Dispatch Table ---------- */
  function renderPetugasDashboard(main, u) {
    const queue = state.reports.filter((r) => r.assignedTo === u.agency && (r.status === "diverifikasi" || r.status === "ditindaklanjuti"));
    const ready = queue.filter((r) => r.status === "diverifikasi");
    const working = queue.filter((r) => r.status === "ditindaklanjuti");
    const overdue = queue.filter((r) => r.isOverdue || r.escalatedToAdmin);

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Operasional ${esc(u.agency)}</h1>
            <p class="ops-sub">${queue.length} tiket aktif di antrean dinas. Pengalihan antar dinas dibatasi maksimal 2 kali.</p>
          </div>
          <div class="ops-head-links">
            <a href="#peta" class="btn btn-outline btn-sm">Peta Titik</a>
          </div>
        </header>

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan antrean dinas">
          <div class="ops-stat"><span>Siap Dikerjakan</span><strong class="tabular">${ready.length}</strong></div>
          <div class="ops-stat"><span>Sedang Dikerjakan</span><strong class="tabular">${working.length}</strong></div>
          <div class="ops-stat"><span>Lewat [BATAS WAKTU]</span><strong class="tabular ${overdue.length ? "is-danger" : ""}">${overdue.length}</strong></div>
          <div class="ops-stat"><span>Layanan Masuk</span><strong class="tabular">${state.serviceTickets.length}</strong></div>
        </div>

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Antrean Tiket Dinas (${queue.length})</h2>
            <a href="#laporan" class="prose-link">Semua laporan kota</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Laporan &amp; Alamat</th>
                  <th>Status</th>
                  <th>Alih</th>
                  <th>Pembaruan</th>
                  <th><span class="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                ${queue.length === 0
                  ? `<tr><td colspan="6" class="ops-table-empty">Tidak ada tiket aktif di antrean ${esc(u.agency)}.</td></tr>`
                  : queue.map((r) => `
                    <tr>
                      <td class="ops-cell-code tabular">${esc(r.id)}</td>
                      <td>
                        <a href="#laporan/${esc(r.id)}" class="ops-table-link">${esc(r.title)}</a>
                        <div class="ops-table-sub">${esc(r.address)}</div>
                      </td>
                      <td>
                        <span class="ops-status-text is-${esc(r.status)}">${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span>
                        ${r.urgency === "kritis" ? `<div class="ops-flag-text">Kritis</div>` : ""}
                      </td>
                      <td class="tabular ops-cell-muted">${r.transferCount || 0}/2</td>
                      <td class="tabular ops-cell-muted">${esc(r.updatedAt.split(" ")[0])}</td>
                      <td class="ops-cell-act"><a href="#laporan/${esc(r.id)}" class="ops-text-action">Tangani</a></td>
                    </tr>
                  `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  /* ---------- 5. ADMIN: Serious Civic Triage Table & Audit Rail ---------- */
  function renderAdminDashboard(main) {
    const counts = getRoleQueueCounts();
    const escalations = state.reports.filter((r) => r.isOverdue || r.escalatedToAdmin);
    const merged = state.reports.filter((r) => r.status === "digabung");
    const appeals = state.reports.filter((r) => r.appealStatus === "pending");

    // Deduplicate triage queue while keeping reason explicit
    const seen = new Set();
    const queue = [];
    for (const r of [...escalations, ...appeals, ...merged]) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      const reasons = [];
      if (r.escalatedToAdmin || r.isOverdue) reasons.push("Eskalasi [BATAS WAKTU]");
      if (r.appealStatus === "pending") reasons.push("Banding 1x");
      if (r.status === "digabung") reasons.push(`Digabung ke ${r.mergedInto || "induk"}`);
      queue.push({ r, reasonText: reasons.join(" · ") });
    }

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Tata Kelola &amp; Moderasi</h1>
            <p class="ops-sub">${counts.admEsc} eskalasi &middot; ${counts.admAppeal} banding menunggu &middot; ${counts.admMerged} laporan digabung &middot; ${counts.admMod} konten forum ditandai.</p>
          </div>
          <div class="ops-head-links">
            <a href="#tugas" class="btn btn-outline btn-sm" data-jump-tab="rbac">Matriks RBAC</a>
            <a href="#tugas" class="btn btn-outline btn-sm" data-jump-tab="audit">Audit Lengkap</a>
          </div>
        </header>

        <div class="ops-stat-strip" role="region" aria-label="Ringkasan antrean admin">
          <a href="#tugas" class="ops-stat" data-jump-tab="eskalasi"><span>Eskalasi</span><strong class="tabular ${counts.admEsc ? "is-danger" : ""}">${counts.admEsc}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="banding"><span>Banding 1x</span><strong class="tabular">${counts.admAppeal}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="duplikat"><span>Digabung (Pisahkan)</span><strong class="tabular">${counts.admMerged}</strong></a>
          <a href="#tugas" class="ops-stat" data-jump-tab="musyawarah"><span>Moderasi Forum</span><strong class="tabular">${counts.admMod}</strong></a>
        </div>

        <section class="ops-surface" style="margin-bottom:var(--s-5);">
          <div class="ops-surface-head">
            <h2>Antrean Tindak Lanjut Admin (${queue.length})</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="eskalasi">Kelola di ruang admin</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Laporan</th>
                  <th>Dinas / Wilayah</th>
                  <th>Status</th>
                  <th>Perlu Tindakan</th>
                  <th><span class="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                ${queue.length === 0
                  ? `<tr><td colspan="6" class="ops-table-empty">Tidak ada eskalasi, banding, atau laporan duplikat yang menunggu.</td></tr>`
                  : queue.map(({ r, reasonText }) => `
                    <tr>
                      <td class="ops-cell-code tabular">${esc(r.id)}</td>
                      <td>
                        <a href="#laporan/${esc(r.id)}" class="ops-table-link">${esc(r.title)}</a>
                      </td>
                      <td class="ops-cell-muted">
                        <div>${esc(r.assignedTo)}</div>
                        <div class="ops-table-sub">${esc(r.district)}</div>
                      </td>
                      <td><span class="ops-status-text is-${esc(r.status)}">${esc(DATA.STATUS_META[r.status]?.label || r.status)}</span></td>
                      <td class="ops-flag-text">${esc(reasonText)}</td>
                      <td class="ops-cell-act"><a href="#laporan/${esc(r.id)}" class="ops-text-action">Tinjau</a></td>
                    </tr>
                  `).join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="ops-surface">
          <div class="ops-surface-head">
            <h2>Jejak Audit Terbaru</h2>
            <a href="#tugas" class="prose-link" data-jump-tab="audit">Lihat semua</a>
          </div>
          <div class="ops-table-wrap">
            <table class="ops-table ops-table-compact">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Pelaku</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                ${(state.auditLog || []).slice(0, 6).map((log) => `
                  <tr>
                    <td class="ops-cell-muted tabular" style="white-space:nowrap;">${esc(log.at)}</td>
                    <td style="font-weight:600; color:var(--ink-900); white-space:nowrap;">${esc(log.actor)}</td>
                    <td class="ops-cell-muted">${esc(log.action)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
    main.querySelectorAll("[data-jump-tab]").forEach((el) => {
      el.addEventListener("click", () => { ui.akunTab = el.getAttribute("data-jump-tab"); });
    });
  }
