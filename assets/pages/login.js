"use strict";
  function ensureActiveTabVisible(container) {
    const active = container && container.querySelector('.tab-btn[aria-selected="true"]');
    if (active && typeof active.scrollIntoView === "function") {
      active.scrollIntoView({ inline: "nearest", block: "nearest" });
    }
  }

  /* ========================================================================
     VIEW 10A: HALAMAN MASUK & DAFTAR (#masuk)
     Alur 2-Langkah: 1. Email & Kata Sandi -> 2. Verifikasi Sesi OTP 6 Digit
     ======================================================================== */
  let authResendTimer = null;

  function renderLoginView(main) {
    if (authResendTimer) {
      clearInterval(authResendTimer);
      authResendTimer = null;
    }
    if (!ui.auth) {
      ui.auth = {
        mode: "login", // "login" | "register"
        step: 1,       // 1 = credentials / register form, 2 = OTP session verification
        email: "warga@civora.id",
        password: "",
        regName: "",
        regEmail: "",
        regPhone: "",
        regPass: "",
        regPassConfirm: "",
        consent: false,
        pendingAccount: null,
        pendingIsNew: false,
        expectedOtp: "",
        otpAttempts: 0,
        resendAt: 0,
        error: ""
      };
    }

    const a = ui.auth;
    const u = getUser();
    const signedIn = isAuthenticated();
    const totalReports = state.reports.length;
    const tuntasCount = state.reports.filter((r) => r.status === "tuntas").length;
    const svcCount = DATA.SERVICES.length;

    const logoSvg = (ring) => `
      <svg viewBox="0 0 100 100" width="40" height="40" aria-hidden="true">
        <path d="M76.05 28.14 A34 34 0 1 0 76.05 71.86" fill="none" stroke="${ring}" stroke-width="12" stroke-linecap="round" />
        <path fill-rule="evenodd" fill="#F2994A" d="M50 70 C50 70 37 56 37 46 A13 13 0 0 1 63 46 C63 56 50 70 50 70Z M50 41 a5 5 0 1 0 0.01 0Z" />
        <circle cx="84" cy="50" r="6" fill="#3CC7BC" />
      </svg>`;

    const noticeBox = ui.authNotice && !signedIn
      ? `<div class="auth-demo-note" role="status">${esc(ui.authNotice)}</div>`
      : "";

    const errorBox = a.error
      ? `<div class="auth-error" role="alert">${esc(a.error)}</div>`
      : "";

    let formHtml = "";
    if (signedIn) {
      formHtml = `
        <div class="auth-signed">
          <div class="auth-signed-avatar" aria-hidden="true">${esc(u.avatar)}</div>
          <div>
            <h2 class="auth-title">Sesi Anda sudah aktif</h2>
            <p class="auth-sub">
              Masuk sebagai <strong>${esc(u.name)}</strong> (${esc(u.shortRole)})<br/>
              <span class="tabular" style="font-size:12px; color:var(--ink-500);">${esc(u.email || "-")} &middot; ${esc(u.authMethod || "Email + Sandi + OTP")}</span>
            </p>
          </div>
          <div class="auth-actions-col">
            <a href="${esc(ui.returnHash || "#dashboard")}" class="btn btn-primary btn-block">Masuk ke Portal CIVORA</a>
            <a href="#akun" class="btn btn-outline btn-block">Pengaturan Akun &amp; Peran</a>
            <button type="button" class="btn btn-danger-outline btn-block" id="auth-switch">Keluar &amp; Ganti Akun</button>
          </div>
        </div>`;
    } else if (a.step === 2 && a.pendingAccount) {
      const left = Math.max(0, Math.ceil((a.resendAt - Date.now()) / 1000));
      const targetAcc = a.pendingAccount;
      const roleInfo = DATA.ROLES[targetAcc.role] || DATA.ROLES.warga;
      formHtml = `
        <form class="auth-form" id="auth-otp-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 2 dari 2">
            <span class="auth-step is-done">1. ${a.mode === "register" ? "Data Akun" : "Email & Sandi"}</span>
            <span class="auth-step is-active">2. Verifikasi OTP</span>
          </div>
          <p class="auth-sub">
            Email &amp; kata sandi terverifikasi untuk <strong>${esc(targetAcc.name)}</strong> (${esc(roleInfo.shortRole)}).<br/>
            Masukkan kode OTP 6 digit yang dikirim ke <strong class="tabular">${esc(targetAcc.phoneMasked || targetAcc.email)}</strong>.
            <button type="button" class="auth-link-btn" id="auth-back-step1">Ubah akun</button>
          </p>
          ${errorBox}
          <fieldset class="auth-otp" aria-label="Kode OTP 6 digit">
            ${[0, 1, 2, 3, 4, 5]
              .map((i) => `<input class="auth-otp-box tabular" type="text" inputmode="numeric" maxlength="1" autocomplete="${i === 0 ? "one-time-code" : "off"}" aria-label="Digit ${i + 1}" data-otp="${i}" />`)
              .join("")}
          </fieldset>
          <div class="auth-demo-note" style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
            <span>Simulasi OTP sesi ini: <strong class="tabular">${esc(a.expectedOtp)}</strong></span>
            <button type="button" class="auth-link-btn" id="auth-autofill-otp">Isi otomatis</button>
          </div>
          <button type="submit" class="btn btn-action btn-block">Verifikasi OTP &amp; Buka Portal</button>
          <div class="auth-resend">
            <span id="auth-resend-label">${left > 0 ? `Kirim ulang dalam <strong class="tabular">${left}</strong> detik` : "Belum menerima kode?"}</span>
            <button type="button" class="auth-link-btn" id="auth-resend" ${left > 0 ? "disabled" : ""}>Kirim ulang kode baru</button>
          </div>
        </form>`;
    } else if (a.mode === "register") {
      formHtml = `
        <form class="auth-form" id="auth-register-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 1 dari 2">
            <span class="auth-step is-active">1. Data Akun</span>
            <span class="auth-step">2. Verifikasi OTP</span>
          </div>
          ${errorBox}
          <div class="auth-field">
            <label class="label" for="reg-name">Nama lengkap</label>
            <input type="text" id="reg-name" class="input" autocomplete="name" placeholder="Nama lengkap Anda" value="${esc(a.regName)}" required />
          </div>
          <div class="auth-field">
            <label class="label" for="reg-email">Email aktif</label>
            <input type="email" id="reg-email" class="input" autocomplete="email" placeholder="nama@email.com" value="${esc(a.regEmail)}" required />
          </div>
          <div class="auth-field">
            <label class="label" for="reg-phone">Nomor ponsel (untuk OTP)</label>
            <input type="tel" id="reg-phone" class="input" inputmode="numeric" autocomplete="tel" placeholder="081234567890" value="${esc(a.regPhone)}" required />
            <small class="auth-help">Nomor ponsel dipakai untuk verifikasi sesi OTP dan tidak ditampilkan ke publik.</small>
          </div>
          <div class="auth-field">
            <label class="label" for="reg-pass">Kata sandi</label>
            <div class="auth-pass-wrap">
              <input type="password" id="reg-pass" class="input" autocomplete="new-password" placeholder="Minimal 8 karakter" value="${esc(a.regPass)}" required />
              <button type="button" class="auth-pass-toggle" id="reg-pass-toggle" aria-pressed="false" aria-controls="reg-pass">Tampilkan</button>
            </div>
          </div>
          <div class="auth-field">
            <label class="label" for="reg-pass-confirm">Konfirmasi kata sandi</label>
            <input type="password" id="reg-pass-confirm" class="input" autocomplete="new-password" placeholder="Ulangi kata sandi" value="${esc(a.regPassConfirm)}" required />
          </div>
          <label class="auth-check">
            <input type="checkbox" id="reg-consent" ${a.consent ? "checked" : ""} />
            <span>Saya setuju data saya diproses untuk layanan CIVORA sesuai [KEBIJAKAN PRIVASI: diverifikasi Pemkot].</span>
          </label>
          <button type="submit" class="btn btn-action btn-block">Daftar &amp; Lanjut ke Verifikasi OTP</button>
        </form>`;
    } else {
      formHtml = `
        <form class="auth-form" id="auth-login-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 1 dari 2">
            <span class="auth-step is-active">1. Email &amp; Sandi</span>
            <span class="auth-step">2. Verifikasi OTP</span>
          </div>
          ${noticeBox}
          ${errorBox}
          <div class="auth-field">
            <label class="label" for="auth-email">Email akun</label>
            <input type="email" id="auth-email" class="input" autocomplete="username" placeholder="warga@civora.id" value="${esc(a.email)}" required />
          </div>
          <div class="auth-field">
            <label class="label" for="auth-pass">Kata sandi</label>
            <div class="auth-pass-wrap">
              <input type="password" id="auth-pass" class="input" autocomplete="current-password" placeholder="Masukkan kata sandi" value="${esc(a.password)}" required />
              <button type="button" class="auth-pass-toggle" id="auth-pass-toggle" aria-pressed="false" aria-controls="auth-pass">Tampilkan</button>
            </div>
            <small class="auth-help">Setelah email &amp; kata sandi benar, sistem mengirim kode OTP 6 digit untuk verifikasi sesi.</small>
          </div>
          <button type="submit" class="btn btn-action btn-block">Lanjut ke Verifikasi OTP</button>

          <div class="auth-pilot-block">
            <div class="auth-pilot-head">
              <strong>Akun Pilot Semarang</strong>
              <span>Sandi: <code class="tabular">Password123!</code></span>
            </div>
            <div class="auth-pilot-grid">
              ${(DATA.DEMO_ACCOUNTS || [])
                .map(
                  (acc) => `
                  <button type="button" class="auth-pilot-btn ${a.email.toLowerCase() === acc.email.toLowerCase() ? "is-selected" : ""}" data-fill-email="${esc(acc.email)}">
                    <span class="auth-pilot-tag">${esc(acc.roleTag)}</span>
                    <strong>${esc(acc.name)}</strong>
                    <small class="tabular">${esc(acc.email)}</small>
                  </button>`
                )
                .join("")}
            </div>
          </div>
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
            <h1 class="auth-panel-title">Akses terpadu berbasis peran dengan verifikasi 2-langkah.</h1>
            <ul class="auth-trust">
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span><strong>Keamanan 2-Langkah</strong>Masuk dengan email &amp; kata sandi, lalu konfirmasi sesi menggunakan kode OTP 6 digit.</span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/></svg>
                <span><strong>Pemisahan Peran (RBAC)</strong>Warga melapor &amp; berpartisipasi; Komunitas memverifikasi; Dinas menindaklanjuti; Admin memoderasi.</span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                <span><strong>Jejak Audit Terbuka</strong>Setiap sesi login, disposisi laporan, dan bukti tuntas tercatat pada riwayat sistem.</span>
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
            <a href="#beranda" class="auth-back">&larr; Kembali ke Beranda</a>
            <span class="tag-subtle">Akses Portal Terproteksi</span>
          </div>

          <div class="auth-card">
            <div class="auth-card-head">
              <h2 id="auth-heading" class="auth-title">${signedIn ? "Status Sesi CIVORA" : a.mode === "register" ? "Daftar Akun Warga" : "Masuk ke Portal CIVORA"}</h2>
              <p class="auth-sub">${signedIn ? "Anda telah terautentikasi." : a.step === 2 ? "Langkah verifikasi keamanan sesi (OTP)." : "Gunakan email & kata sandi Anda untuk melanjutkan ke verifikasi OTP."}</p>
            </div>

            ${
              !signedIn && a.step === 1
                ? `<div class="auth-seg" role="tablist" aria-label="Mode autentikasi">
                    <button type="button" role="tab" class="auth-seg-btn" aria-selected="${a.mode === "login"}" data-auth-mode="login">Masuk</button>
                    <button type="button" role="tab" class="auth-seg-btn" aria-selected="${a.mode === "register"}" data-auth-mode="register">Daftar Akun</button>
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

    main.querySelectorAll("[data-auth-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        a.mode = btn.getAttribute("data-auth-mode");
        a.step = 1;
        a.error = "";
        rerender();
      });
    });

    const switchBtn = document.getElementById("auth-switch");
    if (switchBtn) {
      switchBtn.addEventListener("click", () => {
        openConfirmDialog({
          title: "Keluar & ganti akun?",
          subtitle: `${u.name} · ${u.shortRole}`,
          message: "Sesi aktif saat ini akan ditutup agar Anda bisa masuk menggunakan akun lain.",
          confirmLabel: "Keluar & Ganti Akun",
          tone: "danger",
          onConfirm: () => {
            logoutSession();
            updateChrome();
            showToast("Anda telah keluar dari portal. Silakan masuk dengan akun lain.", "info");
            renderLoginView(main);
          }
        });
      });
    }

    const loginForm = document.getElementById("auth-login-form");
    if (loginForm) {
      const emailEl = document.getElementById("auth-email");
      const passEl = document.getElementById("auth-pass");
      const toggle = document.getElementById("auth-pass-toggle");

      toggle.addEventListener("click", () => {
        const show = passEl.type === "password";
        passEl.type = show ? "text" : "password";
        toggle.textContent = show ? "Sembunyikan" : "Tampilkan";
        toggle.setAttribute("aria-pressed", String(show));
      });

      main.querySelectorAll("[data-fill-email]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetEmail = btn.getAttribute("data-fill-email");
          a.email = targetEmail;
          a.password = "Password123!";
          a.error = "";
          emailEl.value = a.email;
          passEl.value = a.password;
          main.querySelectorAll("[data-fill-email]").forEach((b) => {
            b.classList.toggle("is-selected", b === btn);
          });
          showToast(`Kredensial ${targetEmail} diisi. Klik "Lanjut ke Verifikasi OTP".`, "info");
        });
      });

      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        a.email = emailEl.value.trim();
        a.password = passEl.value;
        const res = authenticateCredentials(a.email, a.password);
        if (!res.ok) {
          a.error = res.error;
          rerender();
          return;
        }
        a.error = "";
        a.pendingAccount = res.account;
        a.pendingIsNew = false;
        a.expectedOtp = generateOtpCode();
        a.otpAttempts = 0;
        a.resendAt = Date.now() + 30000;
        a.step = 2;
        rerender();
        showToast(`Email & sandi cocok. Kode OTP sesi: ${a.expectedOtp}`, "info");
      });
    }

    const regForm = document.getElementById("auth-register-form");
    if (regForm) {
      const passEl = document.getElementById("reg-pass");
      const toggle = document.getElementById("reg-pass-toggle");
      toggle.addEventListener("click", () => {
        const show = passEl.type === "password";
        passEl.type = show ? "text" : "password";
        toggle.textContent = show ? "Sembunyikan" : "Tampilkan";
        toggle.setAttribute("aria-pressed", String(show));
      });

      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        a.regName = document.getElementById("reg-name").value.trim();
        a.regEmail = document.getElementById("reg-email").value.trim();
        a.regPhone = document.getElementById("reg-phone").value.trim();
        a.regPass = passEl.value;
        a.regPassConfirm = document.getElementById("reg-pass-confirm").value;
        a.consent = document.getElementById("reg-consent").checked;

        if (a.regPass !== a.regPassConfirm) {
          a.error = "Konfirmasi kata sandi tidak cocok.";
          rerender();
          return;
        }
        if (!a.consent) {
          a.error = "Centang persetujuan pemrosesan data untuk melanjutkan.";
          rerender();
          return;
        }
        const res = registerCitizenAccount({
          name: a.regName,
          email: a.regEmail,
          phone: a.regPhone,
          password: a.regPass
        });
        if (!res.ok) {
          a.error = res.error;
          rerender();
          return;
        }
        a.error = "";
        a.pendingAccount = res.account;
        a.pendingIsNew = true;
        a.expectedOtp = generateOtpCode();
        a.otpAttempts = 0;
        a.resendAt = Date.now() + 30000;
        a.step = 2;
        rerender();
        showToast(`Data akun valid. Kode OTP verifikasi: ${a.expectedOtp}`, "info");
      });
    }

    const otpForm = document.getElementById("auth-otp-form");
    if (otpForm) {
      const boxes = [...otpForm.querySelectorAll("[data-otp]")];
      if (boxes[0]) boxes[0].focus();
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

      const autoFillBtn = document.getElementById("auth-autofill-otp");
      if (autoFillBtn) {
        autoFillBtn.addEventListener("click", () => {
          String(a.expectedOtp).split("").forEach((ch, idx) => {
            if (boxes[idx]) boxes[idx].value = ch;
          });
          if (boxes[5]) boxes[5].focus();
        });
      }

      document.getElementById("auth-back-step1").addEventListener("click", () => {
        a.step = 1;
        a.pendingAccount = null;
        a.expectedOtp = "";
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
          resendLabel.textContent = "Belum menerima kode?";
          resendBtn.disabled = false;
          clearInterval(authResendTimer);
          authResendTimer = null;
        }
      }, 1000);

      resendBtn.addEventListener("click", () => {
        a.expectedOtp = generateOtpCode();
        a.otpAttempts = 0;
        a.resendAt = Date.now() + 30000;
        a.error = "";
        rerender();
        showToast(`Kode OTP baru dikirim: ${a.expectedOtp}`, "info");
      });

      otpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = boxes.map((b) => b.value).join("");
        if (code.length !== 6) {
          a.error = "Masukkan lengkap 6 digit kode OTP.";
          rerender();
          return;
        }
        if (code !== a.expectedOtp) {
          a.otpAttempts = (a.otpAttempts || 0) + 1;
          if (a.otpAttempts >= 5) {
            a.expectedOtp = generateOtpCode();
            a.otpAttempts = 0;
            a.resendAt = Date.now() + 30000;
            a.error = `Terlalu banyak percobaan salah. Kode OTP baru telah diterbitkan (${a.expectedOtp}).`;
          } else {
            a.error = `Kode OTP tidak cocok (${a.otpAttempts}/5 percobaan). Periksa kembali kode OTP sesi ini.`;
          }
          rerender();
          return;
        }

        if (a.pendingIsNew && a.pendingAccount) {
          persistRegisteredAccount(a.pendingAccount);
        }
        const verifiedAccount = a.pendingAccount;
        completeLoginSession(verifiedAccount, a.pendingIsNew ? "Registrasi + OTP" : "Email + Kata Sandi + OTP");
        ui.auth = null;
        ui.authNotice = "";
        updateChrome();
        showToast(`Selamat datang, ${getUser().name} (${getUser().shortRole}).`, "success");
        const back = ui.returnHash && ui.returnHash !== "#masuk" ? ui.returnHash : "#dashboard";
        ui.returnHash = null;
        navigate(back);
      });
    }
  }

  /* ========================================================================
     VIEW 10: AKUN, PENGATURAN PRIVASI & RUANG TUGAS (#akun)
     ======================================================================== */
