"use strict";
  function renderAccountView(main) {
    const u = getUser();
    if (!state.accountPrefs) {
      state.accountPrefs = {
        district: "Tembalang",
        defaultAnonymous: true,
        statusNotif: true,
      };
    }
    const prefs = state.accountPrefs;
    const shortIntro =
      u.role === "guest"
        ? "Akses baca publik aktif. Masuk lewat OTP untuk melapor dan memantau layanan."
        : u.role === "warga"
        ? "Akun warga terverifikasi OTP. Identitas pribadi disembunyikan dari publik."
        : `Ruang tugas aktif untuk ${u.shortRole} Kota Semarang.`;

    const districts = [
      "Tembalang",
      "Banyumanik",
      "Semarang Tengah",
      "Semarang Selatan",
      "Pedurungan",
      "Gayamsari",
      "Candisari",
      "Gajahmungkur",
      "Semarang Barat",
      "Semarang Timur",
      "Semarang Utara",
    ];

    const roleSpecs = {
      guest: {
        can: [
          "Memantau peta laporan geospasial dan status terbuka Kota Semarang",
          "Memeriksa foto bukti tuntas sebelum dan sesudah penanganan",
          "Membaca katalog layanan harian, syarat dokumen, dan diskusi warga",
        ],
        boundary: "Masuk via OTP diperlukan untuk membuat laporan, mengajukan layanan digital, atau berpartisipasi di musyawarah.",
        shortcuts: [
          { label: "Buka Peta Laporan", href: "#peta" },
          { label: "Katalog Layanan", href: "#layanan" },
          { label: "Arsip Bukti Tuntas", href: "#transparansi" },
          { label: "Forum Warga", href: "#musyawarah" },
        ],
      },
      warga: {
        can: [
          "Membuat laporan isu geospasial berpeta dengan perlindungan privasi & hapus EXIF otomatis",
          "Mengajukan layanan harian digital dan melacak status pengajuan",
          "Ikut musyawarah warga, kerja bakti, menyanggah status Tuntas, dan banding 1x bila Ditolak",
        ],
        boundary: "Tidak dapat mengubah status disposisi petugas dinas atau menggabungkan laporan warga lain.",
        shortcuts: [
          { label: "+ Buat Laporan Baru", href: "#lapor" },
          { label: "Ajukan Layanan", href: "#layanan" },
          { label: "Forum Warga", href: "#musyawarah" },
          { label: "Agenda Kerja Bakti", href: "#komunitas" },
        ],
      },
      komunitas: {
        can: [
          "Memverifikasi kesesuaian laporan lapangan di wilayah Kota Semarang",
          "Mengelola agenda kerja bakti dan aksi kolaborasi warga",
          "Menutup Tuntas khusus laporan yang ditugaskan kepada komunitas",
        ],
        boundary: "Aturan pemisahan tugas: tidak boleh memverifikasi dan menutup Tuntas pada laporan yang sama.",
        shortcuts: [
          { label: "Daftar Laporan", href: "#laporan" },
          { label: "Kelola Kerja Bakti", href: "#komunitas" },
          { label: "Peta Wilayah", href: "#peta" },
          { label: "Forum Warga", href: "#musyawarah" },
        ],
      },
      petugas: {
        can: [
          "Menerima laporan terverifikasi dan memperbarui status Ditindaklanjuti",
          "Mengalihkan laporan ke dinas berwenang lain (maksimal 2 kali sebelum eskalasi Admin)",
          "Mengunggah foto bukti penanganan untuk menutup status Tuntas",
        ],
        boundary: "Pengalihan ke-3 dan laporan diam melewati [BATAS WAKTU] otomatis naik ke Admin.",
        shortcuts: [
          { label: "Daftar Laporan", href: "#laporan" },
          { label: "Peta Laporan Dinas", href: "#peta" },
          { label: "Layanan Harian", href: "#layanan" },
          { label: "Arsip Bukti Tuntas", href: "#transparansi" },
        ],
      },
      admin: {
        can: [
          "Menggabungkan laporan duplikat dan memisahkan kembali bila keliru",
          "Menangani banding 1x laporan Ditolak serta eskalasi [BATAS WAKTU] & pengalihan >2x",
          "Moderasi topik musyawarah dan menjaga kualitas data lintas wilayah",
        ],
        boundary: "Setiap keputusan moderasi dan pemisahan laporan wajib menyertakan alasan tertulis pada riwayat.",
        shortcuts: [
          { label: "Daftar Laporan", href: "#laporan" },
          { label: "Moderasi Forum Warga", href: "#musyawarah" },
          { label: "Peta Sebaran Wilayah", href: "#peta" },
          { label: "Transparansi Bukti", href: "#transparansi" },
        ],
      },
    };
    const spec = roleSpecs[u.role] || roleSpecs.guest;

    main.innerHTML = `
      <div class="container">
        <section class="profile-header" aria-label="Profil akun">
          <div class="profile-top-row">
            <div class="profile-identity">
              <div class="profile-avatar-lg" aria-hidden="true">${esc(u.avatar)}</div>
              <div>
                <h1>${esc(u.name)}</h1>
                <p class="profile-summary">${esc(shortIntro)}</p>
              </div>
            </div>
            ${
              u.role === "guest"
                ? `<button type="button" class="btn btn-action" id="btn-otp-login">Masuk via OTP</button>`
                : `<button type="button" class="btn btn-outline-light" id="btn-sign-out">Keluar Akun</button>`
            }
          </div>

          <details class="access-disclosure">
            <summary>
              <span class="access-sum-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span>Hak Akses &amp; Pintasan Peran (${esc(u.shortRole)})</span>
              </span>
              <span class="access-sum-right">
                <span class="tabular">${spec.can.length} kewenangan &middot; ${spec.shortcuts.length} pintasan</span>
                <svg class="access-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
              </span>
            </summary>
            <div class="access-disclosure-body">
              <div class="access-grid">
                <div>
                  <div class="access-col-title">Kewenangan Aktif</div>
                  <ul class="access-list">
                    ${spec.can
                      .map(
                        (item) => `
                        <li>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:2px;" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                          <span>${esc(item)}</span>
                        </li>
                      `
                      )
                      .join("")}
                  </ul>
                  <div class="access-boundary">${esc(spec.boundary)}</div>
                </div>
                <div>
                  <div class="access-col-title">Pintasan Cepat Peran</div>
                  <div class="access-shortcuts">
                    ${spec.shortcuts
                      .map(
                        (sc) => `
                        <a href="${esc(sc.href)}" class="access-shortcut-btn">
                          <span>${esc(sc.label)}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </a>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              </div>
            </div>
          </details>
        </section>

        <div class="${u.role === "admin" || u.role === "petugas" || u.role === "komunitas" ? "acct-stack-layout" : "grid-12"}">
          <div class="${u.role === "admin" || u.role === "petugas" || u.role === "komunitas" ? "acct-workspace-full" : "col-8 acct-workspace-order"}" id="role-workspace"></div>

          <aside class="${u.role === "admin" || u.role === "petugas" || u.role === "komunitas" ? "acct-settings-wide" : "col-4 acct-aside-order"}" aria-label="Pengaturan akun dan privasi">
            ${
              u.role === "guest"
                ? `
                  <section class="acct-settings-box">
                    <div class="acct-settings-head">
                      <h2>Anda Belum Masuk</h2>
                      <p>Masuk dengan nomor ponsel (OTP) untuk mengatur wilayah domisili, mode anonim, dan notifikasi status.</p>
                    </div>
                    <a href="#masuk" class="btn btn-primary btn-block">Masuk ke Akun CIVORA</a>
                    <div class="tag-subtle" style="border-top:1px solid var(--border-hairline); padding-top:var(--s-3);">
                      Sebagai tamu publik, Anda tetap dapat memantau peta laporan dan memeriksa bukti tuntas terbuka.
                    </div>
                  </section>
                `
                : `
                  <section class="acct-settings-box">
                    <div class="acct-settings-head">
                      <h2>Profil &amp; Pengaturan Akun</h2>
                      <p>Kelola nama tampilan, wilayah domisili, privasi, dan keamanan akun Anda.</p>
                    </div>

                    <div class="acct-meta-list">
                      <div class="acct-meta-row">
                        <span>Status Sesi</span>
                        <strong>${u.role === "warga" ? "Terverifikasi OTP" : "Akun Tugas Aktif"}</strong>
                      </div>
                      <div class="acct-meta-row">
                        <span>Peran Aktif</span>
                        <strong>${esc(u.shortRole)}</strong>
                      </div>
                      <div class="acct-meta-row">
                        <span>Kontak Terdaftar</span>
                        <strong>${u.role === "warga" ? "+62 812-****-4410" : esc(u.role) + "@semarangkota.go.id"}</strong>
                      </div>
                    </div>

                    <div>
                      <label class="label" for="acct-display-name">Nama Tampilan (Privat)</label>
                      <div style="display:flex; gap:var(--s-2);">
                        <input type="text" id="acct-display-name" class="input" value="${esc(prefs.displayName || u.name)}" maxlength="48" />
                        <button type="button" class="btn btn-outline btn-sm" id="btn-save-name" style="flex-shrink:0;">Simpan</button>
                      </div>
                    </div>

                    <div>
                      <label class="label" for="acct-district-select">Wilayah Domisili (Kota Semarang)</label>
                      <select id="acct-district-select" class="select">
                        ${districts.map((d) => `<option value="${esc(d)}" ${prefs.district === d ? "selected" : ""}>Kec. ${esc(d)}</option>`).join("")}
                      </select>
                    </div>

                    <div style="display:grid; gap:var(--s-2);">
                      <button type="button" role="switch" aria-checked="${prefs.defaultAnonymous}" class="acct-switch-row ${prefs.defaultAnonymous ? "is-on" : ""}" id="pref-anon">
                        <span>
                          <strong>Mode Anonim Default</strong>
                          <small>Nama dan kontak tidak ditampilkan pada halaman laporan publik.</small>
                        </span>
                        <span class="acct-switch-pill" aria-hidden="true">${prefs.defaultAnonymous ? "Aktif" : "Nonaktif"}</span>
                      </button>

                      <button type="button" role="switch" aria-checked="${prefs.statusNotif}" class="acct-switch-row ${prefs.statusNotif ? "is-on" : ""}" id="pref-notif">
                        <span>
                          <strong>Notifikasi Perubahan Status</strong>
                          <small>Terima pemberitahuan saat laporan diverifikasi, ditindaklanjuti, atau tuntas.</small>
                        </span>
                        <span class="acct-switch-pill" aria-hidden="true">${prefs.statusNotif ? "Aktif" : "Nonaktif"}</span>
                      </button>
                    </div>

                    <div class="acct-security-box">
                      <div class="acct-security-title">Keamanan Akun</div>
                      <button type="button" class="btn btn-outline btn-block" id="btn-account-security">
                        ${u.role === "warga" ? "Perbarui Verifikasi Nomor HP (OTP)" : "Ubah Kata Sandi Akun"}
                      </button>
                    </div>

                    <div class="tag-subtle" style="border-top:1px solid var(--border-hairline); padding-top:var(--s-3);">
                      Penghapusan metadata lokasi EXIF pada foto unggahan selalu aktif demi keamanan pelapor.
                    </div>
                  </section>
                `
            }
          </aside>
        </div>
      </div>
    `;

    const otpBtn = document.getElementById("btn-otp-login");
    if (otpBtn) {
      otpBtn.addEventListener("click", () => {
        ui.returnHash = "#akun";
        navigate("#masuk");
      });
    }

    const signOutBtn = document.getElementById("btn-sign-out");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => {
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

    const saveNameBtn = document.getElementById("btn-save-name");
    if (saveNameBtn) {
      saveNameBtn.addEventListener("click", () => {
        const val = (document.getElementById("acct-display-name")?.value || "").trim();
        if (val.length < 2) {
          showToast("Nama tampilan minimal 2 karakter.", "warning");
          return;
        }
        state.accountPrefs.displayName = val;
        saveState();
        showToast("Nama tampilan berhasil diperbarui.", "success");
      });
    }

    const secBtn = document.getElementById("btn-account-security");
    if (secBtn) {
      secBtn.addEventListener("click", () => {
        if (u.role === "warga") {
          openModal(
            "Perbarui Verifikasi OTP",
            "Pastikan nomor ponsel Anda masih aktif untuk menerima pemberitahuan status laporan.",
            `
              <form id="otp-refresh-form" class="field" style="gap:var(--s-3);" novalidate>
                <div class="field"><label class="field-label" for="sec-phone">Nomor Ponsel Baru</label><input class="input tabular" id="sec-phone" placeholder="081234567890" value="081234564410" /></div>
                <div class="field"><label class="field-label" for="sec-otp">Kode OTP Simulasi (123456)</label><input class="input tabular" id="sec-otp" maxlength="6" placeholder="123456" /></div>
                <div style="display:flex; gap:var(--s-2); justify-content:flex-end;">
                  <button type="button" class="btn btn-outline" id="sec-cancel">Batal</button>
                  <button type="submit" class="btn btn-primary">Simpan Verifikasi</button>
                </div>
              </form>
            `,
            (root) => {
              root.querySelector("#sec-cancel").addEventListener("click", closeModal);
              root.querySelector("#otp-refresh-form").addEventListener("submit", (e) => {
                e.preventDefault();
                if (root.querySelector("#sec-otp").value.trim() !== "123456") {
                  showToast("Masukkan kode OTP simulasi 123456.", "warning");
                  return;
                }
                closeModal();
                addAudit("Warga memperbarui verifikasi nomor ponsel (OTP).");
                saveState();
                showToast("Verifikasi nomor ponsel berhasil diperbarui.", "success");
              });
            }
          );
        } else {
          openModal(
            "Ubah Kata Sandi Akun",
            "Gunakan minimal 8 karakter untuk menjaga keamanan ruang tugas Anda.",
            `
              <form id="pw-change-form" class="field" style="gap:var(--s-3);" novalidate>
                <div class="field"><label class="field-label" for="pw-old">Kata Sandi Saat Ini</label><input class="input" type="password" id="pw-old" required /></div>
                <div class="field"><label class="field-label" for="pw-new">Kata Sandi Baru</label><input class="input" type="password" id="pw-new" required minlength="8" /></div>
                <div class="field"><label class="field-label" for="pw-conf">Ulangi Kata Sandi Baru</label><input class="input" type="password" id="pw-conf" required minlength="8" /></div>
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
                const nw = root.querySelector("#pw-new").value;
                const cf = root.querySelector("#pw-conf").value;
                if (nw.length < 8) {
                  showToast("Kata sandi baru minimal 8 karakter.", "warning");
                  return;
                }
                if (nw !== cf) {
                  showToast("Konfirmasi kata sandi tidak cocok.", "warning");
                  return;
                }
                closeModal();
                addAudit(`${u.shortRole} memperbarui kata sandi akun.`);
                saveState();
                showToast("Kata sandi berhasil diperbarui.", "success");
              });
            }
          );
        }
      });
    }

    const districtSel = document.getElementById("acct-district-select");
    if (districtSel) {
      districtSel.addEventListener("change", () => {
        state.accountPrefs.district = districtSel.value;
        saveState();
        showToast(`Wilayah domisili disimpan: Kec. ${districtSel.value}.`, "success");
      });
    }

    const anonBtn = document.getElementById("pref-anon");
    if (anonBtn) {
      anonBtn.addEventListener("click", () => {
        state.accountPrefs.defaultAnonymous = !state.accountPrefs.defaultAnonymous;
        saveState();
        renderAccountView(main);
        showToast(state.accountPrefs.defaultAnonymous ? "Mode anonim default diaktifkan." : "Mode anonim default dimatikan.", "info");
      });
    }

    const notifBtn = document.getElementById("pref-notif");
    if (notifBtn) {
      notifBtn.addEventListener("click", () => {
        state.accountPrefs.statusNotif = !state.accountPrefs.statusNotif;
        saveState();
        renderAccountView(main);
        showToast(state.accountPrefs.statusNotif ? "Notifikasi pembaruan status aktif." : "Notifikasi pembaruan status dimatikan.", "info");
      });
    }

    const host = document.getElementById("role-workspace");
    if (u.role === "guest" || u.role === "warga") renderWargaWorkspace(host, u);
    else if (u.role === "komunitas") renderKomunitasWorkspace(host, u);
    else if (u.role === "petugas") renderPetugasWorkspace(host, u);
    else if (u.role === "admin") renderAdminWorkspace(host, u);
  }

