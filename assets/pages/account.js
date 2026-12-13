"use strict";
/* ==========================================================================
   CIVORA — Separate Operational Workspace (#tugas) & 5 Role-Distinct Account
   Pages (#akun) following clean Profile-Hero + Quick-Access + Preferences +
   Security + Centered Logout structure (100% CIVORA content & palette)
   ========================================================================== */

  const ACCT_ICONS = {
    doc: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    check: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    pin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    alert: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    lock: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    briefcase: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`,
    chat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    chev: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
    logout: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
  };

  function ensureAccountPrefs() {
    if (!state.accountPrefs) {
      state.accountPrefs = { district: "Tembalang", statusNotif: true };
    }
    return state.accountPrefs;
  }

  function bindSignOutButton(btn, u) {
    if (!btn) return;
    btn.addEventListener("click", () => {
      openConfirmModal({
        title: "Keluar dari Akun?",
        subtitle: `Anda sedang masuk sebagai ${u.name} (${u.shortRole}).`,
        message: "Sesi aktif akan ditutup dan Anda akan kembali ke Mode Baca Publik.",
        confirmLabel: "Ya, Keluar Akun",
        confirmClass: "btn-danger-solid",
        onConfirm: () => {
          state.currentRole = "guest";
          saveState();
          updateChrome();
          showToast("Anda telah keluar dari akun.", "info");
          navigate("#masuk");
        }
      });
    });
  }

  function openPasswordModal(title, subtitle) {
    openModal(
      title,
      subtitle,
      `
        <form id="pw-change-form" class="field" style="gap:var(--s-3);" novalidate>
          <div class="field"><label class="field-label" for="pw-old">Kata Sandi Saat Ini</label><input type="password" class="input" id="pw-old" placeholder="Masukkan kata sandi saat ini" /></div>
          <div class="field"><label class="field-label" for="pw-new">Kata Sandi Baru (min. 6 karakter)</label><input type="password" class="input" id="pw-new" placeholder="Buat kata sandi baru" /></div>
          <span class="field-error" id="pw-err" hidden></span>
          <div style="display:flex; gap:var(--s-2); justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="pw-cancel">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Kata Sandi</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#pw-cancel").addEventListener("click", closeModal);
        root.querySelector("#pw-change-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const oldPw = (root.querySelector("#pw-old")?.value || "").trim();
          const newPwEl = root.querySelector("#pw-new");
          const newPw = (newPwEl?.value || "").trim();
          const err = root.querySelector("#pw-err");
          if (!oldPw || newPw.length < 6) {
            setFieldError(newPwEl, err, "Isi kata sandi lama dan buat kata sandi baru minimal 6 karakter.");
            return;
          }
          addAudit("Memperbarui kata sandi keamanan akun.");
          saveState();
          closeModal();
          showToast("Kata sandi akun diperbarui.", "success");
        });
      }
    );
  }

  function renderProfileShell(cfg) {
    const {
      pageTitle,
      toneClass,
      avatarText,
      greeting,
      subtitle,
      stats,
      quickAccess,
      prefTitle,
      prefs,
      supportTitle,
      supports,
      footerBtnHtml
    } = cfg;

    return `
      <div class="container prof-shell">
        <h1 class="prof-page-title">${esc(pageTitle)}</h1>

        <section class="prof-hero ${esc(toneClass)}" aria-label="Ringkasan profil akun">
          <div class="prof-hero-top">
            <span class="prof-hero-avatar" aria-hidden="true">${esc(avatarText)}</span>
            <div class="prof-hero-copy">
              <strong>${esc(greeting)}</strong>
              <span>${esc(subtitle)}</span>
            </div>
          </div>
          <div class="prof-stat-pair">
            ${stats
              .map(
                (st) => `
              <a href="${esc(st.href)}" class="prof-stat-pill" ${st.tab ? `data-go-task="${esc(st.tab)}"` : ""}>
                <span class="prof-ico-circle ${esc(toneClass)}" aria-hidden="true">${st.icon}</span>
                <span class="prof-stat-copy">
                  <strong class="tabular">${esc(st.value)}</strong>
                  <small>${esc(st.label)}</small>
                </span>
              </a>`
              )
              .join("")}
          </div>
        </section>

        <section class="prof-section" aria-label="Akses cepat">
          <h2 class="prof-sec-title">Akses Cepat</h2>
          <div class="prof-qa-grid">
            ${quickAccess
              .map(
                (qa) => `
              <a href="${esc(qa.href)}" class="prof-qa-card" ${qa.tab ? `data-go-task="${esc(qa.tab)}"` : ""}>
                <span class="prof-ico-circle ${esc(toneClass)}" aria-hidden="true">${qa.icon}</span>
                <span class="prof-qa-copy">
                  <strong>${esc(qa.title)}</strong>
                  <small>${esc(qa.sub)}</small>
                </span>
                <span class="prof-chev-circle ${esc(toneClass)}" aria-hidden="true">${ACCT_ICONS.chev}</span>
              </a>`
              )
              .join("")}
          </div>
        </section>

        <section class="prof-section" aria-label="${esc(prefTitle)}">
          <h2 class="prof-sec-title">${esc(prefTitle)}</h2>
          <div class="prof-list-card">
            ${prefs
              .map(
                (p) =>
                  p.href
                    ? `<a href="${esc(p.href)}" class="prof-list-row" ${p.tab ? `data-go-task="${esc(p.tab)}"` : ""}>
                         <span class="prof-ico-circle ${esc(toneClass)}" aria-hidden="true">${p.icon}</span>
                         <span class="prof-row-copy"><strong>${esc(p.title)}</strong><small>${esc(p.sub)}</small></span>
                         <span class="prof-row-end" aria-hidden="true">${ACCT_ICONS.chev}</span>
                       </a>`
                    : `<button type="button" class="prof-list-row" id="${esc(p.id)}">
                         <span class="prof-ico-circle ${esc(toneClass)}" aria-hidden="true">${p.icon}</span>
                         <span class="prof-row-copy"><strong>${esc(p.title)}</strong><small>${esc(p.sub)}</small></span>
                         <span class="prof-row-end">${p.badge ? `<span class="prof-row-pill ${p.badgeOn ? "is-on" : ""}">${esc(p.badge)}</span>` : ACCT_ICONS.chev}</span>
                       </button>`
              )
              .join("")}
          </div>
        </section>

        <section class="prof-section" aria-label="${esc(supportTitle)}">
          <h2 class="prof-sec-title">${esc(supportTitle)}</h2>
          <div class="prof-list-card">
            ${supports
              .map(
                (s) =>
                  s.href
                    ? `<a href="${esc(s.href)}" class="prof-list-row" ${s.tab ? `data-go-task="${esc(s.tab)}"` : ""}>
                         <span class="prof-ico-circle ${esc(toneClass)}" aria-hidden="true">${s.icon}</span>
                         <span class="prof-row-copy"><strong>${esc(s.title)}</strong><small>${esc(s.sub)}</small></span>
                         <span class="prof-row-end" aria-hidden="true">${ACCT_ICONS.chev}</span>
                       </a>`
                    : `<button type="button" class="prof-list-row" id="${esc(s.id)}">
                         <span class="prof-ico-circle ${esc(toneClass)}" aria-hidden="true">${s.icon}</span>
                         <span class="prof-row-copy"><strong>${esc(s.title)}</strong><small>${esc(s.sub)}</small></span>
                         <span class="prof-row-end" aria-hidden="true">${ACCT_ICONS.chev}</span>
                       </button>`
              )
              .join("")}
          </div>
        </section>

        ${footerBtnHtml}
      </div>
    `;
  }

  /* ========================================================================
     ROUTE: #tugas — Dedicated Operational Workspace (No Account Clutter)
     ======================================================================== */
  function renderTasksView(main) {
    const u = getUser();
    const metaByRole = {
      guest: {
        title: "Aktivitas & Pantauan Publik",
        sub: "Masuk dengan akun OTP untuk melacak laporan pribadi, pengajuan layanan, dan draf offline."
      },
      warga: {
        title: "Laporan & Aktivitas Saya",
        sub: "Pantau laporan yang Anda kirim atau ikuti, tiket layanan harian, kerja bakti, serta draf offline."
      },
      komunitas: {
        title: "Meja Kerja Komunitas Lapangan",
        sub: "Periksa antrean verifikasi laporan awal dan tindak lanjuti tugas lapangan di wilayah Anda."
      },
      petugas: {
        title: `Ruang Kerja ${u.agency || "Dinas Teknis"}`,
        sub: "Kerjakan laporan terverifikasi, alihkan kewenangan (maks. 2x), dan proses pengajuan layanan warga."
      },
      admin: {
        title: "Pusat Kendali & Tata Kelola Admin",
        sub: "Tangani eskalasi, banding 1x, pemisahan duplikat, moderasi Forum Warga, Matriks RBAC, dan Jejak Audit."
      }
    };
    const meta = metaByRole[u.role] || metaByRole.guest;

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>${esc(meta.title)}</h1>
            <p class="ops-sub">${esc(meta.sub)}</p>
          </div>
          <div class="ops-head-links">
            <a href="#akun" class="btn btn-outline btn-sm">Profil Akun</a>
          </div>
        </header>
        <div id="role-workspace"></div>
      </div>
    `;

    const host = document.getElementById("role-workspace");
    if (u.role === "guest" || u.role === "warga") renderWargaWorkspace(host, u);
    else if (u.role === "komunitas") renderKomunitasWorkspace(host, u);
    else if (u.role === "petugas") renderPetugasWorkspace(host, u);
    else if (u.role === "admin") renderAdminWorkspace(host, u);
  }

  /* ========================================================================
     ROUTE: #akun — 5 Genuinely Distinct Role Account Pages
     ======================================================================== */
  function renderAccountView(main) {
    const u = getUser();
    if (u.role === "admin") { renderAdminAccount(main, u); return; }
    if (u.role === "petugas") { renderPetugasAccount(main, u); return; }
    if (u.role === "komunitas") { renderKomunitasAccount(main, u); return; }
    if (u.role === "warga") { renderWargaAccount(main, u); return; }
    renderGuestAccount(main, u);
  }

  /* ---------- 1. GUEST ACCOUNT ---------- */
  function renderGuestAccount(main, u) {
    const tuntasCount = state.reports.filter((r) => r.status === "tuntas").length;
    main.innerHTML = renderProfileShell({
      pageTitle: "Akses Tamu",
      toneClass: "is-guest",
      avatarText: u.avatar,
      greeting: "Halo, Tamu Publik",
      subtitle: "Mode baca terbuka Kota Semarang",
      stats: [
        { value: state.reports.length, label: "Laporan Kota", href: "#laporan", icon: ACCT_ICONS.doc },
        { value: tuntasCount, label: "Bukti Tuntas", href: "#aksi", icon: ACCT_ICONS.check }
      ],
      quickAccess: [
        { title: "Masuk via OTP", sub: "Aktifkan fitur melapor & pantau", href: "#masuk", icon: ACCT_ICONS.user },
        { title: "Peta & Heatmap", sub: "Lihat sebaran isu Kota Semarang", href: "#peta", icon: ACCT_ICONS.pin }
      ],
      prefTitle: "Akses Publik",
      prefs: [
        { title: "Direktori Layanan Harian", sub: "Cek syarat & jadwal loket tanpa login", href: "#layanan", icon: ACCT_ICONS.doc },
        { title: "Forum Warga Semarang", sub: "Baca usulan dan tanggapan resmi dinas", href: "#musyawarah", icon: ACCT_ICONS.chat }
      ],
      supportTitle: "Informasi Portal",
      supports: [
        { id: "guest-info-privacy", title: "Keterbukaan & Privasi Data", sub: "Pelajari perlindungan identitas pelapor & EXIF foto", icon: ACCT_ICONS.shield },
        { title: "Transparansi Proyek Kota", sub: "Pantau daftar proyek & bukti penyelesaian", href: "#transparansi", icon: ACCT_ICONS.info }
      ],
      footerBtnHtml: `<a href="#masuk" class="prof-action-bar is-primary">${ACCT_ICONS.user}<span>Masuk ke Akun CIVORA</span></a>`
    });

    document.getElementById("guest-info-privacy").addEventListener("click", () => {
      openModal(
        "Keterbukaan & Privasi CIVORA",
        "Prinsip transparansi laporan publik Kota Semarang.",
        `<p style="font-size:var(--text-sm); color:var(--ink-700); margin:0 0 12px;">Status penanganan, dinas pelaksana, dan foto bukti tuntas terbuka untuk diperiksa publik. Nomor telepon dan metadata EXIF foto pelapor dibersihkan otomatis sebelum disimpan.</p><div style="display:flex; justify-content:flex-end;"><button type="button" class="btn btn-primary" id="info-ok">Mengerti</button></div>`,
        (r) => r.querySelector("#info-ok").addEventListener("click", closeModal)
      );
    });
  }

  /* ---------- 2. WARGA ACCOUNT ---------- */
  function renderWargaAccount(main, u) {
    const prefs = ensureAccountPrefs();
    const dispName = prefs.displayName || u.name;
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const districts = ["Tembalang", "Banyumanik", "Semarang Tengah", "Semarang Selatan", "Pedurungan", "Gayamsari", "Candisari", "Gajahmungkur", "Ngaliyan"];

    main.innerHTML = renderProfileShell({
      pageTitle: "Profil Warga",
      toneClass: "is-warga",
      avatarText: u.avatar,
      greeting: `Halo, ${dispName}`,
      subtitle: `Warga OTP (+62 812-****-4410) · Kec. ${prefs.district}`,
      stats: [
        { value: myReports.length, label: "Laporan Saya", href: "#tugas", tab: "laporan", icon: ACCT_ICONS.doc },
        { value: state.serviceTickets.length, label: "Tiket Layanan", href: "#tugas", tab: "layanan", icon: ACCT_ICONS.check }
      ],
      quickAccess: [
        { title: "Laporan Saya", sub: "Pantau status & bukti tuntas", href: "#tugas", tab: "laporan", icon: ACCT_ICONS.doc },
        { title: "Kerja Bakti & Draf", sub: "Cek jadwal & draf tersimpan", href: "#tugas", tab: "kegiatan", icon: ACCT_ICONS.check }
      ],
      prefTitle: "Pengaturan Warga",
      prefs: [
        { id: "warga-edit-name", title: "Nama Tampilan", sub: dispName, icon: ACCT_ICONS.user },
        { id: "warga-edit-dist", title: "Wilayah Domisili", sub: `Kec. ${prefs.district}, Kota Semarang`, icon: ACCT_ICONS.pin },
        { id: "warga-toggle-notif", title: "Notifikasi Perubahan Status", sub: "Pemberitahuan saat laporan diverifikasi atau tuntas", icon: ACCT_ICONS.bell, badge: prefs.statusNotif ? "Aktif" : "Nonaktif", badgeOn: prefs.statusNotif }
      ],
      supportTitle: "Keamanan & Bantuan",
      supports: [
        { id: "warga-otp-refresh", title: "Perbarui Verifikasi Nomor HP (OTP)", sub: "Ganti nomor OTP aktif untuk notifikasi", icon: ACCT_ICONS.lock },
        { id: "warga-exif-info", title: "Keamanan Foto & Privasi", sub: "Penghapusan metadata EXIF foto otomatis aktif", icon: ACCT_ICONS.shield }
      ],
      footerBtnHtml: `<button type="button" class="prof-action-bar is-danger" id="btn-sign-out">${ACCT_ICONS.logout}<span>Keluar Akun</span></button>`
    });

    main.querySelectorAll("[data-go-task]").forEach((a) => a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); }));
    bindSignOutButton(document.getElementById("btn-sign-out"), u);

    document.getElementById("warga-edit-name").addEventListener("click", () => {
      openModal(
        "Ubah Nama Tampilan",
        "Nama ini digunakan pada ruang aktivitas akun warga Anda.",
        `<form id="name-f" class="field" style="gap:12px;" novalidate><div class="field"><label class="field-label" for="inp-dn">Nama Tampilan</label><input class="input" id="inp-dn" maxlength="48" value="${esc(dispName)}" /><span class="field-error" id="err-dn" hidden></span></div><div style="display:flex; gap:8px; justify-content:flex-end;"><button type="button" class="btn btn-outline" id="dn-cancel">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form>`,
        (r) => {
          r.querySelector("#dn-cancel").addEventListener("click", closeModal);
          r.querySelector("#name-f").addEventListener("submit", (e) => {
            e.preventDefault();
            const inp = r.querySelector("#inp-dn");
            const val = inp.value.trim();
            if (val.length < 2) { setFieldError(inp, r.querySelector("#err-dn"), "Minimal 2 karakter."); return; }
            prefs.displayName = val; saveState(); updateChrome(); closeModal(); showToast("Nama tampilan diperbarui."); renderAccountView(main);
          });
        }
      );
    });

    document.getElementById("warga-edit-dist").addEventListener("click", () => {
      openModal(
        "Pilih Wilayah Domisili",
        "Membantu memprioritaskan informasi laporan di sekitar kecamatan Anda.",
        `<form id="dist-f" class="field" style="gap:12px;"><div class="field"><label class="field-label" for="sel-d">Kecamatan di Kota Semarang</label><select class="select" id="sel-d">${districts.map((d) => `<option value="${esc(d)}" ${prefs.district === d ? "selected" : ""}>Kec. ${esc(d)}</option>`).join("")}</select></div><div style="display:flex; gap:8px; justify-content:flex-end;"><button type="button" class="btn btn-outline" id="d-cancel">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form>`,
        (r) => {
          r.querySelector("#d-cancel").addEventListener("click", closeModal);
          r.querySelector("#dist-f").addEventListener("submit", (e) => {
            e.preventDefault();
            prefs.district = r.querySelector("#sel-d").value; saveState(); closeModal(); showToast(`Domisili disimpan: Kec. ${prefs.district}.`); renderAccountView(main);
          });
        }
      );
    });

    document.getElementById("warga-toggle-notif").addEventListener("click", () => {
      prefs.statusNotif = !prefs.statusNotif; saveState(); showToast(prefs.statusNotif ? "Notifikasi status aktif." : "Notifikasi status dimatikan."); renderAccountView(main);
    });

    document.getElementById("warga-otp-refresh").addEventListener("click", () => {
      openModal(
        "Perbarui Verifikasi Nomor HP (OTP)",
        "Masukkan nomor ponsel baru dan kode OTP simulasi (123456).",
        `<form id="otp-f" class="field" style="gap:12px;" novalidate><div class="field"><label class="field-label" for="sec-phone">Nomor Ponsel Baru</label><input class="input tabular" id="sec-phone" value="081234564410" /></div><div class="field"><label class="field-label" for="sec-otp">Kode OTP Simulasi (123456)</label><input class="input tabular" id="sec-otp" maxlength="6" placeholder="123456" /><span class="field-error" id="sec-err" hidden></span></div><div style="display:flex; gap:8px; justify-content:flex-end;"><button type="button" class="btn btn-outline" id="sec-cancel">Batal</button><button type="submit" class="btn btn-primary">Simpan Verifikasi</button></div></form>`,
        (r) => {
          r.querySelector("#sec-cancel").addEventListener("click", closeModal);
          r.querySelector("#otp-f").addEventListener("submit", (e) => {
            e.preventDefault();
            const otp = r.querySelector("#sec-otp");
            if (otp.value.trim() !== "123456") { setFieldError(otp, r.querySelector("#sec-err"), "Masukkan kode OTP simulasi 123456."); return; }
            closeModal(); showToast("Verifikasi OTP diperbarui.");
          });
        }
      );
    });

    document.getElementById("warga-exif-info").addEventListener("click", () => {
      openModal(
        "Keamanan Foto & Privasi",
        "Perlindungan otomatis saat warga mengunggah foto laporan.",
        `<p style="font-size:var(--text-sm); color:var(--ink-700); margin:0 0 12px;">CIVORA membersihkan metadata EXIF (koordinat perangkat, tipe kamera, waktu internal) setiap kali Anda mengunggah foto laporan. Hindari memotret wajah atau pelat nomor secara dekat.</p><div style="display:flex; justify-content:flex-end;"><button type="button" class="btn btn-primary" id="ex-ok">Mengerti</button></div>`,
        (r) => r.querySelector("#ex-ok").addEventListener("click", closeModal)
      );
    });
  }

  /* ---------- 3. KOMUNITAS ACCOUNT ---------- */
  function renderKomunitasAccount(main, u) {
    const counts = getRoleQueueCounts();
    const prefs = ensureAccountPrefs();
    main.innerHTML = renderProfileShell({
      pageTitle: "Profil Komunitas",
      toneClass: "is-komunitas",
      avatarText: u.avatar,
      greeting: u.name,
      subtitle: `Koordinator Lapangan · ${u.wilayah || "Kec. Tembalang"}`,
      stats: [
        { value: counts.komVerify, label: "Perlu Verifikasi", href: "#tugas", tab: "verifikasi", icon: ACCT_ICONS.check },
        { value: counts.komTasks, label: "Tugas Aktif", href: "#tugas", tab: "tugas", icon: ACCT_ICONS.briefcase }
      ],
      quickAccess: [
        { title: "Antrean Verifikasi", sub: "Periksa laporan warga baru", href: "#tugas", tab: "verifikasi", icon: ACCT_ICONS.check },
        { title: "Tugas Lapangan", sub: "Tindak lanjut & unggah bukti", href: "#tugas", tab: "tugas", icon: ACCT_ICONS.briefcase }
      ],
      prefTitle: "Pengaturan Wilayah",
      prefs: [
        { title: "Agenda Kerja Bakti", sub: `${(state.events || []).length} jadwal aktif di wilayah binaan`, href: "#komunitas", icon: ACCT_ICONS.pin },
        { id: "kom-toggle-notif", title: "Notifikasi Laporan Wilayah", sub: "Pemberitahuan otomatis untuk laporan masuk baru", icon: ACCT_ICONS.bell, badge: prefs.statusNotif ? "Aktif" : "Nonaktif", badgeOn: prefs.statusNotif }
      ],
      supportTitle: "Kewenangan & Keamanan",
      supports: [
        { id: "kom-sod-info", title: "Aturan Pemisahan Kewenangan (SoD)", sub: "Larangan menutup Tuntas laporan yang diverifikasi sendiri", icon: ACCT_ICONS.shield },
        { id: "kom-pw", title: "Ubah Kata Sandi Koordinator", sub: "komunitas@semarangkota.go.id", icon: ACCT_ICONS.lock }
      ],
      footerBtnHtml: `<button type="button" class="prof-action-bar is-danger" id="btn-sign-out">${ACCT_ICONS.logout}<span>Keluar Akun Komunitas</span></button>`
    });

    main.querySelectorAll("[data-go-task]").forEach((a) => a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); }));
    bindSignOutButton(document.getElementById("btn-sign-out"), u);
    document.getElementById("kom-toggle-notif").addEventListener("click", () => {
      prefs.statusNotif = !prefs.statusNotif; saveState(); showToast(prefs.statusNotif ? "Notifikasi wilayah aktif." : "Notifikasi wilayah dimatikan."); renderAccountView(main);
    });
    document.getElementById("kom-sod-info").addEventListener("click", () => {
      openModal(
        "Aturan Pemisahan Kewenangan Komunitas",
        "Menjaga objektivitas verifikasi lapangan.",
        `<p style="font-size:var(--text-sm); color:var(--ink-700); margin:0 0 12px;">Komunitas Lapangan dapat memverifikasi laporan awal dan menutup Tuntas tugas yang ditugaskan kepadanya, namun sistem otomatis mengunci tombol Tuntas pada laporan yang diverifikasi oleh akun yang sama.</p><div style="display:flex; justify-content:flex-end;"><button type="button" class="btn btn-primary" id="sod-ok">Mengerti</button></div>`,
        (r) => r.querySelector("#sod-ok").addEventListener("click", closeModal)
      );
    });
    document.getElementById("kom-pw").addEventListener("click", () => openPasswordModal("Ubah Kata Sandi Komunitas", "Kredensial koordinator wilayah."));
  }

  /* ---------- 4. PETUGAS DINAS ACCOUNT ---------- */
  function renderPetugasAccount(main, u) {
    const counts = getRoleQueueCounts();
    const prefs = ensureAccountPrefs();
    const canMerge = canRoleByRbac("petugas", "merge_duplicate");
    main.innerHTML = renderProfileShell({
      pageTitle: "Profil Dinas",
      toneClass: "is-petugas",
      avatarText: u.avatar,
      greeting: u.name,
      subtitle: `${u.agency} · petugas@semarangkota.go.id`,
      stats: [
        { value: counts.petQueue, label: "Tiket Dinas", href: "#tugas", tab: "laporan", icon: ACCT_ICONS.briefcase },
        { value: counts.petSvc, label: "Layanan Masuk", href: "#tugas", tab: "layanan", icon: ACCT_ICONS.doc }
      ],
      quickAccess: [
        { title: "Antrean Tiket", sub: "Kerjakan & unggah bukti tuntas", href: "#tugas", tab: "laporan", icon: ACCT_ICONS.briefcase },
        { title: "Layanan Masuk", sub: "Proses permohonan warga", href: "#tugas", tab: "layanan", icon: ACCT_ICONS.doc }
      ],
      prefTitle: "Operasional Unit",
      prefs: [
        { id: "pet-ops-info", title: "Kebijakan Pengalihan & Opsi B", sub: `Maks. 2x alih dinas · Gabung duplikat: ${canMerge ? "Aktif (1 Dinas)" : "Nonaktif (RBAC)"}`, icon: ACCT_ICONS.shield },
        { id: "pet-toggle-notif", title: "Peringatan Tiket Baru & Kritis", sub: `Notifikasi antrean ${u.agency}`, icon: ACCT_ICONS.bell, badge: prefs.statusNotif ? "Aktif" : "Nonaktif", badgeOn: prefs.statusNotif }
      ],
      supportTitle: "Kredensial & SLA",
      supports: [
        { id: "pet-pw", title: "Ubah Kata Sandi Dinas", sub: "Standar SLA: [SLA: ditetapkan dinas]", icon: ACCT_ICONS.lock },
        { title: "Peta Titik Dinas", sub: "Pantau sebaran laporan & Heatmap urgensi", href: "#peta", icon: ACCT_ICONS.pin }
      ],
      footerBtnHtml: `<button type="button" class="prof-action-bar is-danger" id="btn-sign-out">${ACCT_ICONS.logout}<span>Keluar Akun Dinas</span></button>`
    });

    main.querySelectorAll("[data-go-task]").forEach((a) => a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); }));
    bindSignOutButton(document.getElementById("btn-sign-out"), u);
    document.getElementById("pet-toggle-notif").addEventListener("click", () => {
      prefs.statusNotif = !prefs.statusNotif; saveState(); showToast(prefs.statusNotif ? "Notifikasi antrean aktif." : "Notifikasi antrean dimatikan."); renderAccountView(main);
    });
    document.getElementById("pet-ops-info").addEventListener("click", () => {
      openModal(
        "Ketentuan Operasional Petugas Dinas",
        u.agency,
        `<p style="font-size:var(--text-sm); color:var(--ink-700); margin:0 0 12px;">Pengalihan ke dinas lain dibatasi maksimal 2 kali (pengalihan ke-3 otomatis naik ke Admin). Sesuai Opsi B, petugas hanya dapat menggabungkan duplikat pada dinas & kecamatan yang sama dengan alasan tertulis wajib.</p><div style="display:flex; justify-content:flex-end;"><button type="button" class="btn btn-primary" id="po-ok">Mengerti</button></div>`,
        (r) => r.querySelector("#po-ok").addEventListener("click", closeModal)
      );
    });
    document.getElementById("pet-pw").addEventListener("click", () => openPasswordModal("Ubah Kata Sandi Dinas", `Kredensial untuk ${u.agency}.`));
  }

  /* ---------- 5. ADMIN / MODERATOR ACCOUNT ---------- */
  function renderAdminAccount(main, u) {
    const counts = getRoleQueueCounts();
    main.innerHTML = renderProfileShell({
      pageTitle: "Profil Admin",
      toneClass: "is-admin",
      avatarText: u.avatar,
      greeting: u.name,
      subtitle: "admin@semarangkota.go.id · Tata Kelola & RBAC",
      stats: [
        { value: counts.admEsc, label: "Eskalasi Aktif", href: "#tugas", tab: "eskalasi", icon: ACCT_ICONS.alert },
        { value: (state.auditLog || []).length, label: "Entri Audit", href: "#tugas", tab: "audit", icon: ACCT_ICONS.doc }
      ],
      quickAccess: [
        { title: "Matriks RBAC", sub: "Ubah hak akses peran secara live", href: "#tugas", tab: "rbac", icon: ACCT_ICONS.shield },
        { title: "Eskalasi & Audit", sub: "Tinjau antrean & log sistem", href: "#tugas", tab: "eskalasi", icon: ACCT_ICONS.alert }
      ],
      prefTitle: "Tata Kelola Sistem",
      prefs: [
        { title: "Moderasi Forum Warga", sub: `${counts.admMod} konten menunggu tinjauan moderator`, href: "#tugas", tab: "musyawarah", icon: ACCT_ICONS.chat },
        { id: "adm-antispam-info", title: "Pengamanan Anti-Spam Aktif", sub: "Forum jeda 3 dtk · Laporan jeda 5 dtk · Honeypot", icon: ACCT_ICONS.shield }
      ],
      supportTitle: "Keamanan Administrator",
      supports: [
        { id: "adm-pw", title: "Ubah Kata Sandi Administrator", sub: "Melindungi akses konfigurasi RBAC & moderasi", icon: ACCT_ICONS.lock },
        { id: "adm-sod", title: "Batasan Pemisahan Kewenangan", sub: "Admin tidak melapor & tidak menutup Tuntas langsung", icon: ACCT_ICONS.info }
      ],
      footerBtnHtml: `<button type="button" class="prof-action-bar is-danger" id="btn-sign-out">${ACCT_ICONS.logout}<span>Keluar Akun Admin</span></button>`
    });

    main.querySelectorAll("[data-go-task]").forEach((a) => a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); }));
    bindSignOutButton(document.getElementById("btn-sign-out"), u);
    document.getElementById("adm-antispam-info").addEventListener("click", () => {
      openModal(
        "Status Pengamanan Anti-Spam",
        "Aktif secara otomatis di seluruh halaman Forum Warga.",
        `<p style="font-size:var(--text-sm); color:var(--ink-700); margin:0 0 12px;">Sistem menerapkan jeda kirim 3 detik pada tanggapan Forum Warga, jeda 5 detik + alasan wajib pada pelaporan konten, deteksi duplikat, batas 2 tautan, blokir NIK/HP, dan honeypot anti-bot.</p><div style="display:flex; justify-content:flex-end;"><button type="button" class="btn btn-primary" id="as-ok">Tutup</button></div>`,
        (r) => r.querySelector("#as-ok").addEventListener("click", closeModal)
      );
    });
    document.getElementById("adm-sod").addEventListener("click", () => {
      openModal(
        "Batasan Peran Administrator",
        "Menjaga akuntabilitas tata kelola publik.",
        `<p style="font-size:var(--text-sm); color:var(--ink-700); margin:0 0 12px;">Admin bertugas mengatur Matriks RBAC, menangani eskalasi, memutus banding 1x, memisahkan duplikat keliru, dan memoderasi Forum Warga. Penutupan status Tuntas tetap menjadi kewenangan dinas/komunitas berwenang.</p><div style="display:flex; justify-content:flex-end;"><button type="button" class="btn btn-primary" id="asod-ok">Mengerti</button></div>`,
        (r) => r.querySelector("#asod-ok").addEventListener("click", closeModal)
      );
    });
    document.getElementById("adm-pw").addEventListener("click", () => openPasswordModal("Ubah Kata Sandi Administrator", "Kredensial tata kelola & RBAC."));
  }
