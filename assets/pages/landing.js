"use strict";
/* ==========================================================================
   CIVORA — Redesigned 10-Section Public Landing Page (#beranda)
   - Structure inspired by clean modern public service portal architecture
   - 100% CIVORA palette: Navy (#0B1F3A / #12355B), Teal (#0F766E / #3CC7BC),
     Warm Orange (#F2994A), Light Canvas (#F9FAFB / #FFFFFF)
   - NO shield emblem (uses animated CIVORA C-pin beacon SVG)
   - NO floating hero report card (clean hero with search bar + quick chips)
   - Smooth scroll-triggered reveals:
       * Left/Right headings glide from edges toward center
       * Assets & cards rise smoothly from bottom to top
   ========================================================================== */

  function renderLandingView(main) {
    const tuntas = state.reports.filter((r) => toStatusKey(r.status) === "tuntas");
    const activeReports = state.reports.filter((r) => !["digabung", "ditolak"].includes(toStatusKey(r.status)));
    const heroFeat = tuntas[0] || activeReports[0] || state.reports[0];
    const sideReports = activeReports.filter((r) => r.id !== (heroFeat && heroFeat.id)).slice(0, 3);

    const getRepThumb = (r) => {
      if (r.afterPhoto) return r.afterPhoto;
      if (r.beforePhoto) return r.beforePhoto;
      const byId = {
        "CVR-001": "assets/img/impact-after.jpg",
        "CVR-002": "assets/img/report-pju.jpg",
        "CVR-003": "assets/img/prop-mobility.jpg",
        "CVR-004": "assets/img/impact-before.jpg",
        "CVR-005": "assets/img/prop-community.jpg",
        "CVR-006": "assets/img/prop-green.jpg"
      };
      return byId[r.id] || "assets/img/prop-community.jpg";
    };

    const formatSlashDate = (raw) => {
      const d = String(raw || "").split(" ")[0];
      const parts = d.split("-");
      return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : d;
    };

    const serviceCards = [
      {
        href: "#layanan/sidnok-adminduk",
        title: "Si D'Nok Adminduk",
        desc: "KK, Akta Lahir/Mati, SKPWNI & IKD daring resmi Disdukcapil.",
        img: "assets/img/svc-admin.jpg"
      },
      {
        href: "#layanan/epuskesmas-pustaka",
        title: "e-Puskesmas (PUSTAKA)",
        desc: "Pendaftaran antrean online seluruh Puskesmas Kota Semarang.",
        img: "assets/img/svc-health.jpg"
      },
      {
        href: "#layanan/bapenda-lakone-pbb",
        title: "LAKONE & e-SPPT PBB",
        desc: "Cek & unduh SPPT PBB-P2 serta pajak daerah Bapenda Semarang.",
        img: "assets/img/svc-hero-wide.jpg"
      },
      {
        href: "#layanan/dpmptsp-perizinan",
        title: "Perizinan DPMPTSP",
        desc: "Izin usaha OSS-RBA, reklame & konsultasi perizinan daerah.",
        img: "assets/img/svc-hero.jpg"
      },
      {
        href: "#layanan/dlh-sampah-lingkungan",
        title: "Lingkungan & DLH",
        desc: "Bank sampah RW, angkut sampah & pemangkasan pohon rawan.",
        img: "assets/img/svc-waste.jpg"
      }
    ];

  main.innerHTML = `
      <!-- 1. HERO FULL-BLEED NAVY GELAP (Search + Quick Chips + Animated C-Pin Beacon) -->
      <section class="drb-hero" aria-label="Beranda Portal CIVORA Kota Semarang">
        <img src="assets/img/hero-semarang.jpg" alt="Koridor jalan protokol Kota Semarang" class="drb-hero-bg" fetchpriority="high" />
        <div class="drb-hero-scrim" aria-hidden="true"></div>

        <div class="land-wrap drb-hero-inner">
          <div class="drb-hero-grid">
            <div class="drb-hero-copy civ-rev civ-rev-left is-visible">
              <span class="drb-eyebrow">Portal Warga Kota Semarang &middot; Satu Pintu</span>
              <h1 class="drb-h1">CIVORA bersama<br/><span>warga Semarang.</span></h1>
              <p class="drb-lead">Laporkan masalah kota, akses layanan resmi Pemkot Semarang, dan pantau bukti tuntas secara terbuka dari satu tempat.</p>

              <form class="drb-search-bar" id="drb-hero-search" role="search" novalidate>
                <label for="drb-search-inp" class="sr-only">Cari laporan atau layanan</label>
                <input type="search" id="drb-search-inp" class="drb-search-inp" placeholder="Cari jalan, layanan, atau kode CVR-001..." autocomplete="off" />
                <button type="submit" class="drb-search-btn" aria-label="Cari di CIVORA">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                </button>
              </form>

              <div class="drb-quick-chips" aria-label="Pintasan kategori cepat">
                <button type="button" class="drb-chip" data-quick-cat="jalan">Jalan</button>
                <button type="button" class="drb-chip" data-quick-cat="drainase">Drainase</button>
                <button type="button" class="drb-chip" data-quick-cat="lampu">Lampu Jalan</button>
                <a href="#layanan/sidnok-adminduk" class="drb-chip">Si D&rsquo;Nok</a>
                <a href="#layanan/bapenda-lakone-pbb" class="drb-chip">PBB-P2</a>
              </div>
            </div>

            <!-- Floating 3D CIVORA C-Pin Emblem (NO shield!) -->
            <div class="drb-hero-visual civ-rev civ-rev-up is-visible" aria-hidden="true">
              <div class="drb-beacon-wrap">
                <span class="drb-ring drb-ring-1"></span>
                <span class="drb-ring drb-ring-2"></span>
                <div class="drb-cpin-float">
                  <img src="assets/img/civora-cpin-3d.jpg" alt="" width="440" height="440" class="drb-cpin-3d-img" fetchpriority="high" />
                </div>
                <span class="drb-float-dot drb-fd-1"></span>
                <span class="drb-float-dot drb-fd-2"></span>
                <span class="drb-float-dot drb-fd-3"></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. GRID 5 KARTU LAYANAN RESMI KOTA SEMARANG -->
      <section class="drb-sec drb-sec-light" id="sec-layanan" aria-labelledby="drb-svc-title">
        <div class="land-wrap">
          <div class="drb-split-head">
            <h2 class="drb-h2 civ-rev civ-rev-left" id="drb-svc-title">Layanan Publik<br/>untuk <span>Warga</span></h2>
            <p class="drb-head-sub civ-rev civ-rev-right">Akses langsung layanan daring resmi Pemerintah Kota Semarang lengkap dengan syarat dokumen dan tautan portal resmi.</p>
          </div>

          <div class="drb-svc-grid">
            ${serviceCards
              .map(
                (s, i) => `
              <a href="${esc(s.href)}" class="drb-svc-card civ-rev civ-rev-up" style="--stagger:${i * 70}ms;">
                <div class="drb-svc-copy">
                  <h3>${esc(s.title)}</h3>
                  <p>${esc(s.desc)}</p>
                </div>
                <div class="drb-svc-media">
                  <img src="${esc(s.img)}" alt="${esc(s.title)}" width="320" height="190" loading="lazy" />
                </div>
                <span class="drb-svc-arrow" aria-hidden="true">&rarr;</span>
              </a>`
      )
      .join("")}
          </div>
        </div>
      </section>

      <!-- 3. BANNER KARTU NAVY ROUNDED (Satu Pintu CIVORA) -->
      <section class="drb-sec drb-sec-white" aria-label="Portal Satu Pintu CIVORA">
        <div class="land-wrap">
          <div class="drb-app-banner civ-rev civ-rev-up">
            <div class="drb-app-copy civ-rev civ-rev-left">
              <span class="drb-app-kicker">Satu Pintu Digital</span>
              <h2 class="drb-app-title">Portal <span>CIVORA</span> Semarang</h2>
              <p>Buat laporan dalam 4 langkah mudah, lacak status secara terbuka, dan cek bukti foto sebelum–sesudah langsung dari perangkat Anda.</p>
              <div class="drb-app-actions">
                <a href="#peta" class="btn drb-btn-orange">Buka Peta Laporan &rarr;</a>
                <a href="#lapor" class="btn drb-btn-outline-light">Buat Laporan</a>
              </div>
            </div>

            <div class="drb-app-preview civ-rev civ-rev-right" aria-hidden="true">
              <div class="drb-phone-mock">
                <div class="drb-phone-notch"></div>
                <div class="drb-phone-head">
                  <strong>civora</strong>
                  <span>Semarang</span>
                </div>
                <div class="drb-phone-stats">
                  <div><strong class="tabular">${state.reports.length}</strong><small>Laporan</small></div>
                  <div><strong class="tabular">${tuntas.length}</strong><small>Tuntas</small></div>
                </div>
                <div class="drb-phone-mini-row"><span>16</span><small>Kecamatan Terjangkau</small></div>
                <div class="drb-phone-mini-row"><span>177</span><small>Kelurahan Lengkap</small></div>
                <div class="drb-phone-mini-row is-teal"><span>6</span><small>Layanan Resmi Pemkot</small></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. LAPORAN & BUKTI TUNTAS TERKINI (Split Feature: 1 Besar + 3 Baris) -->
      <section class="drb-sec drb-sec-light" id="sec-bukti" aria-labelledby="drb-news-title">
        <div class="land-wrap">
          <div class="drb-split-head">
            <h2 class="drb-h2 civ-rev civ-rev-left" id="drb-news-title">Laporan &amp; Bukti <span>Terkini</span></h2>
            <a href="#laporan" class="drb-see-all civ-rev civ-rev-right">Lihat Semua <span aria-hidden="true">&rarr;</span></a>
          </div>

          <div class="drb-news-grid">
            ${
              heroFeat
                ? `<a href="#laporan/${esc(heroFeat.id)}" class="drb-news-feat civ-rev civ-rev-up">
                     <img src="${esc(getRepThumb(heroFeat))}" alt="${esc(heroFeat.title)}" width="640" height="440" loading="lazy" />
                     <div class="drb-news-scrim" aria-hidden="true"></div>
                     <div class="drb-news-feat-body">
                       <span class="drb-feat-pill">${esc(heroFeat.id)} &middot; ${esc(DATA.STATUS_META[toStatusKey(heroFeat.status)]?.label || heroFeat.status)}</span>
                       <h3>${esc(heroFeat.title)}</h3>
                       <small>${esc(heroFeat.district)} &middot; ${esc(formatSlashDate(heroFeat.updatedAt))}</small>
                     </div>
                   </a>`
                : ""
            }

            <div class="drb-news-list">
              ${sideReports
                .map(
                  (r, i) => `
                <a href="#laporan/${esc(r.id)}" class="drb-news-item civ-rev civ-rev-right" style="--stagger:${i * 90}ms;">
                  <img src="${esc(getRepThumb(r))}" alt="" width="112" height="80" loading="lazy" class="drb-news-thumb" />
                  <div class="drb-news-copy">
                    <span class="drb-news-meta">${esc(r.id)} &middot; ${esc(DATA.STATUS_META[toStatusKey(r.status)]?.label || r.status)}</span>
                    <h3>${esc(r.title)}</h3>
                    <small>${esc(r.district)} &middot; ${esc(formatSlashDate(r.updatedAt))}</small>
                  </div>
                  <span class="drb-news-arrow" aria-hidden="true">&rarr;</span>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- 5. BANNER FOTO FULL-BLEED (Hadir di Tengah Warga) -->
      <section class="drb-full-band" aria-label="Kolaborasi warga dan dinas">
        <img src="assets/img/prop-community.jpg" alt="Suasana ruang publik dan interaksi warga Kota Semarang" class="drb-full-bg" loading="lazy" />
        <div class="drb-full-scrim" aria-hidden="true"></div>
        <div class="land-wrap drb-full-inner">
          <div class="drb-full-copy civ-rev civ-rev-left">
            <h2>Hadir di Tengah<br/><span>Warga Semarang.</span></h2>
            <p>Warga, komunitas lapangan, dan dinas teknis bekerja dalam satu alur transparan — setiap laporan memiliki penanggung jawab jelas hingga bukti foto selesai terbit.</p>
            <a href="#komunitas" class="btn drb-btn-orange">Kenali Komunitas &rarr;</a>
          </div>
        </div>
      </section>

      <!-- 6. JARINGAN LAYANAN 16 KECAMATAN / 177 KELURAHAN (Interactive Mini-Map) -->
      <section class="drb-sec drb-sec-white" aria-labelledby="drb-map-title">
        <div class="land-wrap">
          <div class="drb-split-head">
            <h2 class="drb-h2 civ-rev civ-rev-left" id="drb-map-title">Jaringan laporan di seluruh<br/><span>Kota Semarang</span></h2>
            <div class="civ-rev civ-rev-right drb-map-cta-col">
              <p>Mencakup <strong>16 kecamatan</strong> dan <strong>177 kelurahan</strong> dengan filter wilayah berjenjang dan lapisan heatmap urgensi.</p>
              <a href="#peta" class="btn drb-btn-orange btn-sm">Buka Peta Interaktif &rarr;</a>
            </div>
          </div>

          <div class="drb-map-frame civ-rev civ-rev-up">
            <div id="land-map" aria-label="Peta sebaran laporan Kota Semarang"></div>
          </div>
        </div>
      </section>

      <!-- 7. INFORMASI PUBLIK. MUDAH DIAKSES. (Split 2 Kolom + 4 List Row) -->
      <section class="drb-sec drb-sec-light" id="sec-mulai" aria-labelledby="drb-info-title">
        <div class="land-wrap drb-info-grid">
          <div class="civ-rev civ-rev-left">
            <span class="drb-info-kicker">Transparansi &amp; Bantuan</span>
            <h2 class="drb-h2" id="drb-info-title">Informasi Publik.<br/><span>Mudah Diakses.</span></h2>
            <p class="drb-head-sub" style="margin-top:10px; margin-bottom:18px;">Cek laporan per kecamatan, daftar proyek yang sedang berjalan, sampai diskusi warga Semarang langsung di sini.</p>
            <a href="#analitik" class="btn drb-btn-orange btn-sm">Lihat Data Wilayah &rarr;</a>
          </div>

          <div class="drb-info-list">
            <a href="#analitik" class="drb-info-row civ-rev civ-rev-right" style="--stagger:0ms;"><span>Sebaran &amp; Analitik 16 Kecamatan</span><span aria-hidden="true">&rarr;</span></a>
            <a href="#layanan" class="drb-info-row civ-rev civ-rev-right" style="--stagger:70ms;"><span>Layanan Harian</span><span aria-hidden="true">&rarr;</span></a>
            <a href="#transparansi" class="drb-info-row civ-rev civ-rev-right" style="--stagger:140ms;"><span>Daftar Proyek Kota Semarang</span><span aria-hidden="true">&rarr;</span></a>
            <a href="#musyawarah" class="drb-info-row civ-rev civ-rev-right" style="--stagger:210ms;"><span>Forum Warga</span><span aria-hidden="true">&rarr;</span></a>
          </div>
        </div>
      </section>

      <!-- 8. KOMITMEN LAYANAN TERBUKA (Split Editorial, zero fake portraits) -->
      <section class="drb-sec drb-sec-white" aria-label="Komitmen transparansi CIVORA">
        <div class="land-wrap drb-quote-grid">
          <div class="drb-quote-copy civ-rev civ-rev-left">
            <span class="drb-info-kicker">Komitmen Portal</span>
            <blockquote>&ldquo;Setiap laporan warga harus <span>terukur prosesnya</span> dan berakhir pada <span>bukti nyata.</span>&rdquo;</blockquote>
            <p>Metadata EXIF foto dibersihkan otomatis demi privasi pelapor. Verifikator tidak diperbolehkan menutup tuntas laporan yang diverifikasinya sendiri.</p>
          </div>
          <div class="drb-quote-art civ-rev civ-rev-up">
            <img src="assets/img/svc-hero-wide.jpg" alt="Ilustrasi pelayanan warga terpadu Kota Semarang" width="960" height="540" loading="lazy" />
          </div>
        </div>
      </section>

      <!-- 9. FOOTER NAVY GELAP + WATERMARK RAKSASA CIVORA -->
      <footer class="drb-footer" aria-label="Footer CIVORA Kota Semarang">
        <div class="land-wrap drb-footer-top">
          <div class="drb-footer-brand civ-rev civ-rev-left">
            <div class="drb-footer-logo">
              <svg width="28" height="28" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M76.05 28.14 A34 34 0 1 0 76.05 71.86" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" />
                <path fill-rule="evenodd" fill="#F2994A" d="M50 70 C50 70 37 56 37 46 A13 13 0 0 1 63 46 C63 56 50 70 50 70Z M50 41 a5 5 0 1 0 0.01 0Z" />
                <circle cx="84" cy="50" r="6" fill="#3CC7BC" />
              </svg>
              <strong>civora</strong>
            </div>
            <p>Layanan Publik &middot; Peta Laporan &middot; Musyawarah Warga Kota Semarang. Mockup simulasi tanpa backend.</p>
            <p class="drb-logo-meaning">Huruf C = lingkaran musyawarah dengan bukaan sebagai pintu. Pin oranye = laporan di peta. Titik teal = warga masuk, urusan tuntas.</p>
          </div>

          <div class="drb-footer-cols civ-rev civ-rev-right">
            <div>
              <h4>Layanan</h4>
              <a href="#lapor">Buat Laporan</a>
              <a href="#layanan">Layanan Harian</a>
              <a href="#peta">Peta Laporan</a>
              <a href="#musyawarah">Forum Warga</a>
            </div>
            <div>
              <h4>Transparansi</h4>
              <a href="#aksi">Bukti Tuntas</a>
              <a href="#analitik">Data Wilayah</a>
              <a href="#transparansi">Proyek Kota</a>
              <a href="#komunitas">Komunitas</a>
            </div>
            <div>
              <h4>Akses</h4>
              <a href="#masuk">Masuk Akun</a>
              <a href="#dashboard">Buka Portal</a>
              <button type="button" class="drb-footer-demo-btn" id="land-demo-btn">Mode Demo</button>
            </div>
          </div>
        </div>
        <div class="drb-footer-watermark" aria-hidden="true">CIVORA</div>
        <div class="land-wrap drb-footer-bottom">
          <span>&copy; 2026 CIVORA Kota Semarang &middot; Placeholder instansi &amp; SLA menunggu ketetapan Pemkot.</span>
          <span>Darurat jiwa: ${esc(DATA.EMERGENCY_NUMBER)}</span>
        </div>
      </footer>
    `;

    // Bind Hero Search
    const heroForm = document.getElementById("drb-hero-search");
    if (heroForm) {
      heroForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = (document.getElementById("drb-search-inp").value || "").trim();
        if (!q) {
          window.location.hash = "#peta";
          return;
        }
        const upper = q.toUpperCase();
        const exactReport = state.reports.find((r) => r.id.toUpperCase() === upper);
        if (exactReport) {
          window.location.hash = `#laporan/${exactReport.id}`;
          return;
        }
        ui.mapFilters = { ...ui.mapFilters, q };
        window.location.hash = "#peta";
      });
    }

    // Bind Quick Chips
    main.querySelectorAll("[data-quick-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: btn.getAttribute("data-quick-cat"), status: "all", urgency: "all", district: "all", kelurahan: "all" };
        window.location.hash = "#peta";
      });
    });

    // Footer Demo Mode Trigger
    const landDemo = document.getElementById("land-demo-btn");
    if (landDemo) landDemo.addEventListener("click", openDemoModeModal);

    // Real Interactive Leaflet Mini-Map for Semarang Network Section
    const miniMap = createLeafletMap("land-map", SEMARANG_CENTER, 12, "standard");
    if (miniMap) {
      state.reports
        .filter((r) => !["digabung", "ditolak"].includes(toStatusKey(r.status)))
        .forEach((r) => {
          window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) })
            .addTo(miniMap)
            .bindPopup(
              `<div style="max-width:200px; font-family:var(--font-sans);">
                <div style="font-size:11px; font-weight:700; color:#4E6072;">${esc(r.id)} &middot; ${esc(DATA.STATUS_META[toStatusKey(r.status)]?.label || r.status)}</div>
                <div style="font-size:12.5px; font-weight:700; margin:3px 0 6px;">${esc(r.title)}</div>
                <a href="#laporan/${esc(r.id)}" style="font-size:11.5px; font-weight:700; color:#12355B; text-decoration:underline;">Buka Detail</a>
              </div>`
            );
        });
    }

    // Smooth Directional Scroll Reveal Observer (left/right -> center, bottom -> top)
    const revEls = main.querySelectorAll(".civ-rev:not(.is-visible)");
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
      );
      revEls.forEach((el) => io.observe(el));
    } else {
      revEls.forEach((el) => el.classList.add("is-visible"));
    }
  }
