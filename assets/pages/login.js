"use strict";
  function ensureActiveTabVisible(container) {
    const active = container && container.querySelector('.tab-btn[aria-selected="true"]');
    if (active && typeof active.scrollIntoView === "function") {
      active.scrollIntoView({ inline: "nearest", block: "nearest" });
    }
  }

  /* ========================================================================
     VIEW 6: AKUN & RUANG TUGAS (#akun) — Clean Citizen View, No Demo Clutter
     ======================================================================== */
  /* ========================================================================
     VIEW 10A: HALAMAN MASUK (#masuk) - Layar penuh, gaya tirai Navy CIVORA
     ======================================================================== */
  let authResendTimer = null;

  function renderLoginView(main) {
    if (authResendTimer) {
      clearInterval(authResendTimer);
      authResendTimer = null;
    }
    if (!ui.auth) {
      ui.auth = { tab: "warga", step: 1, phone: "", consent: false, staffRole: "petugas", resendAt: 0, error: "" };
    }
    const a = ui.auth;
    const u = getUser();
    const totalReports = state.reports.length;
    const tuntasCount = state.reports.filter((r) => r.status === "tuntas").length;
    const svcCount = DATA.SERVICES.length;

    const logoSvg = (ring) => `
      <svg viewBox="0 0 100 100" width="40" height="40" aria-hidden="true">
        <path d="M76.05 28.14 A34 34 0 1 0 76.05 71.86" fill="none" stroke="${ring}" stroke-width="12" stroke-linecap="round" />
        <path fill-rule="evenodd" fill="#F2994A" d="M50 70 C50 70 37 56 37 46 A13 13 0 0 1 63 46 C63 56 50 70 50 70Z M50 41 a5 5 0 1 0 0.01 0Z" />
        <circle cx="84" cy="50" r="6" fill="#3CC7BC" />
      </svg>`;

    const maskPhone = (p) => {
      const d = p.replace(/\D/g, "").replace(/^0/, "");
      if (d.length < 6) return `+62 ${d}`;
      return `+62 ${d.slice(0, 3)}-****-${d.slice(-4)}`;
    };

    const staffRoles = [
      { id: "komunitas", title: "Komunitas Lapangan", desc: "RT/RW, relawan, pengurus kampung" },
      { id: "petugas", title: "Petugas Dinas Teknis", desc: "Menindaklanjuti dan unggah bukti tuntas" },
      { id: "admin", title: "Admin / Moderator", desc: "Kualitas data, duplikat, banding" },
    ];

    const errorBox = a.error
      ? `<div class="auth-error" role="alert">${esc(a.error)}</div>`
      : "";

    let formHtml = "";
    if (u.role !== "guest") {
      formHtml = `
        <div class="auth-signed">
          <div class="auth-signed-avatar" aria-hidden="true">${esc(u.avatar)}</div>
          <div>
            <h2 class="auth-title">Anda sudah masuk</h2>
            <p class="auth-sub">Sesi aktif sebagai <strong>${esc(u.name)}</strong> (${esc(u.shortRole)}).</p>
          </div>
          <div class="auth-actions-col">
            <a href="#akun" class="btn btn-primary btn-block">Buka Akun Saya</a>
            <button type="button" class="btn btn-outline btn-block" id="auth-switch">Keluar &amp; Ganti Akun</button>
          </div>
        </div>`;
    } else if (a.tab === "warga" && a.step === 1) {
      formHtml = `
        <form class="auth-form" id="auth-phone-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 1 dari 2">
            <span class="auth-step is-active">1. Nomor ponsel</span>
            <span class="auth-step">2. Kode OTP</span>
          </div>
          ${errorBox}
          <div class="auth-field">
            <label class="label" for="auth-phone">Nomor ponsel aktif</label>
            <div class="auth-phone-wrap">
              <span class="auth-phone-prefix" aria-hidden="true">+62</span>
              <input type="tel" id="auth-phone" class="input" inputmode="numeric" autocomplete="tel-national" placeholder="812 3456 7890" value="${esc(a.phone)}" aria-describedby="auth-phone-help" />
            </div>
            <small id="auth-phone-help" class="auth-help">Kode verifikasi dikirim lewat SMS atau WhatsApp. Nomor tidak ditampilkan ke publik.</small>
          </div>
          <label class="auth-check">
            <input type="checkbox" id="auth-consent" ${a.consent ? "checked" : ""} />
            <span>Saya setuju data saya diproses untuk layanan CIVORA sesuai [KEBIJAKAN PRIVASI: diverifikasi Pemkot].</span>
          </label>
          <button type="submit" class="btn btn-action btn-block">Kirim Kode OTP</button>
        </form>`;
    } else if (a.tab === "warga" && a.step === 2) {
      const left = Math.max(0, Math.ceil((a.resendAt - Date.now()) / 1000));
      formHtml = `
        <form class="auth-form" id="auth-otp-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 2 dari 2">
            <span class="auth-step is-done">1. Nomor ponsel</span>
            <span class="auth-step is-active">2. Kode OTP</span>
          </div>
          <p class="auth-sub">Kode 6 digit dikirim ke <strong class="tabular">${esc(maskPhone(a.phone))}</strong>.
            <button type="button" class="auth-link-btn" id="auth-change-phone">Ubah nomor</button>
          </p>
          ${errorBox}
          <fieldset class="auth-otp" aria-label="Kode OTP 6 digit">
            ${[0, 1, 2, 3, 4, 5]
              .map((i) => `<input class="auth-otp-box tabular" type="text" inputmode="numeric" maxlength="1" autocomplete="${i === 0 ? "one-time-code" : "off"}" aria-label="Digit ${i + 1}" data-otp="${i}" />`)
              .join("")}
          </fieldset>
          <div class="auth-demo-note">Mode demo: gunakan kode <strong class="tabular">123456</strong>.</div>
          <button type="submit" class="btn btn-action btn-block">Verifikasi &amp; Masuk</button>
          <div class="auth-resend">
            <span id="auth-resend-label">${left > 0 ? `Kirim ulang dalam <strong class="tabular">${left}</strong> detik` : "Tidak menerima kode?"}</span>
            <button type="button" class="auth-link-btn" id="auth-resend" ${left > 0 ? "disabled" : ""}>Kirim ulang</button>
          </div>
        </form>`;
    } else {
      formHtml = `
        <form class="auth-form" id="auth-staff-form" novalidate>
          ${errorBox}
          <fieldset class="auth-role-list">
            <legend class="label">Peran tugas</legend>
            ${staffRoles
              .map(
                (r) => `
                <label class="auth-role ${a.staffRole === r.id ? "is-checked" : ""}">
                  <input type="radio" name="auth-role" value="${r.id}" ${a.staffRole === r.id ? "checked" : ""} />
                  <span>
                    <strong>${esc(r.title)}</strong>
                    <small>${esc(r.desc)}</small>
                  </span>
                </label>`
              )
              .join("")}
          </fieldset>
          <div class="auth-field">
            <label class="label" for="auth-email">Email kedinasan</label>
            <input type="email" id="auth-email" class="input" autocomplete="username" placeholder="nama@[domain-dinas]" value="demo.${esc(a.staffRole)}@civora.id" />
          </div>
          <div class="auth-field">
            <label class="label" for="auth-pass">Kata sandi</label>
            <div class="auth-pass-wrap">
              <input type="password" id="auth-pass" class="input" autocomplete="current-password" value="civora2026" />
              <button type="button" class="auth-pass-toggle" id="auth-pass-toggle" aria-pressed="false" aria-controls="auth-pass">Tampilkan</button>
            </div>
            <small class="auth-help">Lupa kata sandi? Hubungi [ADMIN SISTEM: diverifikasi Pemkot].</small>
          </div>
          <div class="auth-demo-note">Mode demo: kredensial sudah terisi untuk peran yang dipilih.</div>
          <button type="submit" class="btn btn-primary btn-block">Masuk Ruang Tugas</button>
        </form>`;
    }

    main.innerHTML = `
      <div class="auth-shell">
        <aside class="auth-panel" aria-label="Tentang CIVORA">
          <a href="#beranda" class="auth-brand" aria-label="Kembali ke beranda CIVORA">
            ${logoSvg("#F4F7FA")}
            <span class="auth-brand-text"><span>civora</span><small>Kota Semarang</small></span>
          </a>

          <div class="auth-panel-body">
            <h1 class="auth-panel-title">Satu akun untuk laporan, layanan, dan musyawarah warga.</h1>
            <ul class="auth-trust">
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span><strong>Identitas terlindungi</strong>Nama dan nomor ponsel tidak tampil di peta publik.</span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/></svg>
                <span><strong>Foto aman</strong>Metadata lokasi EXIF dihapus sebelum foto disimpan.</span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                <span><strong>Status jujur</strong>Setiap laporan bisa dilacak sampai bukti tuntas.</span>
              </li>
            </ul>
          </div>

          <dl class="auth-stats" aria-label="Data portal saat ini">
            <div><dt>Laporan tercatat</dt><dd class="tabular">${totalReports}</dd></div>
            <div><dt>Tuntas berbukti</dt><dd class="tabular">${tuntasCount}</dd></div>
            <div><dt>Layanan harian</dt><dd class="tabular">${svcCount}</dd></div>
          </dl>
        </aside>

        <section class="auth-main" aria-labelledby="auth-heading">
          <div class="auth-topline">
            <a href="#beranda" class="auth-back">&larr; Beranda</a>
            <a href="#dashboard" class="auth-back">Lihat peta tanpa masuk</a>
          </div>

          <div class="auth-card">
            <div class="auth-card-head">
              <h2 id="auth-heading" class="auth-title">Masuk ke CIVORA</h2>
              <p class="auth-sub">Pilih jenis akun Anda.</p>
            </div>

            ${
              u.role === "guest"
                ? `<div class="auth-seg" role="tablist" aria-label="Jenis akun">
                    <button type="button" role="tab" class="auth-seg-btn" aria-selected="${a.tab === "warga"}" data-auth-tab="warga">Warga</button>
                    <button type="button" role="tab" class="auth-seg-btn" aria-selected="${a.tab === "staff"}" data-auth-tab="staff">Petugas &amp; Komunitas</button>
                  </div>`
                : ""
            }

            ${formHtml}
          </div>

          <p class="auth-foot">Keadaan darurat jiwa atau kebakaran? Hubungi [NOMOR DARURAT: diverifikasi Pemkot], jangan lewat laporan.</p>
        </section>
      </div>
    `;

    const rerender = () => renderLoginView(main);

    main.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        a.tab = btn.getAttribute("data-auth-tab");
        a.error = "";
        rerender();
      });
    });

    const switchBtn = document.getElementById("auth-switch");
    if (switchBtn) {
      switchBtn.addEventListener("click", () => {
        state.currentRole = "guest";
        saveState();
        updateChrome();
        ui.auth = null;
        showToast("Anda telah keluar. Silakan masuk dengan akun lain.", "info");
        renderLoginView(main);
      });
    }

    const phoneForm = document.getElementById("auth-phone-form");
    if (phoneForm) {
      const phoneEl = document.getElementById("auth-phone");
      phoneEl.addEventListener("input", () => {
        phoneEl.value = phoneEl.value.replace(/[^\d\s]/g, "");
      });
      phoneForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const digits = phoneEl.value.replace(/\D/g, "").replace(/^0/, "");
        a.phone = phoneEl.value;
        a.consent = document.getElementById("auth-consent").checked;
        if (digits.length < 9 || digits.length > 13 || digits[0] !== "8") {
          a.error = "Nomor ponsel belum valid. Gunakan format 8xx, contoh 812 3456 7890.";
          rerender();
          document.getElementById("auth-phone").focus();
          return;
        }
        if (!a.consent) {
          a.error = "Centang persetujuan pemrosesan data untuk melanjutkan.";
          rerender();
          return;
        }
        a.error = "";
        a.step = 2;
        a.resendAt = Date.now() + 30000;
        rerender();
        showToast("Kode OTP dikirim (mode demo: 123456).", "info");
      });
    }

    const otpForm = document.getElementById("auth-otp-form");
    if (otpForm) {
      const boxes = [...otpForm.querySelectorAll("[data-otp]")];
      boxes[0].focus();
      boxes.forEach((box, i) => {
        box.addEventListener("input", () => {
          box.value = box.value.replace(/\D/g, "").slice(-1);
          if (box.value && i < boxes.length - 1) boxes[i + 1].focus();
        });
        box.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !box.value && i > 0) boxes[i - 1].focus();
        });
        box.addEventListener("paste", (e) => {
          const txt = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
          if (!txt) return;
          e.preventDefault();
          txt.split("").forEach((ch, idx) => {
            if (boxes[idx]) boxes[idx].value = ch;
          });
          boxes[Math.min(txt.length, 5)].focus();
        });
      });

      document.getElementById("auth-change-phone").addEventListener("click", () => {
        a.step = 1;
        a.error = "";
        rerender();
      });

      const resendBtn = document.getElementById("auth-resend");
      const resendLabel = document.getElementById("auth-resend-label");
      authResendTimer = setInterval(() => {
        if (!document.body.contains(resendBtn)) {
          clearInterval(authResendTimer);
          authResendTimer = null;
          return;
        }
        const left = Math.max(0, Math.ceil((a.resendAt - Date.now()) / 1000));
        if (left > 0) {
          resendLabel.innerHTML = `Kirim ulang dalam <strong class="tabular">${left}</strong> detik`;
        } else {
          resendLabel.textContent = "Tidak menerima kode?";
          resendBtn.disabled = false;
          clearInterval(authResendTimer);
          authResendTimer = null;
        }
      }, 1000);
      resendBtn.addEventListener("click", () => {
        a.resendAt = Date.now() + 30000;
        a.error = "";
        rerender();
        showToast("Kode OTP baru dikirim (mode demo: 123456).", "info");
      });

      otpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = boxes.map((b) => b.value).join("");
        if (code.length !== 6) {
          a.error = "Masukkan 6 digit kode OTP.";
          rerender();
          return;
        }
        if (code !== "123456") {
          a.error = "Kode OTP salah. Periksa kembali pesan yang Anda terima.";
          rerender();
          return;
        }
        state.currentRole = "warga";
        saveState();
        updateChrome();
        ui.auth = null;
        showToast("Berhasil masuk sebagai Warga terverifikasi.", "success");
        const back = ui.returnHash || "#akun";
        ui.returnHash = null;
        navigate(back);
      });
    }

    const staffForm = document.getElementById("auth-staff-form");
    if (staffForm) {
      staffForm.querySelectorAll('input[name="auth-role"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          a.staffRole = radio.value;
          a.error = "";
          rerender();
        });
      });
      const passEl = document.getElementById("auth-pass");
      const toggle = document.getElementById("auth-pass-toggle");
      toggle.addEventListener("click", () => {
        const show = passEl.type === "password";
        passEl.type = show ? "text" : "password";
        toggle.textContent = show ? "Sembunyikan" : "Tampilkan";
        toggle.setAttribute("aria-pressed", String(show));
      });
      staffForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value.trim();
        const pass = passEl.value;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          a.error = "Format email kedinasan belum benar.";
          rerender();
          return;
        }
        if (pass.length < 8) {
          a.error = "Kata sandi minimal 8 karakter.";
          rerender();
          return;
        }
        state.currentRole = a.staffRole;
        saveState();
        updateChrome();
        ui.auth = null;
        showToast(`Berhasil masuk sebagai ${DATA.ROLES[state.currentRole].shortRole}.`, "success");
        const back = ui.returnHash || "#akun";
        ui.returnHash = null;
        navigate(back);
      });
    }
  }

  /* ========================================================================
     VIEW 10: AKUN, PENGATURAN PRIVASI & RUANG TUGAS (#akun)
     ======================================================================== */
