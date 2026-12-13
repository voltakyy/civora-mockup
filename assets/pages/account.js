"use strict";
/* ==========================================================================
   CIVORA — Separate Operational Workspace (#tugas) & 5 Distinct Role Account
   Pages (#akun): Guest, Warga, Komunitas, Petugas, Admin
   ========================================================================== */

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
            <a href="#akun" class="btn btn-outline btn-sm">Profil &amp; Akun</a>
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
     ROUTE: #akun — 5 Genuinely Distinct Account Pages (One Per Role)
     ======================================================================== */
  function renderAccountView(main) {
    const u = getUser();
    if (u.role === "admin") { renderAdminAccount(main, u); return; }
    if (u.role === "petugas") { renderPetugasAccount(main, u); return; }
    if (u.role === "komunitas") { renderKomunitasAccount(main, u); return; }
    if (u.role === "warga") { renderWargaAccount(main, u); return; }
    renderGuestAccount(main, u);
  }

  /* ---------- 1. GUEST ACCOUNT PAGE ---------- */
  function renderGuestAccount(main) {
    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Akses Tamu Publik</h1>
            <p class="ops-sub">Anda belum masuk ke akun CIVORA. Seluruh data keterbukaan publik tetap dapat dilihat tanpa login.</p>
          </div>
          <div class="ops-head-links">
            <a href="#masuk" class="btn btn-primary btn-sm">Masuk dengan OTP</a>
          </div>
        </header>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Tersedia Tanpa Login</h2></div>
            <ul class="acct-clean-list">
              <li>Membuka peta laporan interaktif (Pin Kategori &amp; Heatmap Urgensi)</li>
              <li>Memeriksa bukti foto sebelum &amp; sesudah pada laporan berstatus Tuntas</li>
              <li>Membaca direktori layanan harian, jam loket, dan syarat dokumen</li>
              <li>Membaca diskusi Forum Warga &amp; pantauan proyek transparansi kota</li>
            </ul>
            <div class="acct-card-foot">
              <a href="#peta" class="btn btn-outline btn-sm">Buka Peta Laporan</a>
              <a href="#layanan" class="btn btn-outline btn-sm">Lihat Layanan Harian</a>
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Aktif Setelah Masuk Akun Warga (OTP)</h2></div>
            <ul class="acct-clean-list">
              <li>Mengirim laporan masalah kota &amp; menyimpan draf otomatis saat offline</li>
              <li>Mengikuti pembaruan status laporan dan menerima notifikasi</li>
              <li>Mengajukan formulir layanan digital, mendukung usulan &amp; ikut kerja bakti</li>
              <li>Mengajukan sanggahan status Tuntas atau banding 1x bila laporan ditolak</li>
            </ul>
            <div class="acct-card-foot">
              <a href="#masuk" class="btn btn-action btn-sm">Masuk / Verifikasi OTP</a>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* ---------- 2. WARGA ACCOUNT PAGE ---------- */
  function renderWargaAccount(main, u) {
    const prefs = ensureAccountPrefs();
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const myEvents = (state.events || []).filter((ev) => (state.joinedEventIds || []).includes(ev.id));
    const districts = [
      "Tembalang", "Banyumanik", "Semarang Tengah", "Semarang Selatan",
      "Pedurungan", "Gayamsari", "Candisari", "Gajahmungkur", "Ngaliyan"
    ];

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Akun Warga</h1>
            <p class="ops-sub">${esc(prefs.displayName || u.name)} &middot; Terverifikasi OTP (+62 812-****-4410) &middot; Kec. ${esc(prefs.district)}</p>
          </div>
          <div class="ops-head-links">
            <a href="#tugas" class="btn btn-outline btn-sm" data-go-task="laporan">Laporan Saya (${myReports.length})</a>
            <button type="button" class="btn btn-danger-outline btn-sm" id="btn-sign-out">Keluar Akun</button>
          </div>
        </header>

        <div class="ops-stat-strip">
          <a href="#tugas" class="ops-stat" data-go-task="laporan"><span>Laporan Dipantau</span><strong class="tabular">${myReports.length}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="layanan"><span>Tiket Layanan</span><strong class="tabular">${state.serviceTickets.length}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="kegiatan"><span>Kerja Bakti Diikuti</span><strong class="tabular is-teal">${myEvents.length}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="draf"><span>Draf Offline</span><strong class="tabular">${loadDraft() ? 1 : 0}</strong></a>
        </div>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Identitas &amp; Domisili Warga</h2></div>
            <div class="panel-pad acct-form-stack">
              <div class="field">
                <label class="field-label" for="acct-display-name">Nama Tampilan</label>
                <div style="display:flex; gap:8px;">
                  <input type="text" id="acct-display-name" class="input" value="${esc(prefs.displayName || u.name)}" maxlength="48" />
                  <button type="button" class="btn btn-primary btn-sm" id="btn-save-name">Simpan</button>
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="acct-district-select">Wilayah Domisili (Kota Semarang)</label>
                <select id="acct-district-select" class="select">
                  ${districts.map((d) => `<option value="${esc(d)}" ${prefs.district === d ? "selected" : ""}>Kec. ${esc(d)}</option>`).join("")}
                </select>
              </div>
              <div class="acct-kv-list">
                <div><span>Nomor Ponsel OTP</span><strong class="tabular">+62 812-****-4410</strong></div>
                <div><span>Metadata Foto EXIF</span><strong>Dihapus otomatis saat unggah</strong></div>
              </div>
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Notifikasi &amp; Keamanan OTP</h2></div>
            <div class="panel-pad acct-form-stack">
              <button type="button" role="switch" aria-checked="${prefs.statusNotif}" class="acct-switch-row ${prefs.statusNotif ? "is-on" : ""}" id="pref-notif">
                <span>
                  <strong>Notifikasi Perubahan Status</strong>
                  <small>Kirim pemberitahuan saat laporan diverifikasi, ditindaklanjuti, atau tuntas.</small>
                </span>
                <span class="acct-switch-pill" aria-hidden="true">${prefs.statusNotif ? "Aktif" : "Nonaktif"}</span>
              </button>
              <div class="acct-sec-card">
                <strong>Verifikasi Nomor Ponsel</strong>
                <p>Perbarui nomor ponsel bila nomor OTP lama sudah tidak aktif.</p>
                <button type="button" class="btn btn-outline btn-sm" id="btn-otp-refresh">Perbarui Nomor HP (OTP)</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    main.querySelectorAll("[data-go-task]").forEach((a) => {
      a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); });
    });
    bindSignOutButton(document.getElementById("btn-sign-out"), u);

    document.getElementById("btn-save-name").addEventListener("click", () => {
      const val = (document.getElementById("acct-display-name")?.value || "").trim();
      if (val.length < 2) { showToast("Nama tampilan minimal 2 karakter.", "warning"); return; }
      prefs.displayName = val;
      saveState();
      updateChrome();
      showToast("Nama tampilan warga diperbarui.");
      renderAccountView(main);
    });
    document.getElementById("acct-district-select").addEventListener("change", (e) => {
      prefs.district = e.target.value;
      saveState();
      showToast(`Domisili disimpan: Kec. ${e.target.value}.`);
      renderAccountView(main);
    });
    document.getElementById("pref-notif").addEventListener("click", () => {
      prefs.statusNotif = !prefs.statusNotif;
      saveState();
      showToast(prefs.statusNotif ? "Notifikasi status aktif." : "Notifikasi status dimatikan.");
      renderAccountView(main);
    });
    document.getElementById("btn-otp-refresh").addEventListener("click", () => {
      openModal(
        "Perbarui Verifikasi Nomor HP (OTP)",
        "Masukkan nomor ponsel baru dan kode OTP simulasi (123456).",
        `
          <form id="otp-refresh-form" class="field" style="gap:12px;" novalidate>
            <div class="field"><label class="field-label" for="sec-phone">Nomor Ponsel Baru</label><input class="input tabular" id="sec-phone" value="081234564410" /></div>
            <div class="field"><label class="field-label" for="sec-otp">Kode OTP Simulasi (123456)</label><input class="input tabular" id="sec-otp" maxlength="6" placeholder="123456" /></div>
            <span class="field-error" id="sec-err" hidden></span>
            <div style="display:flex; gap:8px; justify-content:flex-end;">
              <button type="button" class="btn btn-outline" id="sec-cancel">Batal</button>
              <button type="submit" class="btn btn-primary">Simpan Verifikasi</button>
            </div>
          </form>
        `,
        (root) => {
          root.querySelector("#sec-cancel").addEventListener("click", closeModal);
          root.querySelector("#otp-refresh-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const otpEl = root.querySelector("#sec-otp");
            const err = root.querySelector("#sec-err");
            if ((otpEl.value || "").trim() !== "123456") {
              setFieldError(otpEl, err, "Masukkan kode OTP simulasi 123456.");
              return;
            }
            closeModal();
            showToast("Verifikasi nomor HP (OTP) diperbarui.");
          });
        }
      );
    });
  }

  /* ---------- 3. KOMUNITAS ACCOUNT PAGE ---------- */
  function renderKomunitasAccount(main, u) {
    const counts = getRoleQueueCounts();
    const prefs = ensureAccountPrefs();

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Akun Komunitas Lapangan</h1>
            <p class="ops-sub">${esc(u.name)} &middot; Wilayah binaan: ${esc(u.wilayah || "Kec. Tembalang")}</p>
          </div>
          <div class="ops-head-links">
            <a href="#tugas" class="btn btn-teal btn-sm" data-go-task="verifikasi">Antrean Verifikasi (${counts.komVerify})</a>
            <button type="button" class="btn btn-danger-outline btn-sm" id="btn-sign-out">Keluar Akun</button>
          </div>
        </header>

        <div class="ops-stat-strip">
          <a href="#tugas" class="ops-stat" data-go-task="verifikasi"><span>Perlu Verifikasi</span><strong class="tabular is-teal">${counts.komVerify}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="tugas"><span>Tugas Komunitas</span><strong class="tabular">${counts.komTasks}</strong></a>
          <a href="#komunitas" class="ops-stat"><span>Agenda Kerja Bakti</span><strong class="tabular">${(state.events || []).length}</strong></a>
          <div class="ops-stat"><span>Cakupan Wilayah</span><strong style="font-size:1rem;">${esc(u.wilayah || "Tembalang")}</strong></div>
        </div>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Profil Pengurus &amp; Wilayah</h2></div>
            <div class="panel-pad acct-form-stack">
              <div class="acct-kv-list">
                <div><span>Nama Unit Komunitas</span><strong>${esc(u.name)}</strong></div>
                <div><span>Email Koordinator</span><strong>komunitas@semarangkota.go.id</strong></div>
                <div><span>Status Penugasan</span><strong>Verifikator Wilayah Aktif</strong></div>
                <div><span>Cakupan Utama</span><strong>${esc(u.wilayah || "Kec. Tembalang")}</strong></div>
              </div>
              <div class="acct-policy-note">
                <strong>Aturan Pemisahan Kewenangan (SoD)</strong>
                <p>Komunitas dapat memverifikasi laporan awal dan menutup Tuntas tugas yang dibebankan ke Komunitas, namun dilarang menutup laporan yang diverifikasi oleh akun yang sama.</p>
              </div>
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Preferensi &amp; Keamanan Akun</h2></div>
            <div class="panel-pad acct-form-stack">
              <button type="button" role="switch" aria-checked="${prefs.statusNotif}" class="acct-switch-row ${prefs.statusNotif ? "is-on" : ""}" id="pref-notif">
                <span>
                  <strong>Pemberitahuan Laporan Masuk Wilayah</strong>
                  <small>Tampilkan notifikasi saat ada laporan baru di wilayah binaan Anda.</small>
                </span>
                <span class="acct-switch-pill" aria-hidden="true">${prefs.statusNotif ? "Aktif" : "Nonaktif"}</span>
              </button>
              <div class="acct-sec-card">
                <strong>Kata Sandi Koordinator</strong>
                <p>Ganti kata sandi secara berkala untuk menjaga integritas verifikasi lapangan.</p>
                <button type="button" class="btn btn-outline btn-sm" id="btn-pw-kom">Ubah Kata Sandi</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    main.querySelectorAll("[data-go-task]").forEach((a) => {
      a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); });
    });
    bindSignOutButton(document.getElementById("btn-sign-out"), u);
    document.getElementById("pref-notif").addEventListener("click", () => {
      prefs.statusNotif = !prefs.statusNotif;
      saveState();
      showToast(prefs.statusNotif ? "Notifikasi wilayah aktif." : "Notifikasi wilayah dimatikan.");
      renderAccountView(main);
    });
    document.getElementById("btn-pw-kom").addEventListener("click", () => {
      openPasswordModal("Ubah Kata Sandi Komunitas", "Berlaku untuk akun koordinator lapangan.");
    });
  }

  /* ---------- 4. PETUGAS DINAS ACCOUNT PAGE ---------- */
  function renderPetugasAccount(main, u) {
    const counts = getRoleQueueCounts();
    const prefs = ensureAccountPrefs();
    const canMerge = canRoleByRbac("petugas", "merge_duplicate");

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Akun Petugas Dinas</h1>
            <p class="ops-sub">${esc(u.name)} &middot; Unit Pelaksana: ${esc(u.agency)}</p>
          </div>
          <div class="ops-head-links">
            <a href="#tugas" class="btn btn-primary btn-sm" data-go-task="laporan">Buka Antrean Dinas (${counts.petQueue})</a>
            <button type="button" class="btn btn-danger-outline btn-sm" id="btn-sign-out">Keluar Akun</button>
          </div>
        </header>

        <div class="ops-stat-strip">
          <a href="#tugas" class="ops-stat" data-go-task="laporan"><span>Tiket Laporan Dinas</span><strong class="tabular">${counts.petQueue}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="layanan"><span>Layanan Harian Masuk</span><strong class="tabular">${counts.petSvc}</strong></a>
          <div class="ops-stat"><span>Batas Pengalihan</span><strong class="tabular">Maks. 2x</strong></div>
          <div class="ops-stat"><span>Gabung Duplikat (Opsi B)</span><strong style="font-size:0.95rem;">${canMerge ? "Aktif (1 Dinas)" : "Nonaktif (RBAC)"}</strong></div>
        </div>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Kredensial Unit &amp; Ketentuan Tugas</h2></div>
            <div class="panel-pad acct-form-stack">
              <div class="acct-kv-list">
                <div><span>Instansi / Unit</span><strong>${esc(u.agency)}</strong></div>
                <div><span>Email Kedinasan</span><strong>petugas@semarangkota.go.id</strong></div>
                <div><span>Standar SLA</span><strong>[SLA: ditetapkan dinas]</strong></div>
                <div><span>Syarat Tutup Tuntas</span><strong>Wajib minimal 1 foto bukti terbuka</strong></div>
              </div>
              <div class="acct-policy-note">
                <strong>Aturan Eskalasi &amp; Pengalihan</strong>
                <p>Pengalihan ke dinas lain maksimal 2 kali. Pengalihan ke-3 atau tiket melewati [BATAS WAKTU] otomatis naik ke antrean Admin.</p>
              </div>
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Notifikasi Tiket &amp; Keamanan Dinas</h2></div>
            <div class="panel-pad acct-form-stack">
              <button type="button" role="switch" aria-checked="${prefs.statusNotif}" class="acct-switch-row ${prefs.statusNotif ? "is-on" : ""}" id="pref-notif">
                <span>
                  <strong>Peringatan Tiket Baru &amp; Kritis</strong>
                  <small>Notifikasi langsung saat laporan terverifikasi masuk ke antrean ${esc(u.agency)}.</small>
                </span>
                <span class="acct-switch-pill" aria-hidden="true">${prefs.statusNotif ? "Aktif" : "Nonaktif"}</span>
              </button>
              <div class="acct-sec-card">
                <strong>Kata Sandi Akun Dinas</strong>
                <p>Semua tindakan petugas (tindak lanjut, pengalihan, penggabungan, bukti tuntas) tercatat otomatis di Jejak Audit.</p>
                <button type="button" class="btn btn-outline btn-sm" id="btn-pw-pet">Ubah Kata Sandi Dinas</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    main.querySelectorAll("[data-go-task]").forEach((a) => {
      a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); });
    });
    bindSignOutButton(document.getElementById("btn-sign-out"), u);
    document.getElementById("pref-notif").addEventListener("click", () => {
      prefs.statusNotif = !prefs.statusNotif;
      saveState();
      showToast(prefs.statusNotif ? "Notifikasi antrean dinas aktif." : "Notifikasi antrean dinas dimatikan.");
      renderAccountView(main);
    });
    document.getElementById("btn-pw-pet").addEventListener("click", () => {
      openPasswordModal("Ubah Kata Sandi Petugas Dinas", `Kredensial untuk ${u.agency}.`);
    });
  }

  /* ---------- 5. ADMIN / MODERATOR ACCOUNT PAGE ---------- */
  function renderAdminAccount(main, u) {
    const counts = getRoleQueueCounts();
    const auditCount = (state.auditLog || []).length;

    main.innerHTML = `
      <div class="container">
        <header class="ops-head">
          <div>
            <h1>Akun Administrator</h1>
            <p class="ops-sub">${esc(u.name)} &middot; admin@semarangkota.go.id &middot; Hak Akses Penuh Tata Kelola &amp; RBAC</p>
          </div>
          <div class="ops-head-links">
            <a href="#tugas" class="btn btn-outline btn-sm" data-go-task="rbac">Kelola Matriks RBAC</a>
            <button type="button" class="btn btn-danger-outline btn-sm" id="btn-sign-out">Keluar Akun</button>
          </div>
        </header>

        <div class="ops-stat-strip">
          <a href="#tugas" class="ops-stat" data-go-task="eskalasi"><span>Eskalasi Aktif</span><strong class="tabular ${counts.admEsc ? "is-danger" : ""}">${counts.admEsc}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="duplikat"><span>Duplikat Digabung</span><strong class="tabular">${counts.admMerged}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="musyawarah"><span>Moderasi Forum</span><strong class="tabular">${counts.admMod}</strong></a>
          <a href="#tugas" class="ops-stat" data-go-task="audit"><span>Entri Jejak Audit</span><strong class="tabular">${auditCount}</strong></a>
        </div>

        <div class="ops-split">
          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Sesi Administrator &amp; Pengamanan Aktif</h2></div>
            <div class="panel-pad acct-form-stack">
              <div class="acct-kv-list">
                <div><span>Akun Aktif</span><strong>${esc(u.name)}</strong></div>
                <div><span>Email Tata Kelola</span><strong>admin@semarangkota.go.id</strong></div>
                <div><span>Anti-Spam Forum Warga</span><strong>Jeda 3 dtk &middot; Honeypot &middot; Blokir NIK/HP</strong></div>
                <div><span>Anti-Spam Pelaporan Konten</span><strong>Jeda 5 dtk &middot; Alasan &amp; Pernyataan Wajib</strong></div>
              </div>
              <div class="acct-card-foot" style="padding-top:4px;">
                <a href="#tugas" class="btn btn-primary btn-sm" data-go-task="rbac">Ubah Matriks RBAC</a>
                <a href="#tugas" class="btn btn-outline btn-sm" data-go-task="audit">Buka Jejak Audit</a>
              </div>
            </div>
          </section>

          <section class="ops-surface">
            <div class="ops-surface-head"><h2>Keamanan &amp; Batasan Peran Admin</h2></div>
            <div class="panel-pad acct-form-stack">
              <div class="acct-policy-note">
                <strong>Batasan Pemisahan Kewenangan</strong>
                <p>Admin tidak membuat laporan warga dan tidak menutup status Tuntas secara langsung (wewenang dinas/komunitas berwenang). Seluruh perubahan RBAC, eskalasi, dan pemisahan duplikat wajib alasan dan tercatat permanen di Jejak Audit.</p>
              </div>
              <div class="acct-sec-card">
                <strong>Kredensial Administrator</strong>
                <p>Perbarui kata sandi administrator secara rutin untuk melindungi akses konfigurasi RBAC.</p>
                <button type="button" class="btn btn-outline btn-sm" id="btn-pw-adm">Ubah Kata Sandi Admin</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    main.querySelectorAll("[data-go-task]").forEach((a) => {
      a.addEventListener("click", () => { ui.akunTab = a.getAttribute("data-go-task"); });
    });
    bindSignOutButton(document.getElementById("btn-sign-out"), u);
    document.getElementById("btn-pw-adm").addEventListener("click", () => {
      openPasswordModal("Ubah Kata Sandi Administrator", "Kredensial dengan kewenangan tata kelola & RBAC.");
    });
  }
