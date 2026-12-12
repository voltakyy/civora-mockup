"use strict";
  function renderLandingView(main) {
    const tuntas = state.reports.filter((r) => r.status === "tuntas");
    const proofReport = tuntas[0] || state.reports[0];
    const featured = state.reports.slice(0, 4);
    let featIdx = 0;

    const getHeroThumb = (r) => {
      if (r.afterPhoto) return r.afterPhoto;
      if (r.beforePhoto) return r.beforePhoto;
      const byId = {
        "CVR-001": "assets/img/impact-after.jpg",
        "CVR-002": "assets/img/report-pju.jpg",
        "CVR-003": "assets/img/prop-mobility.jpg",
        "CVR-004": "assets/img/impact-before.jpg",
        "CVR-005": "assets/img/prop-community.jpg",
        "CVR-006": "assets/img/prop-green.jpg",
      };
      return byId[r.id] || "assets/img/prop-community.jpg";
    };

    const coreTasks = [
      {
        idx: "01",
        href: "#lapor",
        title: "Lapor Masalah Lingkungan",
        desc: "Laporkan jalan berlubang, lampu mati, saluran mampet, atau sampah langsung di lokasi peta.",
        cta: "Buat laporan",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
      },
      {
        idx: "02",
        href: "#layanan",
        title: "Urus Layanan Harian",
        desc: "Ajukan surat pengantar, jadwal angkut sampah, atau cek syarat dan alamat loket resmi.",
        cta: "Buka layanan",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
      },
      {
        idx: "03",
        href: "#peta",
        title: "Pantau Peta & Bukti Tuntas",
        desc: "Lihat laporan yang sedang ditangani beserta foto sebelum dan sesudah perbaikan secara terbuka.",
        cta: "Lihat peta",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
      },
      {
        idx: "04",
        href: "#musyawarah",
        title: "Musyawarah & Kerja Bakti",
        desc: "Berdiskusi bersama tetangga, pengurus RT/RW, komunitas, dan petugas wilayah setempat.",
        cta: "Buka musyawarah",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
      },
    ];

    const renderCaseCard = (r, i, total) => `
      <div class="cin-case-top">
        <span class="cin-case-idx tabular">Laporan ${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
        <div class="cin-case-nav">
          <button type="button" class="cin-case-arrow" id="cin-prev" aria-label="Laporan sebelumnya">&larr;</button>
          <button type="button" class="cin-case-arrow" id="cin-next" aria-label="Laporan berikutnya">&rarr;</button>
        </div>
      </div>
      <a href="#laporan/${esc(r.id)}" class="cin-case-body">
        <div class="cin-case-copy">
          <span class="cin-case-code tabular">${esc(r.id)} &middot; ${esc(DATA.STATUS_META[r.status].label)}</span>
          <strong>${esc(r.title)}</strong>
          <small>${esc(r.district)} &middot; Lihat detail &rarr;</small>
        </div>
        <img src="${esc(getHeroThumb(r))}" alt="${esc(r.title)}" width="96" height="72" class="cin-case-thumb" />
      </a>
    `;

    main.innerHTML = `
      <!-- Section 1: Calm Full-Bleed Documentary Semarang Hero (Zero Duplicate Buttons) -->
      <section class="cin-hero" aria-label="Beranda Portal CIVORA">
        <img src="assets/img/hero-semarang.jpg" alt="Koridor pedestrian dan jalan protokol Kota Semarang saat senja" class="cin-hero-bg" fetchpriority="high" />
        <div class="cin-hero-scrim" aria-hidden="true"></div>

        <div class="land-wrap cin-hero-inner">
          <div class="cin-hero-grid">
            <div class="cin-hero-copy">
              <span class="cin-eyebrow"><span class="sd-trust-dot" aria-hidden="true"></span>Portal Warga Kota Semarang &middot; Satu Pintu Resmi</span>
              <h1 class="cin-h1">Lapor masalah kota, urus layanan, &amp; <em>pantau hasilnya.</em></h1>
              <p class="cin-lead">Warga tidak perlu bingung mencari dinas yang berwenang. Cukup lapor di satu pintu, lalu pantau perkembangan hingga ada bukti foto selesai.</p>
              <div class="cin-cta-row">
                <a href="#lapor" class="btn cin-btn-light">Buat Laporan Sekarang <span class="cin-btn-dot" aria-hidden="true">&rarr;</span></a>
                <a href="#dashboard" class="btn cin-btn-ghost">Masuk ke Portal</a>
              </div>
            </div>

            <aside class="cin-case-card" id="cin-case-card" aria-label="Contoh laporan warga">
              ${renderCaseCard(featured[0], 0, featured.length)}
            </aside>
          </div>

          <div class="cin-bottom-rail">
            <span class="tag-subtle" style="color:#D4E2F0;">Data langsung di portal saat ini:</span>
            <div class="cin-live-counts" aria-label="Ringkasan data aktif">
              <div><strong class="tabular">${state.reports.length}</strong><span>Laporan tercatat</span></div>
              <div><strong class="tabular">${tuntas.length}</strong><span>Tuntas berbukti foto</span></div>
              <div><strong class="tabular">${DATA.SERVICES.length}</strong><span>Layanan harian aktif</span></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Easy Code Tracker Strip -->
      <section class="cin-track-band" aria-label="Cek status laporan atau layanan">
        <div class="land-wrap">
          <form class="cin-track-bar" id="sd-track-form" novalidate>
            <div class="cin-track-meta">
              <label for="sd-track-input" class="cin-track-title">Sudah Punya Kode Laporan?</label>
              <span class="cin-track-sub">Ketik kode laporan (CVR) atau layanan (LYN) untuk langsung cek statusnya.</span>
            </div>
            <div class="cin-track-controls">
              <input type="search" id="sd-track-input" class="input cin-track-input" placeholder="Contoh: CVR-001 atau LYN-001" autocomplete="off" />
              <button type="submit" class="btn btn-primary">Cek Status</button>
            </div>
            <div class="cin-track-quick">
              <span>Contoh:</span>
              <button type="button" data-quick-track="CVR-001">CVR-001</button>
              <button type="button" data-quick-track="CVR-003">CVR-003</button>
              <button type="button" data-quick-track="LYN-001">LYN-001</button>
            </div>
          </form>
        </div>
      </section>

      <!-- Section 3: 4 Plain-Language Primary Tasks (Zero Menu Overload) -->
      <section id="sec-layanan" class="land-section" aria-label="Pilihan keperluan utama">
        <div class="land-wrap">
          <div class="cin-sec-head">
            <div>
              <span class="cin-sec-kicker">Mulai Dari Sini</span>
              <h2>Pilih Keperluan Anda</h2>
              <p>Empat layanan utama dalam bahasa sederhana, bisa langsung dipakai tanpa panduan rumit.</p>
            </div>
            <a href="#dashboard" class="btn btn-outline btn-sm">Buka Beranda Kerja &rarr;</a>
          </div>

          <div class="cin-four-grid">
            ${coreTasks
              .map(
                (item) => `
                <a href="${item.href}" class="sd-dir-cell">
                  <div class="sd-dir-top">
                    <span class="sd-dir-icon">${item.icon}</span>
                    <span class="sd-dir-idx">${item.idx}</span>
                  </div>
                  <h3>${item.title}</h3>
                  <p>${item.desc}</p>
                  <span class="sd-dir-go">${item.cta} &rarr;</span>
                </a>
              `
              )
              .join("")}
          </div>
        </div>
      </section>

      <!-- Section 4: Documentary Before / After Evidence Spotlight -->
      <section id="sec-bukti" class="intl-spotlight" aria-label="Contoh bukti tuntas terbuka">
        <div class="land-wrap">
          <div class="intl-spotlight-grid">
            <div class="intl-proof-frame">
              <div class="compare-box" id="land-compare-box">
                <img src="${esc(proofReport.afterPhoto || "assets/img/impact-after.jpg")}" alt="Kondisi sesudah penanganan ${esc(proofReport.id)}" width="720" height="450" loading="lazy" />
                <div class="compare-before" id="land-compare-before" style="clip-path: inset(0 50% 0 0);">
                  <img src="${esc(proofReport.beforePhoto || "assets/img/impact-before.jpg")}" alt="Kondisi sebelum penanganan ${esc(proofReport.id)}" width="720" height="450" loading="lazy" />
                </div>
                <div class="compare-divider" id="land-compare-divider" style="left:50%;">
                  <div class="compare-knob" aria-hidden="true">&harr;</div>
                </div>
                <span class="compare-label compare-label-left">Sebelum</span>
                <span class="compare-label compare-label-right">Sesudah (Selesai)</span>
                <input type="range" min="5" max="95" value="50" class="compare-range" id="land-compare-range" aria-label="Geser perbandingan foto sebelum dan sesudah" />
              </div>
              <div class="intl-proof-cap">
                <span>Geser garis tengah ke kiri atau kanan untuk membandingkan foto</span>
                <span class="dossier-code">${esc(proofReport.id)}</span>
              </div>
            </div>

            <div class="intl-case-panel">
              <span class="cin-sec-kicker">Bukti Selesai Terbuka</span>
              <h2>${esc(proofReport.title)}</h2>
              <p class="intl-case-desc">Laporan baru dianggap selesai jika petugas sudah mengunggah foto hasil perbaikan. Jika hasilnya belum sesuai, pelapor bisa mengajukan sanggahan.</p>
              <dl class="intl-case-meta">
                <div><dt>Kode Laporan</dt><dd class="tabular">${esc(proofReport.id)}</dd></div>
                <div><dt>Wilayah</dt><dd>${esc(proofReport.district)}</dd></div>
                <div><dt>Status</dt><dd>${renderStatusBadge(proofReport.status)}</dd></div>
                <div><dt>Penanggung Jawab</dt><dd>${esc(proofReport.assignedTo)}</dd></div>
              </dl>
              <div class="intl-case-actions">
                <a href="#laporan/${esc(proofReport.id)}" class="btn btn-primary">Lihat Rincian ${esc(proofReport.id)}</a>
                <a href="#aksi" class="btn btn-outline">Bukti Selesai Lainnya</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Plain-Language Privacy, Emergency & Portal Entry -->
      <section id="sec-mulai" class="land-info-band" aria-label="Bantuan, privasi, dan akses portal">
        <div class="land-wrap">
          <div class="sd-info-grid">
            <div>
              <h2>Keamanan Data &amp; Bantuan Darurat</h2>
              <ul class="sd-notice-list">
                <li>
                  <strong>Identitas Anda Dirahasiakan</strong>
                  Nama dan nomor HP pelapor tidak ditampilkan ke umum. Data lokasi otomatis pada file foto (EXIF) langsung dihapus sebelum disimpan.
                </li>
                <li>
                  <strong>Keadaan Darurat (Kebakaran / Kecelakaan)</strong>
                  Jangan menunggu laporan web. Segera hubungi [NOMOR DARURAT: diverifikasi Pemkot].
                </li>
                <li>
                  <strong>Penanda Instansi &amp; Waktu Layanan</strong>
                  Label [NAMA DINAS] dan [SLA: ditetapkan dinas] adalah penanda resmi sementara menunggu ketetapan Pemerintah Kota Semarang.
                </li>
              </ul>
            </div>

            <div class="sd-portal-box">
              <h3>Siap Menggunakan CIVORA?</h3>
              <p>Buka portal untuk melihat peta laporan, mengajukan layanan harian, atau masuk dengan nomor HP (OTP).</p>
              <div class="sd-portal-actions">
                <a href="#dashboard" class="btn btn-primary btn-block">Masuk ke Portal CIVORA</a>
                <a href="#masuk" class="btn btn-outline btn-block">Masuk / Daftar Pakai Nomor HP</a>
                <button type="button" class="btn btn-ghost btn-block" id="btn-replay-intro">Putar Ulang Animasi Pembuka</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    // Wire floating hero case switcher
    const bindCaseSwitcher = () => {
      const card = document.getElementById("cin-case-card");
      if (!card) return;
      const prev = card.querySelector("#cin-prev");
      const next = card.querySelector("#cin-next");
      if (prev) {
        prev.addEventListener("click", () => {
          featIdx = (featIdx - 1 + featured.length) % featured.length;
          card.innerHTML = renderCaseCard(featured[featIdx], featIdx, featured.length);
          bindCaseSwitcher();
        });
      }
      if (next) {
        next.addEventListener("click", () => {
          featIdx = (featIdx + 1) % featured.length;
          card.innerHTML = renderCaseCard(featured[featIdx], featIdx, featured.length);
          bindCaseSwitcher();
        });
      }
    };
    bindCaseSwitcher();

    // Wire code tracker
    const trackForm = document.getElementById("sd-track-form");
    const trackInput = document.getElementById("sd-track-input");
    const runTrack = (rawCode) => {
      const code = (rawCode || "").trim().toUpperCase();
      if (!code) {
        showToast("Ketik kode laporan (mis. CVR-001) atau layanan (mis. LYN-001).", "info");
        if (trackInput) trackInput.focus();
        return;
      }
      const rep = state.reports.find((r) => r.id.toUpperCase() === code);
      if (rep) {
        navigate(`#laporan/${rep.id}`);
        return;
      }
      const svc = state.serviceTickets.find((t) => t.id.toUpperCase() === code);
      if (svc) {
        ui.akunTab = "layanan";
        navigate("#akun");
        showToast(`Tiket layanan ${svc.id} ditemukan (${svc.status}).`, "success");
        return;
      }
      showToast(`Kode "${code}" tidak ditemukan. Coba ketik CVR-001 atau LYN-001.`, "warning");
    };

    if (trackForm) {
      trackForm.addEventListener("submit", (e) => {
        e.preventDefault();
        runTrack(trackInput ? trackInput.value : "");
      });
    }
    main.querySelectorAll("[data-quick-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-quick-track");
        if (trackInput) trackInput.value = code;
        runTrack(code);
      });
    });

    // Wire before/after evidence slider
    const landRange = document.getElementById("land-compare-range");
    if (landRange) {
      landRange.addEventListener("input", () => {
        const val = Number(landRange.value);
        const before = document.getElementById("land-compare-before");
        const divider = document.getElementById("land-compare-divider");
        if (before) before.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
        if (divider) divider.style.left = `${val}%`;
      });
    }

    const replayBtn = document.getElementById("btn-replay-intro");
    if (replayBtn) replayBtn.addEventListener("click", () => playIntroCurtain(true));
  }
