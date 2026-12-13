"use strict";
  function renderNotificationsView(main) {
    const list = state.notifications || [];
    const unreadCount = list.filter((n) => !n.read).length;

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Pusat Notifikasi</h1>
            <p>${unreadCount > 0 ? `${unreadCount} pemberitahuan belum dibaca.` : "Semua pemberitahuan sudah dibaca."} Riwayat pembaruan laporan, layanan harian, komunitas, dan Forum Warga.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
            ${unreadCount > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="btn-mark-all-read">Tandai Semua Dibaca</button>` : ""}
            <a href="#dashboard" class="btn btn-outline btn-sm">Kembali ke Beranda</a>
          </div>
        </div>
        ${
          list.length === 0
            ? `<div class="empty-state"><h2>Belum ada notifikasi</h2><p>Setiap perubahan status laporan, tiket layanan, atau pendaftaran kegiatan akan tercatat otomatis di sini.</p><a href="#peta" class="btn btn-primary btn-sm">Pantau Laporan di Peta</a></div>`
            : `<div class="ledger">
                ${list
                  .map(
                    (n) => `
                    <a href="${esc(n.link || "#dashboard")}" class="ledger-row notif-row ${n.read ? "is-read" : "is-unread"}" data-notif-id="${esc(n.id)}" ${n.tab ? `data-notif-tab="${esc(n.tab)}"` : ""}>
                      <div class="ledger-main">
                        <div style="display:flex; align-items:center; gap:8px;">
                          ${!n.read ? `<span class="notif-unread-dot" aria-label="Belum dibaca"></span>` : ""}
                          <span class="ledger-title" style="font-size:var(--text-sm); font-weight:${n.read ? "500" : "700"};">${esc(n.text)}</span>
                        </div>
                        <div class="ledger-sub">${renderRelativeTime(n.at)} &middot; <span class="tabular">${esc(n.at)}</span></div>
                      </div>
                      <span class="ops-text-action">Buka</span>
                    </a>
                  `
                  )
                  .join("")}
              </div>`
        }
      </div>
    `;

    const markAllBtn = document.getElementById("btn-mark-all-read");
    if (markAllBtn) {
      markAllBtn.addEventListener("click", () => {
        list.forEach((n) => { n.read = true; });
        saveState();
        updateChrome();
        showToast("Semua notifikasi ditandai sudah dibaca.");
        renderRoute();
      });
    }

    main.querySelectorAll("[data-notif-id]").forEach((row) => {
      row.addEventListener("click", () => {
        const nid = row.getAttribute("data-notif-id");
        const tab = row.getAttribute("data-notif-tab");
        const item = list.find((x) => x.id === nid);
        if (item && !item.read) {
          item.read = true;
          saveState();
          updateChrome();
        }
        if (tab) ui.akunTab = tab;
      });
    });
  }

  /* ---------- Mode Demo Dialog (Hidden by Default, ?demo=1 or Footer Trigger) ---------- */
