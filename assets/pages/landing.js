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

    const dirItems = [
      {
        idx: "01",
        href: "#lapor",
        title: "Buat Laporan Wilayah",
        desc: "Tandai titik kerusakan jalan, drainase, lampu jalan, atau sampah langsung di peta.",
        cta: "Laporkan isu",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
      },
      {
        idx: "02",
        href: "#peta",
        title: "Peta Laporan Kota",
        desc: "Telusuri laporan aktif berdasarkan kategori, urgensi, dan wilayah kecamatan.",
        cta: "Buka peta",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
      },
      {
        idx: "03",
        href: "#layanan",
        title: "Layanan Harian & Loket",
        desc: "Akses formulir digital berpelacakan serta syarat dokumen dan lokasi loket resmi.",
        cta: "Lihat katalog",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
      },
      {
        idx: "04",
        href: "#musyawarah",
        title: "Musyawarah Warga",
        desc: "Diskusikan kebutuhan lingkungan bersama warga, komunitas lapangan, dan dinas teknis.",
        cta: "Ikut diskusi",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
      },
      {
        idx: "05",
        href: "#transparansi",
        title: "Arsip Bukti Tuntas",
        desc: "Periksa dokumentasi foto sebelum dan sesudah penanganan beserta jejak status.",
        cta: "Periksa bukti",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      },
      {
        idx: "06",
        href: "#akun",
        title: "Akun, Privasi & Pantauan",
        desc: "Atur verifikasi OTP, mode anonim, wilayah domisili, serta pantauan laporan Anda.",
        cta: "Kelola akun",
        icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
      },
    ];

    const renderCaseCard = (r, i, total) => `
      <div class="cin-case-top">
        <span class="cin-case-idx tabular">${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
        <div class="cin-case-nav">
          <button type="button" class="cin-case-arrow" id="cin-prev" aria-label="Laporan sebelumnya">&larr;</button>
          <button type="button" class="cin-case-arrow" id="cin-next" aria-label="Laporan berikutnya">&rarr;</button>
        </div>
      </div>
      <a href="#laporan/${esc(r.id)}" class="cin-case-body">
        <div class="cin-case-copy">
          <span class="cin-case-code tabular">${esc(r.id)} &middot; ${esc(DATA.STATUS_META[r.status].label)}</span>
          <strong>${esc(r.title)}</strong>
          <small>${esc(r.district)} &middot; Periksa &rarr;</small>
        </div>
        <img src="${esc(getHeroThumb(r))}" alt="${esc(r.title)}" width="96" height="72" class="cin-case-thumb" />
      </a>
    `;

    main.innerHTML = `
      <!-- Section 1: Full-Bleed Documentary Semarang Hero (STEELVIA / CargoLink / ROFIX structure) -->
      <section class="cin-hero" aria-label="Beranda Portal CIVORA">
        <img src="assets/img/hero-semarang.jpg" alt="Koridor pedestrian dan jalan protokol Kota Semarang saat senja" class="cin-hero-bg" fetchpriority="high" />
        <div class="cin-hero-scrim" aria-hidden="true"></div>

        <div class="land-wrap cin-hero-inner">
          <div class="cin-hero-grid">
            <div class="cin-hero-copy">
              <span class="cin-eyebrow"><span class="sd-trust-dot" aria-hidden="true"></span>Portal Publik Kota Semarang &middot; Data Pelapor Terlindungi</span>
              <h1 class="cin-h1">Satu pintu untuk kota yang lebih <em>tertata &amp; terbuka.</em></h1>
              <p class="cin-lead">CIVORA menghubungkan warga, komunitas lapangan, dan dinas teknis untuk melaporkan isu geospasial, mengurus layanan harian, dan memantau bukti tuntas secara nyata.</p>
              <div class="cin-cta-row">
                <a href="#lapor" class="btn cin-btn-light">Buat Laporan <span class="cin-btn-dot" aria-hidden="true">&rarr;</span></a>
                <a href="#dashboard" class="btn cin-btn-ghost">Masuk Portal CIVORA</a>
              </div>
            </div>

            <aside class="cin-case-card" id="cin-case-card" aria-label="Laporan pilihan warga">
              ${renderCaseCard(featured[0], 0, featured.length)}
            </aside>
          </div>

          <div class="cin-bottom-rail">
            <div class="cin-quick-tasks" aria-label="Akses cepat layanan">
              <a href="#lapor" class="cin-task"><strong>01</strong><span>Buat Laporan</span></a>
              <a href="#peta" class="cin-task"><strong>02</strong><span>Peta Laporan</span></a>
              <a href="#layanan" class="cin-task"><strong>03</strong><span>Layanan Harian</span></a>
              <a href="#musyawarah" class="cin-task"><strong>04</strong><span>Musyawarah</span></a>
            </div>
            <div class="cin-live-counts" aria-label="Ringkasan data aktif">
              <div><strong class="tabular">${state.reports.length}</strong><span>Laporan tercatat</span></div>
              <div><strong class="tabular">${tuntas.length}</strong><span>Tuntas berbukti</span></div>
              <div><strong class="tabular">${DATA.SERVICES.length}</strong><span>Layanan aktif</span></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Clean Inline Service-Desk Code Tracker Strip -->
      <section class="cin-track-band" aria-label="Lacak status laporan atau layanan">
        <div class="land-wrap">
          <form class="cin-track-bar" id="sd-track-form" novalidate>
            <div class="cin-track-meta">
              <label for="sd-track-input" class="cin-track-title">Lacak Status Kode</label>
              <span class="cin-track-sub">Masukkan kode laporan (CVR) atau tiket layanan (LYN).</span>
            </div>
            <div class="cin-track-controls">
              <input type="search" id="sd-track-input" class="input cin-track-input" placeholder="Kode: CVR-001 atau LYN-001" autocomplete="off" />
              <button type="submit" class="btn btn-primary">Lacak Status</button>
            </div>
            <div class="cin-track-quick">
              <span>Cepat:</span>
              <button type="button" data-quick-track="CVR-001">CVR-001</button>
              <button type="button" data-quick-track="CVR-003">CVR-003</button>
              <button type="button" data-quick-track="LYN-001">LYN-001</button>
            </div>
          </form>
        </div>
      </section>

      <!-- Section 3: Soft Elevated Service & Module Directory -->
      <section id="sec-layanan" class="land-section" aria-label="Direktori layanan satu pintu">
        <div class="land-wrap">
          <div class="cin-sec-head">
            <div>
              <span class="cin-sec-kicker">Ekosistem Satu Pintu</span>
              <h2>Layanan &amp; Modul Utama</h2>
              <p>Akses langsung layanan publik, peta geospasial, dan ruang partisipasi warga tanpa bingung mencari dinas.</p>
            </div>
            <a href="#dashboard" class="btn btn-outline btn-sm">Buka Semua Modul &rarr;</a>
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

      <!-- Section 4: Wide Live Semarang Geospatial Map -->
      <section id="sec-peta" class="cin-map-band" aria-label="Peta laporan warga Kota Semarang">
        <div class="land-wrap">
          <div class="cin-sec-head">
            <div>
              <span class="cin-sec-kicker">Sebaran Geospasial</span>
              <h2>Peta Laporan Aktif Kota Semarang</h2>
              <p>Setiap pin terhubung langsung ke laporan warga, kategori masalah, dan status penanganan terkini.</p>
            </div>
            <a href="#peta" class="btn btn-primary btn-sm">Buka Peta Penuh &rarr;</a>
          </div>
          <div class="cin-map-card">
            <div class="cin-map-stage"><div id="land-map"></div></div>
            <div class="cin-map-foot">
              <div class="map-legend-items">
                ${DATA.CATEGORIES.map((c) => `<span class="legend-item"><span class="legend-swatch" style="background:${c.color};"></span>${esc(c.label)}</span>`).join("")}
              </div>
              <span class="tag-subtle tabular">${state.reports.length} titik laporan</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 5: Documentary Before / After Evidence Spotlight -->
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
                <span class="compare-label compare-label-right">Sesudah (Tuntas)</span>
                <input type="range" min="5" max="95" value="50" class="compare-range" id="land-compare-range" aria-label="Geser perbandingan foto sebelum dan sesudah" />
              </div>
              <div class="intl-proof-cap">
                <span>Geser garis tengah untuk membandingkan kondisi lapangan</span>
                <span class="dossier-code">${esc(proofReport.id)}</span>
              </div>
            </div>

            <div class="intl-case-panel">
              <span class="cin-sec-kicker">Bukti Penanganan Terbuka</span>
              <h2>${esc(proofReport.title)}</h2>
              <p class="intl-case-desc">Setiap laporan yang ditutup berstatus Tuntas wajib melampirkan dokumentasi sesudah penanganan agar warga dapat memeriksa hasilnya langsung dan menggunakan hak sanggah bila belum sesuai.</p>
              <dl class="intl-case-meta">
                <div><dt>Kode Laporan</dt><dd class="tabular">${esc(proofReport.id)}</dd></div>
                <div><dt>Wilayah</dt><dd>${esc(proofReport.district)}</dd></div>
                <div><dt>Status</dt><dd>${renderStatusBadge(proofReport.status)}</dd></div>
                <div><dt>Penanggung Jawab</dt><dd>${esc(proofReport.assignedTo)}</dd></div>
              </dl>
              <div class="intl-case-actions">
                <a href="#laporan/${esc(proofReport.id)}" class="btn btn-primary">Periksa Jejak ${esc(proofReport.id)}</a>
                <a href="#transparansi" class="btn btn-outline">Arsip Bukti Lainnya</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 6: Standards, Privacy & Portal Entry -->
      <section id="sec-mulai" class="land-info-band" aria-label="Perlindungan data dan akses portal">
        <div class="land-wrap">
          <div class="sd-info-grid">
            <div>
              <h2>Standar Layanan &amp; Perlindungan Warga</h2>
              <ul class="sd-notice-list">
                <li>
                  <strong>Privasi Identitas Pelapor</strong>
                  Nama dan nomor ponsel pelapor tidak dipublikasikan. Metadata lokasi EXIF pada foto unggahan dibersihkan otomatis sebelum disimpan.
                </li>
                <li>
                  <strong>Pengalihan Keadaan Darurat</strong>
                  Untuk kejadian darurat jiwa, kebakaran, atau kecelakaan berat, segera hubungi [NOMOR DARURAT: diverifikasi Pemkot], bukan melalui laporan warga.
                </li>
                <li>
                  <strong>Transparansi Penamaan Resmi</strong>
                  Penamaan unit teknis ([NAMA DINAS]) dan batas waktu penanganan ([SLA: ditetapkan dinas]) menggunakan penanda sementara menunggu ketetapan resmi Pemkot Semarang.
                </li>
              </ul>
            </div>

            <div class="sd-portal-box">
              <h3>Akses Ruang Kerja CIVORA</h3>
              <p>Masuk ke portal untuk memantau seluruh laporan wilayah, mengajukan layanan harian, atau mengelola preferensi privasi akun Anda.</p>
              <div class="sd-portal-actions">
                <a href="#dashboard" class="btn btn-primary btn-block">Buka Portal CIVORA</a>
                <a href="#masuk" class="btn btn-outline btn-block">Masuk / Verifikasi Akun OTP</a>
                <button type="button" class="btn btn-ghost btn-block" id="btn-replay-intro">Putar Ulang Intro Tirai</button>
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

    // Wire wide Semarang live map
    const landMap = createLeafletMap("land-map", SEMARANG_CENTER, 12, "standard");
    if (landMap) {
      state.reports.forEach((r) => {
        window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) })
          .addTo(landMap)
          .bindPopup(
            `<div class="map-popup-card">
              <div class="map-popup-meta">${esc(r.id)} &middot; ${esc(getCategoryLabel(r.category))}</div>
              <div class="map-popup-title">${esc(r.title)}</div>
              <a href="#laporan/${esc(r.id)}" class="btn btn-primary btn-sm">Buka Detail</a>
            </div>`,
            { maxWidth: 232 }
          );
      });
    }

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
