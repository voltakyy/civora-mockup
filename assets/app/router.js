"use strict";
  function toggleMotionPause() {
    ui.motionPaused = !ui.motionPaused;
    document.body.classList.toggle("motion-paused", ui.motionPaused);
    document.querySelectorAll("[data-toggle-pulse]").forEach((b) => {
      b.textContent = ui.motionPaused ? "Aktifkan Kedipan Kritis" : "Jeda Kedipan";
      b.setAttribute("aria-pressed", String(ui.motionPaused));
    });
  }

  /* ---------- Chrome & Navigation Sync ---------- */
  function closeMobileSidebar() {
    const sb = document.getElementById("portal-sidebar");
    const bd = document.getElementById("sidebar-backdrop");
    const btn = document.getElementById("sidebar-open-btn");
    if (sb) sb.classList.remove("is-open");
    if (bd) bd.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function updateChrome() {
    const u = getUser();
    const avatar = document.getElementById("topbar-avatar");
    const nameEl = document.getElementById("topbar-user-name");
    const roleEl = document.getElementById("topbar-role-label");
    const mobAkun = document.getElementById("mob-akun-label");
    const sideAkunLabel = document.getElementById("sidebar-akun-label");
    const notifCount = document.getElementById("topbar-notif-count");

    if (avatar) avatar.textContent = u.avatar;
    if (nameEl) nameEl.textContent = u.name;
    if (roleEl) roleEl.textContent = u.shortRole;
    if (notifCount) notifCount.textContent = String((state.notifications || []).length);

    const isStaff = u.role === "komunitas" || u.role === "petugas" || u.role === "admin";
    if (mobAkun) mobAkun.textContent = isStaff ? "Tugas" : "Akun";
    if (sideAkunLabel) sideAkunLabel.textContent = isStaff ? `Ruang Tugas (${u.shortRole})` : "Akun & Peran";

    const openReportsCount = (state.reports || []).filter(
      (r) => r.status !== "tuntas" && r.status !== "ditolak" && r.status !== "digabung"
    ).length;
    const sideCountEl = document.querySelector(".side-link-sub");
    if (sideCountEl) sideCountEl.textContent = `${openReportsCount} status terbuka`;

    const canCreate = canRole(u.role, "createReport");
    document.querySelectorAll('.topbar-lapor-btn, .portal-sidebar [data-nav="lapor"], .mobile-bottom-nav [data-nav="lapor"]').forEach((el) => {
      el.hidden = !canCreate;
    });

    const landingLogin = document.querySelector(".landing-login-link");
    if (landingLogin) {
      if (isAuthenticated()) {
        landingLogin.textContent = "Buka Portal";
        landingLogin.setAttribute("href", "#dashboard");
      } else {
        landingLogin.textContent = "Masuk";
        landingLogin.setAttribute("href", "#masuk");
      }
    }

    const route = parseHash();
    const activeNav =
      route.name === "laporan"
        ? "laporan-list"
        : route.name === "layanan-detail"
        ? "layanan"
        : route.name === "musyawarah-detail"
        ? "musyawarah"
        : route.name;

    document.querySelectorAll("[data-nav]").forEach((el) => {
      const active = el.getAttribute("data-nav") === activeNav;
      el.classList.toggle("is-active", active);
      if (active) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }

  /* ---------- Router ---------- */
  function navigate(hash) {
    if (window.location.hash === hash) renderRoute();
    else window.location.hash = hash;
  }

  function parseHash() {
    const raw = (window.location.hash || "#beranda").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    const head = parts[0] || "beranda";
    if (head === "beranda" || head === "landing") return { name: "beranda" };
    if (head === "dashboard") return { name: "dashboard" };
    if (head === "peta") return { name: "peta" };
    if (head === "laporan" && parts[1]) return { name: "laporan", param: parts[1] };
    if (head === "laporan") return { name: "laporan-list" };
    if (head === "lapor") return { name: "lapor" };
    if (head === "layanan" && parts[1]) return { name: "layanan-detail", param: parts[1] };
    if (head === "layanan") return { name: "layanan" };
    if (head === "musyawarah" && parts[1]) return { name: "musyawarah-detail", param: parts[1] };
    if (head === "musyawarah") return { name: "musyawarah" };
    if (head === "komunitas") return { name: "komunitas" };
    if (head === "aksi") return { name: "aksi" };
    if (head === "analitik") return { name: "analitik" };
    if (head === "transparansi") return { name: "transparansi" };
    if (head === "notifikasi") return { name: "notifikasi" };
    if (head === "masuk" || head === "login") return { name: "masuk" };
    if (head === "akun") return { name: "akun" };
    return { name: "beranda" };
  }

  const PUBLIC_ROUTES = new Set(["beranda", "masuk"]);

  function renderRoute() {
    closeMobileSidebar();
    destroyMaps();
    const route = parseHash();

    if (!PUBLIC_ROUTES.has(route.name) && !isAuthenticated()) {
      const requested = window.location.hash && window.location.hash !== "#" ? window.location.hash : "#dashboard";
      ui.returnHash = requested;
      ui.authNotice = `Silakan masuk (Email, Kata Sandi & verifikasi OTP) untuk mengakses halaman ${requested}.`;
      document.body.classList.toggle("is-landing", false);
      document.body.classList.toggle("is-auth", true);
      updateChrome();
      if (window.location.hash !== "#masuk") {
        history.replaceState(null, "", "#masuk");
      }
      const main = document.getElementById("main-content");
      renderLoginView(main);
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    document.body.classList.toggle("is-landing", route.name === "beranda");
    document.body.classList.toggle("is-auth", route.name === "masuk");
    updateChrome();
    const main = document.getElementById("main-content");

    switch (route.name) {
      case "beranda":
        renderLandingView(main);
        break;
      case "dashboard":
        renderDashboardView(main);
        break;
      case "peta":
        renderMapView(main);
        break;
      case "laporan-list":
        renderReportsDirectoryView(main);
        break;
      case "laporan":
        renderReportDetailView(main, route.param);
        break;
      case "lapor":
        renderCreateReportView(main);
        break;
      case "layanan":
        renderServicesView(main);
        break;
      case "layanan-detail":
        renderServiceDetailView(main, route.param);
        break;
      case "musyawarah":
        renderDiscussionsView(main);
        break;
      case "musyawarah-detail":
        renderDiscussionDetailView(main, route.param);
        break;
      case "komunitas":
        renderCommunitiesView(main);
        break;
      case "aksi":
        renderActionCampaignsView(main);
        break;
      case "analitik":
        renderAnalyticsView(main);
        break;
      case "transparansi":
        renderTransparencyView(main);
        break;
      case "notifikasi":
        renderNotificationsView(main);
        break;
      case "masuk":
        renderLoginView(main);
        break;
      case "akun":
        renderAccountView(main);
        break;
      default:
        renderDashboardView(main);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- Global Quick Search Modal (Ctrl+K) ---------- */
  function openGlobalSearchModal() {
    openModal(
      "Pencarian Cepat CIVORA",
      "Cari kode laporan (CVR), jalan, layanan harian, komunitas, atau proyek wilayah.",
      `
        <div class="field" style="gap:10px;">
          <label class="field-label" for="gs-input">Kata Kunci Pencarian</label>
          <input type="search" class="input" id="gs-input" placeholder="Ketik: Pandanaran, CVR-003, drainase, loket..." autofocus />
          <div id="gs-results" class="search-result-list" role="region" aria-label="Hasil pencarian"></div>
        </div>
      `,
      (root) => {
        const input = root.querySelector("#gs-input");
        const box = root.querySelector("#gs-results");
        function updateResults() {
          const q = input.value.trim().toLowerCase();
          const items = [];
          state.reports.forEach((r) => {
            if (!q || `${r.id} ${r.title} ${r.address} ${r.district}`.toLowerCase().includes(q)) {
              items.push({ kind: "Laporan", code: r.id, title: r.title, sub: `${r.district} · ${DATA.STATUS_META[r.status].label}`, hash: `#laporan/${r.id}` });
            }
          });
          DATA.SERVICES.forEach((s) => {
            if (!q || `${s.title} ${s.summary} ${s.agency}`.toLowerCase().includes(q)) {
              items.push({ kind: "Layanan", code: s.typeLabel, title: s.title, sub: s.agency, hash: `#layanan/${s.slug}` });
            }
          });
          state.discussions.filter((d) => !d.hiddenByModerator).forEach((d) => {
            if (!q || `${d.title} ${d.district} ${d.body}`.toLowerCase().includes(q)) {
              items.push({ kind: "Musyawarah", code: d.id, title: d.title, sub: `${d.district} · ${d.comments.length} tanggapan`, hash: `#musyawarah/${d.id}` });
            }
          });
          DATA.PUBLIC_PROJECTS.forEach((p) => {
            if (!q || `${p.title} ${p.district} ${p.agency}`.toLowerCase().includes(q)) {
              items.push({ kind: "Proyek", code: `${p.progress}%`, title: p.title, sub: `${p.district} · ${p.agency}`, hash: "#transparansi" });
            }
          });
          const top = items.slice(0, 8);
          box.innerHTML =
            top.length === 0
              ? `<div style="padding:14px; font-size:var(--text-xs); color:var(--ink-500);">Tidak ditemukan hasil untuk "${esc(q)}". Coba kode CVR atau nama kecamatan.</div>`
              : top
                  .map(
                    (it) => `
                    <a href="${esc(it.hash)}" class="search-result-item" data-gs-link>
                      <div style="min-width:0;">
                        <div style="font-size:var(--text-sm); font-weight:700; color:var(--ink-900);">${esc(it.title)}</div>
                        <div style="font-size:var(--text-xs); color:var(--ink-500);">${esc(it.sub)}</div>
                      </div>
                      <span class="dossier-code">${esc(it.kind)}</span>
                    </a>
                  `
                  )
                  .join("");
          box.querySelectorAll("[data-gs-link]").forEach((a) => a.addEventListener("click", closeModal));
        }
        input.addEventListener("input", updateResults);
        updateResults();
      }
    );
  }

  /* ========================================================================
     VIEW -1: LANDING PAGE PUBLIK (#beranda) — Swiss Blueprint + Service Desk
     ======================================================================== */
