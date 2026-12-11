"use strict";
  function renderLandingView(main) {
    const tuntas = state.reports.filter((r) => r.status === "tuntas");
    const proofReport = tuntas[0] || state.reports[0];

    const dirItems = [
      {
        idx: "01",
        href: "#lapor",
        title: "Buat Laporan Wilayah",
        desc: "Laporkan kerusakan jalan, drainase, lampu jalan, atau sampah langsung di titik peta.",
        cta: "Mulai Lapor",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
      },
      {
        idx: "02",
        href: "#peta",
        title: "Peta Laporan Geospasial",
        desc: "Pantau titik laporan aktif, filter per kategori, dan cek laporan duplikat di sekitar Anda.",
        cta: "Buka Peta",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
      },
      {
        idx: "03",
        href: "#layanan",
        title: "Layanan Harian & Loket",
        desc: "Ajukan formulir digital berpelacakan atau cek syarat dokumen dan lokasi loket resmi.",
        cta: "Lihat Katalog",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
      },
      {
        idx: "04",
        href: "#musyawarah",
        title: "Musyawarah Warga",
        desc: "Bahas persoalan wilayah bersama tetangga, komunitas lapangan, dan dinas teknis.",
        cta: "Buka Diskusi",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
      },
      {
        idx: "05",
        href: "#transparansi",
        title: "Arsip Bukti Tuntas",
        desc: "Periksa dokumentasi foto sebelum dan sesudah penanganan beserta jejak waktu resmi.",
        cta: "Periksa Bukti",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      },
      {
        idx: "06",
        href: "#akun",
        title: "Akun, Privasi & Pantauan",
        desc: "Kelola akun OTP, pengaturan anonim, notifikasi status, dan daftar laporan Anda.",
        cta: "Buka Akun",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
      },
    ];

    main.innerHTML = `
      <!-- Section 1: Swiss 12-Col Service Desk Command Hero -->
      <section class="sd-hero" aria-label="Beranda Portal CIVORA">
        <div class="land-wrap">
          <div class="sd-hero-grid">
            <div>
              <span class="sd-trust-strip"><span class="sd-trust-dot" aria-hidden="true"></span>Portal Resmi Pilot Kota Semarang &middot; Data Pelapor Terlindungi</span>
              <h1 class="sd-h1">Layanan Publik, Peta Laporan, dan <em>Musyawarah Warga</em></h1>
              <p class="sd-lead">Satu pintu resmi untuk melaporkan isu wilayah di peta, mengurus layanan harian, dan memeriksa bukti tuntas secara terbuka.</p>

              <form class="sd-track-box" id="sd-track-form" novalidate>
                <label class="sd-track-label" for="sd-track-input">Lacak Kode Laporan atau Layanan</label>
                <div class="sd-track-row">
                  <input type="search" id="sd-track-input" class="input" placeholder="Masukkan kode (contoh: CVR-001 atau LYN-001)" autocomplete="off" />
                  <button type="submit" class="btn btn-action">Lacak Status</button>
                </div>
                <div class="sd-track-hint">
                  Contoh cepat:
                  <button type="button" data-quick-track="CVR-001">CVR-001</button>
                  <button type="button" data-quick-track="CVR-003">CVR-003</button>
                  <button type="button" data-quick-track="LYN-001">LYN-001</button>
                </div>
              </form>

              <div class="sd-hero-actions">
                <a href="#lapor" class="btn btn-action">Buat Laporan Baru</a>
                <a href="#dashboard" class="btn btn-outline-light">Masuk ke Portal CIVORA</a>
                <a href="#masuk" class="btn btn-outline-light">Masuk Akun</a>
              </div>
            </div>

            <div class="sd-map-frame" aria-label="Peta laporan warga Kota Semarang">
              <div class="sd-map-bar">
                <span>PETA GEOSPASIAL SEMARANG</span>
                <span class="tabular">-6.9667, 110.4167</span>
              </div>
              <div class="sd-map-stage"><div id="land-map"></div></div>
              <div class="sd-map-foot">
                <span class="tabular">${state.reports.length} titik laporan tercatat</span>
                <a href="#peta" class="prose-link">Buka Peta Penuh &rarr;</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Swiss Hairline Service Desk Directory (Zero Cartoon AI Art) -->
      <section id="sec-layanan" class="land-section" aria-label="Direktori layanan satu pintu">
        <div class="land-wrap">
          <div class="sd-sec-head">
            <div>
              <h2>Direktori Layanan &amp; Modul Satu Pintu</h2>
              <p>Pilih layanan langsung tanpa perlu mengetahui instansi teknis yang menangani.</p>
            </div>
            <span class="tag-subtle tabular">6 modul aktif &middot; Kota Semarang</span>
          </div>

          <div class="sd-dir-grid">
            ${dirItems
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

      <!-- Section 3: Navy Architectural Flow Ledger + Documentary Before/After Slider -->
      <section id="sec-bukti" class="land-band" aria-label="Alur penanganan dan bukti tuntas">
        <div class="land-wrap">
          <div class="sd-proof-grid">
            <div>
              <span class="sd-band-kicker">Transparansi Penanganan</span>
              <h2>Alur jelas dengan bukti lapangan</h2>
              <ol class="sd-flow-list">
                <li>
                  <span class="sd-flow-num">01</span>
                  <div><strong>Diterima</strong>Titik lokasi dan foto tercatat otomatis di sistem.</div>
                </li>
                <li>
                  <span class="sd-flow-num">02</span>
                  <div><strong>Diverifikasi</strong>Komunitas atau moderator memeriksa kesesuaian lapangan.</div>
                </li>
                <li>
                  <span class="sd-flow-num">03</span>
                  <div><strong>Ditindaklanjuti</strong>Petugas dinas berwenang menjadwalkan penanganan.</div>
                </li>
                <li>
                  <span class="sd-flow-num">04</span>
                  <div><strong>Tuntas + Bukti</strong>Foto sesudah diunggah terbuka dengan hak sanggah pelapor.</div>
                </li>
              </ol>
              <a href="#laporan/${esc(proofReport.id)}" class="btn btn-action">Periksa Jejak ${esc(proofReport.id)}</a>
            </div>

            <div class="sd-proof-frame">
              <div class="compare-box" id="land-compare-box">
                <img src="${esc(proofReport.afterPhoto || "assets/img/impact-after.jpg")}" alt="Kondisi sesudah penanganan ${esc(proofReport.id)}" width="720" height="450" loading="lazy" />
                <div class="compare-before" id="land-compare-before" style="clip-path: inset(0 50% 0 0);">
                  <img src="${esc(proofReport.beforePhoto || "assets/img/impact-before.jpg")}" alt="Kondisi sebelum penanganan ${esc(proofReport.id)}" width="720" height="450" loading="lazy" />
                </div>
                <div class="compare-divider" id="land-compare-divider" style="left:50%;">
                  <div class="compare-knob" aria-hidden="true">&harr;</div>
                </div>
                <span class="compare-label compare-label-left">Sebelum</span>
                <span class="compare-label compare-label-right">Sesudah (Tuntas)</span>
                <input type="range" min="5" max="95" value="50" class="compare-range" id="land-compare-range" aria-label="Geser perbandingan foto sebelum dan sesudah" />
              </div>
              <div class="sd-proof-cap">
                <span class="tabular"><strong>${esc(proofReport.id)}</strong> &middot; ${esc(proofReport.title)}</span>
                <span>Geser untuk membandingkan</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 4: Grounded Institutional Notices & Portal Entry -->
      <section id="sec-mulai" class="land-info-band" aria-label="Ketentuan layanan dan akses portal">
        <div class="land-wrap">
          <div class="sd-info-grid">
            <div>
              <h2>Informasi Layanan &amp; Perlindungan Warga</h2>
              <ul class="sd-notice-list">
                <li>
                  <strong>Perlindungan Data Pelapor</strong>
                  Nama dan kontak pelapor tidak ditampilkan ke publik; metadata lokasi EXIF pada foto dihapus otomatis sebelum tersimpan.
                </li>
                <li>
                  <strong>Pengalihan Kondisi Darurat</strong>
                  Untuk keadaan darurat jiwa, kebakaran, atau kecelakaan berat, segera hubungi [NOMOR DARURAT: diverifikasi Pemkot].
                </li>
                <li>
                  <strong>Status Katalog Layanan Harian</strong>
                  Penamaan instansi teknis ([NAMA DINAS]) dan batas waktu penanganan ([SLA: ditetapkan dinas]) menggunakan penanda resmi menunggu ketetapan Pemkot Semarang.
                </li>
              </ul>
            </div>

            <div class="sd-portal-box">
              <h3>Masuk ke Ruang Kerja Portal</h3>
              <p>Akses penuh ke peta laporan interaktif, direktori layanan, ruang musyawarah, serta pengelolaan akun dan preferensi privasi Anda.</p>
              <div class="sd-portal-actions">
                <a href="#dashboard" class="btn btn-primary btn-block">Masuk ke Portal CIVORA</a>
                <a href="#masuk" class="btn btn-outline btn-block">Masuk / Daftar Akun (OTP)</a>
                <button type="button" class="btn btn-ghost btn-block" id="btn-replay-intro">Putar Ulang Intro Tirai</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    const trackForm = document.getElementById("sd-track-form");
    const trackInput = document.getElementById("sd-track-input");
    const runTrack = (rawCode) => {
      const code = (rawCode || "").trim().toUpperCase();
      if (!code) {
        showToast("Masukkan kode laporan (mis. CVR-001) atau layanan (mis. LYN-001).", "info");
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
      showToast(`Kode "${code}" tidak ditemukan. Coba CVR-001 atau LYN-001.`, "warning");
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

    const landMap = createLeafletMap("land-map", SEMARANG_CENTER, 12, "standard");
    if (landMap) {
      state.reports.forEach((r) => {
        window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) })
          .addTo(landMap)
          .bindPopup(
            `<div style="max-width:210px; font-family:var(--font-sans);">
              <div style="font-size:12px; font-weight:700; color:#4E6072;">${esc(r.id)} &middot; ${esc(getCategoryLabel(r.category))}</div>
              <div style="font-size:13px; font-weight:700; margin:4px 0 8px;">${esc(r.title)}</div>
              <a href="#laporan/${esc(r.id)}" style="display:inline-block; padding:8px 12px; border-radius:6px; background:#12355B; color:#fff; font-size:12px; font-weight:600;">Buka Detail</a>
            </div>`,
            { maxWidth: 224 }
          );
      });
    }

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

  /* ========================================================================
     VIEW 0: PUSAT AKSI & PANTAUAN WILAYAH (#dashboard)
     Structure: Asymmetric Action Hero + KPI Bento + Search + Category Tiles + Status Bar + 4-Col Deck
     Style: Swiss / Architectural Blueprint CIVORA (Navy, Orange, Teal, 1px borders, 2-4px corners)
     ======================================================================== */
