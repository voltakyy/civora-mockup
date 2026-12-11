"use strict";
  function renderNotificationsView(main) {
    const list = state.notifications || [];
    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Pusat Notifikasi</h1>
            <p>Riwayat pembaruan status laporan, sanggahan warga, layanan harian, dan agenda kerja bakti.</p>
          </div>
          <a href="#dashboard" class="btn btn-outline btn-sm">Kembali ke Ringkasan</a>
        </div>
        ${
          list.length === 0
            ? `<div class="empty-state"><h2>Belum ada notifikasi baru</h2><p>Setiap perubahan status pada laporan yang Anda pantau akan muncul di halaman ini.</p><a href="#peta" class="btn btn-primary btn-sm">Pantau Laporan di Peta</a></div>`
            : `<div class="ledger">
                ${list
                  .map(
                    (n) => `
                    <a href="${esc(n.link)}" class="ledger-row" style="align-items:center;">
                      <span class="ledger-title" style="font-size:var(--text-sm); font-weight:600;">${esc(n.text)}</span>
                      <span class="tag-subtle tabular">${esc(n.at)}</span>
                    </a>
                  `
                  )
                  .join("")}
              </div>`
        }
      </div>
    `;
  }

  /* ---------- Mode Demo Dialog (Hidden by Default, ?demo=1 or Footer Trigger) ---------- */
