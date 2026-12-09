(function () {
  "use strict";

  var D = window.CIVORA_DATA;

  var ICONS = {
    id: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="14" x="3" y="5" rx="2"/><line x1="7" y1="10" x2="11" y2="10"/><line x1="7" y1="14" x2="15" y2="14"/><circle cx="16" cy="10" r="1.5"/></svg>',
    school: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    lamp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    leaf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    heart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    megaphone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>',
    grid: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    road: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 19 8 5"/><path d="M20 19 16 5"/><path d="M12 19v-3"/><path d="M12 12v-2"/><path d="M12 6V5"/></svg>',
    warning: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    drain: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8v8M12 8v8M16 8v8M6 12h12"/></svg>',
    curb: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 16h10l8-8H11l-8 8z"/><path d="M3 16v3h10v-3"/></svg>',
    thumbUp: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>',
    chat: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    camera: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    crosshair: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>',
    layers: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    chevDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    arrowsH: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 9-4 3 4 3"/><path d="m16 9 4 3-4 3"/></svg>',
  };

  var state = {
    route: "dashboard/overview",
    roleIndex: 0,
    serviceTab: "masyarakat",
    activeStage: "",
    searchQuery: "",
    reportStatusFilter: "all",
    reportDistrictFilter: "all",
    reportCategoryFilter: "all",
    reportMapLayer: "map",
    hecatonTab: "all",
    hecatonFiltersOpen: false,
    hecatonPeriodDays: 30,
    hecatonShowHalo: true,
    voiceSort: "active",
    voiceCategory: "all",
    voiceTag: "",
    selectedReportId: "rep-4",
    activityFilter: "all",
    activeProposalId: "prop-1",
    compareSplit: 52,
    bannerMsg: "",
    mapCats: { jalan: true, rambu: true, drainase: true, lingkungan: true },
    mapShowHeatmap: true,
    mapUrgencyFilter: "all",
    mapCardOpen: true,
    pickerLat: -6.9889,
    pickerLng: 110.4158,
    pickerLayer: "map",
    proposalLat: -7.0545,
    proposalLng: 110.4382,
    proposalLayer: "map",
    serviceLayer: "map",
    detailLayer: "map",
    selectedServiceId: "svc-ikd",
    loginRoleIndex: 0,
    uploadedFileName: "",
    rbacMatrix: JSON.parse(JSON.stringify(D.rbacMatrix)),
    rbacAuditLog: D.rbacAuditLog.slice(),
    services: D.services.map(function (s) {
      return Object.assign({}, s, { statusItems: (s.statusItems || []).slice() });
    }),
    reports: D.reports.map(function (r) {
      return Object.assign({}, r, {
        timeline: (r.timeline || []).slice(),
        comments: (r.comments || []).slice(),
      });
    }),
    myActivity: D.myActivity.slice(),
    notifications: D.notifications.map(function (n) {
      return Object.assign({}, n);
    }),
    proposals: D.proposals.map(function (p) {
      return Object.assign({}, p, { comments: (p.comments || []).slice() });
    }),
    communities: D.communities.map(function (c) {
      return Object.assign({}, c);
    }),
    communityFeed: D.communityFeed.map(function (f) {
      return Object.assign({}, f);
    }),
    events: D.events.map(function (ev) {
      return Object.assign({}, ev);
    }),
    campaigns: D.campaigns.map(function (c) {
      return Object.assign({}, c);
    }),
    activities: D.activities.map(function (a) {
      return Object.assign({}, a);
    }),
    regionalInsights: D.regionalInsights.slice(),
    publicProjects: D.publicProjects.slice(),
    auditLogs: D.auditLogs.slice(),
    profile: Object.assign({}, D.userProfile, {
      preferences: Object.assign({}, D.userProfile.preferences),
      security: Object.assign({}, D.userProfile.security),
    }),
  };

  var publicRoot = document.getElementById("public-root");
  var viewRoot = document.getElementById("view-root");
  var dialog = document.getElementById("civora-dialog");
  var dialogTitle = document.getElementById("dialog-title");
  var dialogSub = document.getElementById("dialog-sub");
  var dialogBody = document.getElementById("dialog-body");
  var dialogFoot = document.getElementById("dialog-foot");
  var sidebar = document.getElementById("app-sidebar");
  var backdrop = document.getElementById("sidebar-backdrop");
  var shellMain = document.getElementById("shell-main");
  var backOverviewBtn = document.getElementById("back-overview-btn");
  var globalSearchInput = document.getElementById("global-search-input");
  var announcer = document.getElementById("sr-announcer");
  var lastFocusedEl = null;

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function badgeClass(tone) {
    if (tone === "danger") return "badge badge-danger";
    if (tone === "warn") return "badge badge-warn";
    if (tone === "success") return "badge badge-success";
    if (tone === "info") return "badge badge-info";
    return "badge badge-neutral";
  }

  function iconSvg(name) {
    return ICONS[name] || ICONS.grid;
  }

  function findReport(id) {
    for (var i = 0; i < state.reports.length; i++) {
      if (state.reports[i].id === id) return state.reports[i];
    }
    return state.reports[0];
  }

  function findProposal(id) {
    for (var i = 0; i < state.proposals.length; i++) {
      if (state.proposals[i].id === id) return state.proposals[i];
    }
    return state.proposals[0];
  }

  function findService(id) {
    for (var i = 0; i < state.services.length; i++) {
      if (state.services[i].id === id) return state.services[i];
    }
    return null;
  }

  function currentRole() {
    return D.roles[state.roleIndex] || D.roles[0];
  }

  function syncProfileWithRole() {
    var r = currentRole();
    state.profile.name = r.name;
    state.profile.email = r.email;
  }

  function formatLocation(address, district) {
    var addr = String(address || "").trim();
    var dist = String(district || "").trim();
    if (!dist) return addr;
    if (!addr) return dist;
    if (addr.toLowerCase().indexOf(dist.toLowerCase()) !== -1) {
      return addr;
    }
    return addr + ", " + dist;
  }

  function announce(msg) {
    if (!announcer) return;
    announcer.textContent = "";
    setTimeout(function () {
      announcer.textContent = msg;
    }, 60);
  }

  function updateHeaderStats() {
    var unread = state.notifications.filter(function (n) {
      return n.unread;
    }).length;
    var badgeEl = document.getElementById("topbar-notif-badge");
    var navNotifPill = document.getElementById("nav-notif-pill");
    var navReportPill = document.getElementById("nav-report-pill");

    if (badgeEl) {
      badgeEl.textContent = String(unread);
      badgeEl.hidden = unread === 0;
    }
    if (navNotifPill) navNotifPill.textContent = String(unread);
    if (navReportPill) navReportPill.textContent = String(state.reports.length);

    var r = currentRole();
    var displayName = state.roleIndex === 0 ? state.profile.name : r.name;
    var initials = displayName
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) {
        return w.charAt(0).toUpperCase();
      })
      .join("") || r.initials;

    document.getElementById("topbar-role-name").textContent = displayName;
    document.getElementById("topbar-role-sub").textContent = r.title;
    document.getElementById("topbar-role-avatar").textContent = initials;
    var quickCreateBtn = document.getElementById("quick-create-btn");
    if (quickCreateBtn) quickCreateBtn.hidden = !can("createReport");
    document.body.classList.toggle("is-compact", Boolean(state.profile.preferences.compactDensity));
  }

  function setDrawerOpen(open) {
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle("is-open", open);
    backdrop.hidden = !open;
    if (window.innerWidth <= 1023) {
      shellMain.inert = open;
    } else {
      shellMain.inert = false;
    }
  }

  function heroBlock(title, subtitle, chipText, actionHtml) {
    return (
      '<header class="page-head">' +
      '<div class="page-head-copy">' +
      "<h1>" + esc(title) + "</h1>" +
      "<p>" + esc(subtitle) + "</p>" +
      "</div>" +
      '<div class="page-actions">' +
      (chipText ? '<span class="page-meta-chip">' + esc(chipText) + "</span>" : "") +
      (actionHtml || "") +
      "</div>" +
      "</header>"
    );
  }

  var ROUTE_CAPABILITY = {
    "report/create": "createReport",
    "report/mine": "createReport",
    "voice/create": "createReport",
    "voice/voting": "voteProposal",
    "community/mine": "joinVolunteer",
    "action/my-activities": "joinVolunteer",
    "insights/regional": "viewRegionalInsights",
    "insights/analytics": "viewCityAnalytics",
    "admin/rbac": "manageRbac",
    "settings/rbac": "manageRbac",
  };

  function can(capKey) {
    var roleId = currentRole().id;
    var row = state.rbacMatrix[roleId];
    return Boolean(row && row[capKey]);
  }

  function canAccessRoute(route) {
    var reqCap = ROUTE_CAPABILITY[route];
    if (!reqCap) return true;
    return can(reqCap);
  }

  function logRbac(actionText, statusText) {
    var r = currentRole();
    state.rbacAuditLog.unshift({
      time: "Baru saja",
      actor: r.name + " (" + r.title + ")",
      action: actionText,
      status: statusText || "Diizinkan",
    });
    if (state.rbacAuditLog.length > 20) state.rbacAuditLog.pop();
  }

  function renderRbacDenied(route, capKey) {
    var r = currentRole();
    var capObj = D.rbacCapabilities.find(function (c) {
      return c.key === capKey;
    }) || { label: capKey, scope: route };
    return (
      heroBlock(
        "Akses Terbatas",
        "Halaman ini hanya tersedia untuk peran dengan kewenangan yang sesuai dalam sistem tata kelola CIVORA.",
        "403 · " + r.title,
        '<button type="button" class="btn btn-outline" data-go="dashboard/overview">Kembali ke Overview</button>'
      ) +
      '<section class="rbac-gate-card">' +
      '<span class="badge badge-danger" style="align-self:flex-start;">Akses Ditolak (403)</span>' +
      "<h2>Peran " + esc(r.title) + " tidak memiliki kewenangan: " + esc(capObj.label) + "</h2>" +
      "<p>Rute <strong>#" + esc(route) + "</strong> dilindungi kebijakan hak akses server dan tidak ditampilkan pada ruang kerja peran Anda. Masuk menggunakan akun yang berwenang melalui halaman login untuk mengakses modul ini.</p>" +
      '<div class="row-actions" style="flex-wrap:wrap;margin-top:6px;">' +
      '<button type="button" class="btn btn-primary" data-go="dashboard/overview">Kembali ke Overview</button>' +
      '<button type="button" class="btn btn-outline" data-go="login">Ganti Akun di Halaman Login</button>' +
      "</div>" +
      "</section>"
    );
  }

  function renderGovMastheadHtml() {
    return (
      '<div class="gov-masthead" role="region" aria-label="Identitas Portal Resmi">' +
      '<div class="lp-container">' +
      '<div class="gov-masthead-inner">' +
      '<span class="gov-masthead-label">' +
      iconSvg("shield") +
      "<span>Portal Layanan Publik &amp; Partisipasi Warga · Pilot Pemerintah Kota Semarang</span>" +
      "</span>" +
      '<span class="gov-masthead-meta">Sistem Terpadu · Terverifikasi</span>' +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderLandingPage() {
    return (
      renderGovMastheadHtml() +
      '<header class="lp-topbar">' +
      '<div class="lp-container">' +
      '<div class="lp-nav-inner">' +
      '<button type="button" class="brand-lockup" style="border:0;background:transparent;padding:0;text-align:left;" data-go="landing">' +
      '<div class="brand-emblem" aria-hidden="true">' + iconSvg("shield") + "</div>" +
      '<div><div class="brand-title">CIVORA</div><div class="brand-sub">Pemerintah Kota Semarang</div></div>' +
      "</button>" +
      '<nav class="lp-nav-links" aria-label="Navigasi Beranda Publik">' +
      '<button type="button" class="lp-nav-link" data-go="explore/services">Layanan Publik</button>' +
      '<button type="button" class="lp-nav-link" data-go="report/explore">Peta Laporan</button>' +
      '<button type="button" class="lp-nav-link" data-go="voice/explore">Aspirasi Warga</button>' +
      '<button type="button" class="lp-nav-link" data-go="transparency/projects">Transparansi</button>' +
      "</nav>" +
      '<div class="lp-nav-actions">' +
      '<button type="button" class="btn btn-outline" data-go="login">Masuk</button>' +
      '<button type="button" class="btn btn-primary" data-go="dashboard/overview">Buka Portal</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</header>" +
      '<main id="main-content">' +
      '<section class="lp-hero">' +
      '<div class="lp-container">' +
      '<div class="lp-hero-grid">' +
      '<div class="lp-hero-copy">' +
      "<h1>Layanan Publik, Peta Laporan Wilayah, dan Musyawarah Warga Semarang dalam Satu Portal</h1>" +
      "<p>CIVORA menghubungkan warga, komunitas lapangan, dan dinas teknis Kota Semarang untuk pengajuan layanan digital, pelaporan geospasial terverifikasi, serta pemantauan dampak secara terbuka.</p>" +
      '<div class="lp-cta-row">' +
      '<button type="button" class="btn btn-primary" style="min-height:42px;padding:0 18px;" data-go="login">Masuk ke Portal</button>' +
      '<button type="button" class="btn btn-outline" style="min-height:42px;padding:0 18px;" data-go="report/explore">Jelajahi Peta Semarang</button>' +
      "</div>" +
      '<div class="lp-hero-stats">' +
      '<div class="lp-stat"><strong class="tabular">' + state.services.length + " Layanan</strong><span>Masyarakat &amp; Administrasi</span></div>" +
      '<div class="lp-stat"><strong class="tabular">' + state.reports.length + " Titik Peta</strong><span>4 Kecamatan Pilot Aktif</span></div>" +
      '<div class="lp-stat"><strong class="tabular">' + state.proposals.length + " Usulan</strong><span>Kuorum Musyawarah Terbuka</span></div>" +
      "</div>" +
      "</div>" +
      '<div class="lp-hero-media">' +
      '<img src="assets/img/prop-mobility.jpg" alt="Koridor trotoar dan jalur sepeda modern di Kota Semarang" />' +
      '<div class="lp-media-caption"><span>Koridor Simpang Lima - Pandanaran · Pemantauan Real-Time</span><span class="code-stamp">Pilot 2026</span></div>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="lp-section">' +
      '<div class="lp-container">' +
      '<div class="lp-section-head">' +
      "<div><h2>Tiga Pilar Utama Ruang Kerja Publik</h2><p>Seluruh kanal terintegrasi dengan data lapangan, lokasi GPS akurat, dan riwayat status resmi.</p></div>" +
      '<button type="button" class="btn btn-outline" data-go="dashboard/overview">Lihat Semua Modul</button>' +
      "</div>" +
      '<div class="lp-pillars-grid">' +
      '<article class="lp-pillar-card">' +
      '<div><div class="card-icon" style="background:#eef3fa;color:#163a70;">' + iconSvg("road") + "</div>" +
      "<h3>Pelaporan Geospasial Akurat</h3>" +
      "<p>Tandai titik isu langsung pada peta Semarang dengan pemeriksaan duplikat 400 meter, foto bukti lapangan, dan filter rentang waktu.</p></div>" +
      '<button type="button" class="inline-action-btn" style="padding:4px 0;" data-go="report/explore">Buka Peta Laporan</button>' +
      "</article>" +
      '<article class="lp-pillar-card">' +
      '<div><div class="card-icon" style="background:#edf7f5;color:#0f6d5c;">' + iconSvg("megaphone") + "</div>" +
      "<h3>Musyawarah &amp; Kuorum Aspirasi</h3>" +
      "<p>Ajukan gagasan penataan wilayah lengkap dengan pin koordinat, galang dukungan warga, dan ikuti diskusi resmi bersama dinas mitra.</p></div>" +
      '<button type="button" class="inline-action-btn" style="padding:4px 0;" data-go="voice/explore">Buka CIVORA Voice</button>' +
      "</article>" +
      '<article class="lp-pillar-card">' +
      '<div><div class="card-icon" style="background:#fef7ec;color:#9a5b13;">' + iconSvg("shield") + "</div>" +
      "<h3>Layanan Digital &amp; Transparansi</h3>" +
      "<p>Ajukan layanan publik Disdukcapil, PPDB, Puskesmas, serta pantau progres anggaran proyek dan bukti Before/After lapangan.</p></div>" +
      '<button type="button" class="inline-action-btn" style="padding:4px 0;" data-go="explore/services">Buka Portal Layanan</button>' +
      "</article>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="lp-section lp-section-alt">' +
      '<div class="lp-container">' +
      '<div class="lp-section-head">' +
      "<div><h2>Bukti Dampak Lapangan Terverifikasi</h2><p>Taman RW 04 Tembalang (CVR-2027-0001): 420 kg sampah terangkut bersama 24 relawan Komunitas Hijau.</p></div>" +
      '<button type="button" class="btn btn-outline" data-go="action/impact">Uji Slider Before / After</button>' +
      "</div>" +
      '<div class="lp-impact-grid">' +
      '<div class="lp-impact-photo"><img src="assets/img/impact-before.jpg" alt="Kondisi Taman RW 04 sebelum pembersihan" /><span class="compare-tag compare-tag-before">Sebelum Aksi</span></div>' +
      '<div class="lp-impact-photo"><img src="assets/img/impact-after.jpg" alt="Kondisi Taman RW 04 sesudah revitalisasi" /><span class="compare-tag compare-tag-after">Sesudah Aksi · Terverifikasi</span></div>' +
      "</div>" +
      "</div>" +
      "</section>" +
      "</main>" +
      '<footer class="lp-footer">' +
      '<div class="lp-container">' +
      '<div class="lp-footer-inner">' +
      "<span>CIVORA · Portal Layanan Publik &amp; Partisipasi Warga Pemerintah Kota Semarang (Pilot)</span>" +
      '<div class="row-actions">' +
      '<button type="button" class="btn btn-outline" style="min-height:32px;font-size:0.78rem;" data-go="login">Masuk</button>' +
      '<button type="button" class="btn btn-outline" style="min-height:32px;font-size:0.78rem;" data-go="transparency/projects">Transparansi</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</footer>"
    );
  }

  function renderLoginPage() {
    var selRole = D.roles[state.loginRoleIndex] || D.roles[0];
    return (
      renderGovMastheadHtml() +
      '<div class="auth-shell">' +
      '<aside class="auth-aside">' +
      '<div>' +
      '<button type="button" class="inline-action-btn" style="color:#cbd5e1;padding:4px 0;" data-go="landing">&larr; Kembali ke Beranda Publik</button>' +
      '<div class="brand-lockup" style="margin-top:20px;">' +
      '<div class="brand-emblem" style="background:#ffffff;color:#0f2442;" aria-hidden="true">' + iconSvg("shield") + "</div>" +
      '<div><div class="brand-title" style="color:#ffffff;">CIVORA</div><div class="brand-sub" style="color:#b6c8e4;">Pemerintah Kota Semarang</div></div>' +
      "</div>" +
      "<h1>Akses Terpadu Berbasis Peran untuk Layanan &amp; Tata Kelola Kota</h1>" +
      "<p>Masuk menggunakan akun warga, penggerak komunitas, pegawai dinas mitra, atau administrator kota. Hak akses modul dan kewenangan disposisi tiket disesuaikan otomatis oleh sistem RBAC.</p>" +
      '<ul class="auth-feature-list">' +
      "<li>" + iconSvg("shield") + "<span><strong>Role-Based Access Control (RBAC):</strong> Pemisahan tegas antara hak pelaporan warga, pengelolaan aksi komunitas, disposisi instansi, dan tata kelola admin.</span></li>" +
      "<li>" + iconSvg("layers") + "<span><strong>Jejak Audit Transparan:</strong> Setiap login, pergantian peran, dan perubahan status tiket tercatat otomatis.</span></li>" +
      "<li>" + iconSvg("users") + "<span><strong>Satu Akun 9 Modul:</strong> Terhubung ke Peta Laporan, Voice, Layanan Publik, dan Transparansi APBD.</span></li>" +
      "</ul>" +
      "</div>" +
      '<div style="font-size:0.78rem;color:#94a3b8;">Mode Simulasi Pilot Semarang · Gunakan form di kanan atau pilih peran demo 1-klik.</div>' +
      "</aside>" +
      '<main id="main-content" class="auth-main">' +
      '<section class="auth-card">' +
      '<div><h2>Masuk ke Ruang Kerja CIVORA</h2><p style="margin:4px 0 0;font-size:0.84rem;color:var(--ink-muted);">Masukkan kredensial akun Anda atau pilih akun simulasi pilot di bawah.</p></div>' +
      bannerBlock() +
      '<form id="login-form" class="stack-lg" style="gap:12px;" novalidate>' +
      '<div class="field">' +
      '<label for="login-email">Email / NIP / Akun Pilot</label>' +
      '<input id="login-email" name="email" type="email" required value="' + esc(selRole.email) + '" data-error="login-email-err" placeholder="nama@semarang.go.id">' +
      '<div id="login-email-err" class="error-msg">Error: Masukkan alamat email akun yang valid.</div>' +
      "</div>" +
      '<div class="field">' +
      '<label for="login-password">Kata Sandi</label>' +
      '<input id="login-password" name="password" type="password" required minlength="6" value="Semarang2026" data-error="login-pass-err" placeholder="Minimal 6 karakter">' +
      '<div id="login-pass-err" class="error-msg">Error: Kata sandi minimal 6 karakter.</div>' +
      "</div>" +
      '<div class="field">' +
      '<label for="login-role-select">Peran Akses Sesi</label>' +
      '<select id="login-role-select" name="roleIndex">' +
      D.roles
        .map(function (r, idx) {
          return '<option value="' + idx + '"' + (state.loginRoleIndex === idx ? " selected" : "") + ">" + esc(r.title + " - " + r.name) + "</option>";
        })
        .join("") +
      "</select>" +
      "</div>" +
      '<button type="submit" class="btn btn-primary" style="width:100%;min-height:42px;">Masuk ke Ruang Kerja</button>' +
      "</form>" +
      '<div style="border-top:1px solid var(--border);padding-top:14px;">' +
      '<div style="font-size:0.78rem;font-weight:600;color:var(--ink-muted);margin-bottom:8px;">Akun Simulasi Pilot (1-Klik)</div>' +
      '<div class="auth-role-grid">' +
      D.roles
        .map(function (r, idx) {
          return (
            '<button type="button" class="auth-role-btn" data-quick-role="' + idx + '" data-target-route="dashboard/overview" aria-pressed="' + (state.loginRoleIndex === idx ? "true" : "false") + '">' +
            "<strong>" + esc(r.title) + "</strong>" +
            "<span>" + esc(r.name) + "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>" +
      "</main>" +
      "</div>"
    );
  }

  function reportPhotosFor(rep) {
    if (rep.status === "Selesai") {
      return [
        { src: "assets/img/impact-before.jpg", cap: "Dokumentasi awal lapangan (" + rep.code + ")" },
        { src: "assets/img/impact-after.jpg", cap: "Bukti sesudah penanganan terverifikasi" },
      ];
    }
    if (rep.mapCat === "jalan" || rep.mapCat === "rambu") {
      return [
        { src: "assets/img/report-pju.jpg", cap: "Kondisi lokasi " + rep.address },
        { src: "assets/img/prop-mobility.jpg", cap: "Koridor jalan & fasilitas sekitar " + rep.district },
      ];
    }
    return [
      { src: "assets/img/impact-before.jpg", cap: "Kondisi titik laporan di " + rep.district },
      { src: "assets/img/prop-green.jpg", cap: "Area pemulihan & saluran sekitar lokasi" },
    ];
  }

  function bannerBlock() {
    if (!state.bannerMsg) return "";
    return (
      '<div class="alert-banner" role="status">' +
      "<span>" + esc(state.bannerMsg) + "</span>" +
      "</div>"
    );
  }

  function renderLifecycleCard() {
    var html =
      '<section class="lifecycle-card" aria-label="Perjalanan Hidup dan Layanan Warga">' +
      '<div class="lifecycle-head">' +
      '<div class="lifecycle-title">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>' +
      "<span>Perjalanan Hidup &amp; Layanan Warga (Community Lifecycle)</span>" +
      "</div>" +
      '<button type="button" class="lifecycle-reset-btn" data-action="reset-lifecycle"' +
      (state.activeStage ? "" : " hidden") +
      ">Tampilkan Semua Tahap</button>" +
      "</div>" +
      '<div class="lifecycle-track">';

    D.lifecycleStages.forEach(function (st, idx) {
      var active = state.activeStage === st.id;
      html +=
        '<button type="button" class="stage-btn" data-stage="' + esc(st.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        '<span class="stage-num tabular">0' + (idx + 1) + "</span>" +
        '<span class="stage-text">' +
        '<span class="stage-name">' + esc(st.title) + "</span>" +
        '<span class="stage-hint">' + esc(st.hint) + "</span>" +
        "</span>" +
        "</button>";
    });

    html += "</div></section>";
    return html;
  }

  function filterServices() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.services.filter(function (svc) {
      if (svc.tab !== state.serviceTab) return false;
      if (state.activeStage && svc.stage !== state.activeStage) return false;
      if (q) {
        var hay = (
          svc.title + " " + svc.description + " " + svc.agency + " " + svc.location
        ).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderServicesPortalSection() {
    var items = filterServices();
    var html =
      renderLifecycleCard() +
      '<section class="portal-controls" aria-label="Filter Portal Layanan">' +
      '<div class="tab-row">' +
      '<div class="tab-group" role="tablist" aria-label="Kategori Layanan Digital">' +
      '<button type="button" class="tab-btn" role="tab" data-service-tab="masyarakat" aria-selected="' +
      (state.serviceTab === "masyarakat" ? "true" : "false") +
      '">Layanan Masyarakat</button>' +
      '<button type="button" class="tab-btn" role="tab" data-service-tab="administrasi" aria-selected="' +
      (state.serviceTab === "administrasi" ? "true" : "false") +
      '">Administrasi Pemerintahan</button>' +
      "</div>" +
      '<div class="portal-count tabular">Menampilkan ' + items.length + " layanan</div>" +
      "</div>" +
      '<div class="wide-search">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
      '<label for="service-search-input" class="visually-hidden">Cari layanan publik</label>' +
      '<input id="service-search-input" type="search" value="' + esc(state.searchQuery) + '" placeholder="Cari layanan publik (IKD, PPDB, Pandanaran, Bank Sampah)...">' +
      "</div>" +
      "</section>";

    if (items.length === 0) {
      html +=
        '<div class="empty-box">' +
        "<h2>Tidak ada layanan yang cocok</h2>" +
        "<p>Ubah kata kunci pencarian atau reset filter tahap kehidupan warga.</p>" +
        '<button type="button" class="btn btn-primary" data-action="reset-all-services">Reset Filter</button>' +
        "</div>";
      return html;
    }

    html += '<section class="service-grid" aria-label="Daftar Layanan Digital">';
    items.forEach(function (svc, idx) {
      var dotTone =
        svc.trafficTone === "danger"
          ? "tone-danger"
          : svc.trafficTone === "warning"
            ? "tone-warning"
            : svc.trafficTone === "success"
              ? "tone-success"
              : "tone-info";
      var svcCode = "SVC-0" + (idx + 1);
      html +=
        '<article class="service-card">' +
        '<div>' +
        '<div class="card-top">' +
        '<div class="card-icon" style="background:' + esc(svc.iconBg) + ";color:" + esc(svc.iconColor) + ';">' +
        iconSvg(svc.icon) +
        "</div>" +
        '<span class="code-stamp">' + esc(svcCode) + "</span>" +
        "</div>" +
        '<div class="card-body" style="margin-top:12px;">' +
        '<div class="card-agency">' + esc(svc.agency) + "</div>" +
        '<h2 class="card-title">' + esc(svc.title) + "</h2>" +
        '<p class="card-desc">' + esc(svc.description) + "</p>" +
        '<details class="status-disclosure">' +
        "<summary>Lihat Status Permohonan (" + svc.statusItems.length + ")</summary>" +
        '<div class="status-disclosure-body">' +
        svc.statusItems
          .map(function (st) {
            return (
              '<div class="mini-status-item">' +
              '<div class="mini-status-top"><span class="mini-status-code">' +
              esc(st.code) +
              '</span><span class="status-dot-label tone-info">' +
              esc(st.state) +
              "</span></div>" +
              '<span class="mini-status-label">' +
              esc(st.label) +
              "</span></div>"
            );
          })
          .join("") +
        "</div>" +
        "</details>" +
        "</div>" +
        "</div>" +
        '<div class="card-footer">' +
        '<div class="card-meta-users">' +
        '<span class="status-dot-label ' + dotTone + '">' + esc(svc.traffic) + "</span>" +
        '<span class="tabular" style="font-size:0.74rem;color:var(--ink-faint);">' + esc(svc.usersLabel) + "</span>" +
        "</div>" +
        '<button type="button" class="btn btn-primary" data-access-service="' + esc(svc.id) + '">Buka Layanan</button>' +
        "</div>" +
        "</article>";
    });
    html += "</section>";
    return html;
  }

  function getMapCategory(id) {
    for (var i = 0; i < D.mapCategories.length; i++) {
      if (D.mapCategories[i].id === id) return D.mapCategories[i];
    }
    return D.mapCategories[0];
  }

  function filteredMapReports() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.reports.filter(function (rep) {
      if (!state.mapCats[rep.mapCat || "jalan"]) return false;
      if (state.reportStatusFilter !== "all" && rep.status !== state.reportStatusFilter) return false;
      if (state.mapUrgencyFilter !== "all" && rep.urgency !== state.mapUrgencyFilter) return false;
      if (q) {
        var hay = (rep.code + " " + rep.title + " " + rep.address + " " + rep.district).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderFloatingInspectionCard(rep) {
    if (!rep || !state.mapCardOpen) return "";
    var cat = getMapCategory(rep.mapCat || "jalan");
    return (
      '<article class="map-float-card" aria-label="Detail titik laporan terpilih">' +
      '<div class="float-card-head">' +
      '<div style="display:flex;align-items:flex-start;gap:10px;min-width:0;">' +
      '<span class="occ-icon-circle" style="background:' + esc(cat.color) + ';">' + iconSvg(cat.icon) + "</span>" +
      '<div style="min-width:0;">' +
      '<h2 class="float-card-title">' + esc(cat.label) + " · " + esc(rep.code) + "</h2>" +
      '<div class="float-card-sub">' + esc(rep.address) + "</div>" +
      "</div>" +
      "</div>" +
      '<button type="button" class="float-close-btn" data-map-action="close-card" aria-label="Tutup kartu laporan">' + iconSvg("close") + "</button>" +
      "</div>" +
      '<div style="font-size:0.8rem;color:#e2e8f0;line-height:1.4;">' + esc(rep.title) + "</div>" +
      '<div class="float-card-meta">' +
      '<span class="' + badgeClass(rep.urgencyTone) + '">' + esc(rep.urgency) + "</span>" +
      '<span class="tabular">' + esc(rep.timeLabel || rep.date) + "</span>" +
      "</div>" +
      '<div class="float-card-foot">' +
      '<div class="float-metrics">' +
      '<button type="button" class="float-vote-btn' + (rep.voted ? " is-voted" : "") + '" data-map-vote="' + esc(rep.id) + '" style="display:inline-flex;align-items:center;gap:4px;">' + iconSvg("thumbUp") + "<span>" + rep.supports + "</span></button>" +
      '<span style="display:inline-flex;align-items:center;gap:4px;">' + iconSvg("chat") + "<span>" + (rep.comments ? rep.comments.length : 0) + "</span></span>" +
      '<span style="display:inline-flex;align-items:center;gap:4px;">' + iconSvg("camera") + "<span>" + (rep.photos || 1) + "</span></span>" +
      "</div>" +
      '<button type="button" class="btn btn-primary" style="min-height:28px;padding:4px 10px;font-size:0.74rem;" data-open-report="' + esc(rep.id) + '">Detail</button>' +
      "</div>" +
      "</article>"
    );
  }

  var activeMap = null;
  var activeTileLayer = null;
  var activeMarkerGroup = null;
  var activePickerMarker = null;
  var reportMarkersById = {};
  var heatLut = null;

  function buildHeatLut() {
    if (heatLut) return heatLut;
    var c = document.createElement("canvas");
    c.width = 256;
    c.height = 1;
    var ctx = c.getContext("2d");
    var grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(0.18, "rgba(37, 99, 235, 0.55)");
    grad.addColorStop(0.38, "rgba(34, 211, 238, 0.72)");
    grad.addColorStop(0.55, "rgba(34, 197, 94, 0.78)");
    grad.addColorStop(0.72, "rgba(250, 204, 21, 0.86)");
    grad.addColorStop(0.86, "rgba(249, 115, 22, 0.92)");
    grad.addColorStop(1.0, "rgba(220, 38, 38, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 1);
    heatLut = ctx.getImageData(0, 0, 256, 1).data;
    return heatLut;
  }

  function cleanupLeafletMaps() {
    if (activeMap) {
      try {
        activeMap.stop();
        activeMap.off();
        activeMap.remove();
      } catch (e) {}
    }
    activeMap = null;
    activeTileLayer = null;
    activeMarkerGroup = null;
    activePickerMarker = null;
    reportMarkersById = {};
  }

  function createTeardropHtml(color, iconName, isActive) {
    return (
      '<div class="civora-pin-marker' + (isActive ? " is-active" : "") + '">' +
      '<svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true">' +
      '<path d="M17 1C8.7 1 2 7.7 2 16c0 10.6 15 24.5 15 24.5S32 26.6 32 16C32 7.7 25.3 1 17 1z" fill="' + esc(color) + '" stroke="#ffffff" stroke-width="2"/>' +
      "</svg>" +
      '<span class="civora-pin-icon">' + iconSvg(iconName) + "</span>" +
      "</div>"
    );
  }

  function tileLayerUrl(mode) {
    if (mode === "satellite") {
      return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    }
    return "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  }

  function drawPublicHeatmap() {
    var canvas = document.getElementById("semarang-heat-canvas");
    if (!canvas || !activeMap) return;
    var size = activeMap.getSize();
    if (!size.x || !size.y) return;
    canvas.width = size.x;
    canvas.height = size.y;
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size.x, size.y);
    if (!state.mapShowHeatmap) return;

    var off = document.createElement("canvas");
    off.width = size.x;
    off.height = size.y;
    var octx = off.getContext("2d");

    var list = filteredMapReports();
    var zoom = activeMap.getZoom();
    var radius = Math.max(36, Math.min(72, 42 + (zoom - 11) * 9));

    var points = [];
    list.forEach(function (rep) {
      points.push({ lat: rep.lat, lng: rep.lng, w: rep.heatWeight || 0.9 });
      if (rep.district === "Semarang Tengah" || rep.district === "Tembalang") {
        points.push({ lat: rep.lat + 0.0045, lng: rep.lng - 0.0038, w: 0.52 });
        points.push({ lat: rep.lat - 0.0036, lng: rep.lng + 0.0042, w: 0.48 });
      }
    });

    points.forEach(function (pt) {
      var p = activeMap.latLngToContainerPoint([pt.lat, pt.lng]);
      if (p.x < -radius || p.y < -radius || p.x > size.x + radius || p.y > size.y + radius) return;
      var grd = octx.createRadialGradient(p.x, p.y, 2, p.x, p.y, radius);
      grd.addColorStop(0, "rgba(0,0,0," + Math.min(0.65, pt.w * 0.56) + ")");
      grd.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = grd;
      octx.beginPath();
      octx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      octx.fill();
    });

    var imgData = octx.getImageData(0, 0, size.x, size.y);
    var px = imgData.data;
    var lut = buildHeatLut();
    for (var i = 0; i < px.length; i += 4) {
      var a = px[i + 3];
      if (a > 0) {
        var idx = a * 4;
        px[i] = lut[idx];
        px[i + 1] = lut[idx + 1];
        px[i + 2] = lut[idx + 2];
        px[i + 3] = Math.round(lut[idx + 3] * 0.78);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  function refreshPublicMapInPlace() {
    if (activeMarkerGroup && activeMap && window.L) {
      activeMarkerGroup.clearLayers();
      var list = filteredMapReports();
      list.forEach(function (rep) {
        var cat = getMapCategory(rep.mapCat || "jalan");
        var icon = window.L.divIcon({
          className: "civora-pin-wrap",
          iconSize: [34, 42],
          iconAnchor: [17, 41],
          html: createTeardropHtml(cat.color, cat.icon, state.selectedReportId === rep.id),
        });
        var m = window.L.marker([rep.lat, rep.lng], { icon: icon, title: rep.title });
        m.on("click", function () {
          state.selectedReportId = rep.id;
          state.mapCardOpen = true;
          refreshPublicMapInPlace();
        });
        activeMarkerGroup.addLayer(m);
      });

      D.mapClusters.forEach(function (cls) {
        var cIcon = window.L.divIcon({
          className: "civora-cluster-wrap",
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          html: '<div class="civora-cluster-marker" title="' + esc(cls.label) + '"><span class="civora-cluster-core">' + cls.count + "</span></div>",
        });
        var cm = window.L.marker([cls.lat, cls.lng], { icon: cIcon });
        cm.on("click", function () {
          if (activeMap) activeMap.flyTo([cls.lat, cls.lng], cls.zoom);
        });
        activeMarkerGroup.addLayer(cm);
      });
    }

    drawPublicHeatmap();

    var slot = document.getElementById("map-float-card-slot");
    if (slot) {
      slot.innerHTML = renderFloatingInspectionCard(findReport(state.selectedReportId));
    }

    var heatBtn = document.querySelector('[data-map-action="toggle-heat"]');
    if (heatBtn) {
      heatBtn.setAttribute("aria-pressed", state.mapShowHeatmap ? "true" : "false");
    }

    var visibleList = filteredMapReports();
    var listRegion = document.getElementById("map-report-list");
    if (listRegion) {
      listRegion.innerHTML = visibleList.length
        ? visibleList.map(renderReportCard).join("")
        : '<div class="empty-box"><h2>Tidak ada titik cocok dengan filter aktif</h2><p>Aktifkan kembali layer kategori atau klik Reset.</p><button type="button" class="btn btn-primary" data-map-action="reset">Reset Filter</button></div>';
    }

    var countHud = document.getElementById("hud-report-count");
    if (countHud) countHud.textContent = String(visibleList.length);
  }

  function mountPublicMonitoringMap() {
    var el = document.getElementById("semarang-leaflet-map");
    if (!el || !window.L) return;
    cleanupLeafletMaps();
    activeMap = window.L.map(el, {
      center: [-7.012, 110.422],
      zoom: 12,
      zoomControl: false,
      zoomAnimation: false,
      markerZoomAnimation: false,
    });
    activeTileLayer = window.L.tileLayer(tileLayerUrl("map"), {
      className: "dark-osm-tiles",
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(activeMap);
    activeMarkerGroup = window.L.layerGroup().addTo(activeMap);
    activeMap.on("move zoom resize moveend", drawPublicHeatmap);
    refreshPublicMapInPlace();
    setTimeout(function () {
      if (activeMap) activeMap.invalidateSize();
    }, 180);
  }

  function updatePickerCoords(lat, lng, shouldFly) {
    var cleanLat = Number(lat.toFixed(4));
    var cleanLng = Number(lng.toFixed(4));
    if (state.route === "voice/create") {
      state.proposalLat = cleanLat;
      state.proposalLng = cleanLng;
      var propCoordsEl = document.getElementById("proposal-coords-text");
      if (propCoordsEl) propCoordsEl.textContent = cleanLat + ", " + cleanLng;
    } else {
      state.pickerLat = cleanLat;
      state.pickerLng = cleanLng;
      var coordsEl = document.getElementById("picker-coords-text");
      if (coordsEl) coordsEl.textContent = cleanLat + ", " + cleanLng;
    }
    if (activePickerMarker) {
      activePickerMarker.setLatLng([cleanLat, cleanLng]);
    }
    if (shouldFly && activeMap) {
      activeMap.setView([cleanLat, cleanLng], 15, { animate: false });
    }
  }

  function mountSingleLeafletMap(elId, lat, lng, mode, interactivePicker) {
    var el = document.getElementById(elId);
    if (!el || !window.L) return;
    cleanupLeafletMaps();
    activeMap = window.L.map(el, {
      center: [lat, lng],
      zoom: interactivePicker ? 15 : 15,
      zoomControl: false,
      zoomAnimation: false,
      markerZoomAnimation: false,
    });
    window.L.control.zoom({ position: "bottomright" }).addTo(activeMap);
    activeTileLayer = window.L.tileLayer(tileLayerUrl(mode), {
      maxZoom: 19,
      attribution: mode === "satellite" ? "Tiles &copy; Esri" : "&copy; OpenStreetMap",
    }).addTo(activeMap);

    var redPin = window.L.divIcon({
      className: "civora-pin-wrap",
      iconSize: [34, 42],
      iconAnchor: [17, 41],
      html: createTeardropHtml("#DC2626", interactivePicker ? "road" : "warning", true),
    });

    activePickerMarker = window.L.marker([lat, lng], {
      icon: redPin,
      draggable: Boolean(interactivePicker),
    }).addTo(activeMap);

    if (interactivePicker) {
      activePickerMarker.on("dragend", function (ev) {
        var ll = ev.target.getLatLng();
        updatePickerCoords(ll.lat, ll.lng, false);
      });
      activeMap.on("click", function (ev) {
        updatePickerCoords(ev.latlng.lat, ev.latlng.lng, false);
      });
    } else if (state.route === "explore/service-detail") {
      var detailSvc = findService(state.selectedServiceId);
      if (detailSvc) {
        activePickerMarker.bindPopup(
          '<div style="font-family:Poppins,sans-serif;font-feature-settings:\'zero\' 0;min-width:190px;">' +
            '<div style="display:inline-block;font-size:11px;font-weight:600;background:#eef3fa;border:1px solid #c7d8f0;color:#163a70;border-radius:4px;padding:1px 7px;">' + esc(detailSvc.agency) + "</div>" +
            '<div style="font-weight:700;font-size:12.5px;margin:4px 0 2px;">' + esc(detailSvc.title) + "</div>" +
            '<div style="font-size:11px;color:#475569;">' + esc(detailSvc.location) + "</div>" +
            "</div>"
        );
      }
    } else {
      var detailRep = findReport(state.selectedReportId);
      window.L.circle([lat, lng], {
        radius: 320,
        color: "#163a70",
        weight: 1.5,
        fillColor: "#163a70",
        fillOpacity: 0.1,
      }).addTo(activeMap);
      if (detailRep) {
        activePickerMarker.bindPopup(
          '<div style="font-family:Poppins,sans-serif;font-feature-settings:\'zero\' 0;min-width:190px;">' +
            '<div style="display:inline-block;font-size:11px;font-weight:600;background:#f0f9f7;border:1px solid #b7e4dc;color:#0f5c55;border-radius:4px;padding:1px 7px;">' + esc(detailRep.code) + "</div>" +
            '<div style="font-weight:700;font-size:12.5px;margin:4px 0 2px;">' + esc(detailRep.title) + "</div>" +
            '<div style="font-size:11px;color:#475569;">' + esc(detailRep.address) + ", " + esc(detailRep.district) + "</div>" +
            "</div>"
        );
      }
    }
    setTimeout(function () {
      if (activeMap) activeMap.invalidateSize();
    }, 180);
  }

  function statusPinColor(status) {
    if (status === "Selesai") return "#16a34a";
    if (status === "Diproses") return "#eab308";
    if (status === "Diteruskan") return "#2563eb";
    if (status === "Terverifikasi") return "#0d9488";
    return "#64748b";
  }

  function statusToneClass(tone) {
    if (tone === "danger") return "tone-danger";
    if (tone === "warning") return "tone-warning";
    if (tone === "success") return "tone-success";
    return "tone-info";
  }

  function renderReportMapBox(canvasId, layerMode, countText, legendHint) {
    return (
      '<section class="report-overview-map-card" aria-label="Peta Titik Laporan Semarang">' +
      '<div class="report-overview-map-wrap">' +
      '<div class="map-mode-toggle" role="group" aria-label="Mode tampilan peta Semarang">' +
      '<button type="button" class="mode-btn" data-report-map-layer="map" aria-pressed="' + (layerMode === "map" ? "true" : "false") + '">Map</button>' +
      '<button type="button" class="mode-btn" data-report-map-layer="satellite" aria-pressed="' + (layerMode === "satellite" ? "true" : "false") + '">Satellite</button>' +
      "</div>" +
      '<div id="' + esc(canvasId) + '" class="report-overview-leaflet" aria-label="Peta sebaran titik laporan Semarang"></div>' +
      "</div>" +
      '<div class="report-map-legend">' +
      '<div class="report-legend-items">' +
      '<span class="legend-dot-item"><i style="background:#0d9488;"></i>Terverifikasi</span>' +
      '<span class="legend-dot-item"><i style="background:#eab308;"></i>Diproses</span>' +
      '<span class="legend-dot-item"><i style="background:#2563eb;"></i>Diteruskan</span>' +
      '<span class="legend-dot-item"><i style="background:#16a34a;"></i>Selesai</span>' +
      '<span style="color:var(--ink-faint);">' + esc(legendHint || "Klik pin atau tombol Lihat di Peta untuk fokus koordinat.") + "</span>" +
      "</div>" +
      '<span class="code-stamp tabular">' + esc(countText) + "</span>" +
      "</div>" +
      "</section>"
    );
  }

  function drawHecatonHalo(items) {
    var canvas = document.getElementById("hecaton-halo-canvas");
    if (!canvas || !activeMap) return;
    var size = activeMap.getSize();
    if (!size.x || !size.y) return;
    canvas.width = size.x;
    canvas.height = size.y;
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size.x, size.y);
    if (!state.hecatonShowHalo) return;

    items.forEach(function (rep) {
      if (typeof rep.lat !== "number" || typeof rep.lng !== "number") return;
      var pt = activeMap.latLngToContainerPoint([rep.lat, rep.lng]);
      var radius = rep.urgency === "Kritis" ? 46 : 36;
      var grad = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, radius);
      if (rep.urgency === "Kritis") {
        grad.addColorStop(0, "rgba(220, 38, 38, 0.24)");
        grad.addColorStop(0.55, "rgba(15, 118, 110, 0.14)");
        grad.addColorStop(1, "rgba(15, 118, 110, 0)");
      } else {
        grad.addColorStop(0, "rgba(15, 118, 110, 0.26)");
        grad.addColorStop(0.65, "rgba(14, 165, 233, 0.12)");
        grad.addColorStop(1, "rgba(14, 165, 233, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function mountReportOverviewMap(canvasId, items, layerMode, isHecaton) {
    var el = document.getElementById(canvasId);
    if (!el || typeof window.L === "undefined") return;
    cleanupLeafletMaps();

    var center = [-7.015, 110.428];
    activeMap = window.L.map(el, {
      center: center,
      zoom: 12,
      minZoom: 11,
      maxZoom: 18,
      zoomControl: !isHecaton,
      zoomAnimation: false,
      markerZoomAnimation: false,
    });
    activeTileLayer = window.L.tileLayer(tileLayerUrl(layerMode || "map"), {
      maxZoom: 19,
      attribution: layerMode === "satellite" ? "Esri World Imagery" : "&copy; OpenStreetMap",
    }).addTo(activeMap);
    activeMarkerGroup = window.L.layerGroup().addTo(activeMap);

    var bounds = [];
    items.forEach(function (rep) {
      if (typeof rep.lat !== "number" || typeof rep.lng !== "number") return;
      bounds.push([rep.lat, rep.lng]);
      var col = statusPinColor(rep.status);
      var icon;
      if (isHecaton) {
        var catInfo = getMapCategory(rep.mapCat || "jalan");
        var pinColor = rep.status === "Selesai" ? "#15803d" : rep.status === "Diteruskan" ? "#1d4ed8" : catInfo.color;
        var hasAlert = rep.urgency === "Kritis" || rep.urgency === "Tinggi";
        icon = window.L.divIcon({
          className: "hecaton-pin-wrap",
          html:
            '<div class="hecaton-pin" style="border-color:' + esc(pinColor) + ";color:" + esc(pinColor) + ';">' +
            iconSvg(catInfo.icon) +
            (hasAlert ? '<span class="hecaton-pin-dot"></span>' : "") +
            "</div>",
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -16],
        });
      } else {
        icon = window.L.divIcon({
          className: "civora-dot-icon-wrap",
          html: '<span class="status-dot-pin" style="background:' + esc(col) + ';"></span>',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
          popupAnchor: [0, -10],
        });
      }
      var m = window.L.marker([rep.lat, rep.lng], { icon: icon }).addTo(activeMarkerGroup);
      m.bindPopup(
        '<div style="font-family:Poppins,sans-serif;font-feature-settings:\'zero\' 0;min-width:215px;">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:5px;">' +
          '<span style="font-size:11px;font-weight:600;background:#ecfdf5;border:1px solid #86efac;color:#15803d;padding:1px 7px;border-radius:4px;">' + esc(rep.code) + "</span>" +
          '<span style="font-size:11px;font-weight:700;color:' + esc(col) + ';">' + esc(rep.status) + "</span>" +
          "</div>" +
          '<div style="font-weight:700;font-size:13px;color:#0f172a;line-height:1.35;margin-bottom:4px;">' + esc(rep.title) + "</div>" +
          '<div style="font-size:11.5px;color:#475569;margin-bottom:8px;">' + esc(rep.address) + " &middot; " + esc(rep.district) + "</div>" +
          '<button type="button" class="btn btn-primary" style="min-height:28px;padding:3px 10px;font-size:11.5px;" data-open-report="' + esc(rep.id) + '">Buka Detail</button>' +
          "</div>"
      );
      reportMarkersById[rep.id] = m;
    });

    var fitOpts =
      isHecaton && window.innerWidth > 1023
        ? { paddingTopLeft: [376, 36], paddingBottomRight: [44, 124], maxZoom: 14 }
        : { padding: [32, 32], maxZoom: 14 };

    if (bounds.length === 1) {
      activeMap.setView(bounds[0], 14);
    } else if (bounds.length > 1) {
      activeMap.fitBounds(bounds, fitOpts);
    }

    if (isHecaton) {
      activeMap.on("move zoom resize", function () {
        drawHecatonHalo(items);
      });
    }
    setTimeout(function () {
      if (activeMap) {
        activeMap.invalidateSize();
        if (isHecaton) drawHecatonHalo(items);
      }
    }, 180);
  }

  function renderSemarangMapSvg() {
    var visibleList = filteredMapReports();
    var countsByCat = {};
    D.mapCategories.forEach(function (c) {
      countsByCat[c.id] = 0;
    });
    state.reports.forEach(function (r) {
      var k = r.mapCat || "jalan";
      countsByCat[k] = (countsByCat[k] || 0) + 1;
    });

    var html =
      '<section class="map-cockpit" aria-label="Peta Monitoring Kota Semarang">' +
      '<div class="map-hud">' +
      '<div class="hud-meta">' +
      '<span class="hud-meta-item"><strong>Kota Semarang · Jateng</strong></span>' +
      '<span class="hud-meta-item tabular">02 Des 2026 · 19:40 WIB</span>' +
      "</div>" +
      '<div class="hud-pills">' +
      '<span class="hud-pill hud-pill-blue">Titik Aktif <strong id="hud-report-count" class="tabular">' + visibleList.length + "</strong></span>" +
      '<span class="hud-pill hud-pill-cyan">Wilayah Pilot <strong>4 Kec</strong></span>' +
      '<span class="hud-pill hud-pill-online">SISTEM ONLINE</span>' +
      "</div>" +
      "</div>" +
      '<div class="map-stage-grid">' +
      '<aside class="map-side" aria-label="Kontrol Layer & Filter Peta">' +
      '<div>' +
      '<div class="map-side-head"><span class="map-side-title">Kejadian</span><span class="map-side-title tabular">' + state.reports.length + "</span></div>" +
      '<div class="occ-list" style="margin-top:8px;">' +
      D.mapCategories
        .map(function (c) {
          return (
            '<button type="button" class="occ-row" data-map-focus-cat="' + esc(c.id) + '" aria-pressed="' + (state.mapCats[c.id] ? "true" : "false") + '">' +
            '<span class="occ-left"><span class="occ-icon-circle" style="background:' + esc(c.color) + ';">' + iconSvg(c.icon) + "</span><span>" + esc(c.label) + "</span></span>" +
            '<span class="occ-count tabular" style="color:' + esc(c.color) + ';">' + (countsByCat[c.id] || 0) + "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      '<div class="heat-box">' +
      '<span class="map-side-title">Peta Panas (Heatmap)</span>' +
      '<div class="heat-ramp" aria-hidden="true"></div>' +
      '<div class="heat-labels"><span>RENDAH</span><span>SEDANG</span><span>TINGGI</span></div>' +
      "</div>" +
      '<div>' +
      '<div class="map-side-head"><span class="map-side-title">Filter Layer</span><button type="button" class="map-reset-link" data-map-action="reset">Reset</button></div>' +
      '<div class="layer-toggle-list" style="margin-top:8px;">' +
      D.mapCategories
        .map(function (c) {
          return (
            '<label class="toggle-row">' +
            '<span class="occ-left"><span class="occ-icon-circle" style="width:24px;height:24px;background:' + esc(c.color) + ';">' + iconSvg(c.icon) + "</span><span>" + esc(c.label) + "</span></span>" +
            '<input type="checkbox" class="map-switch" data-map-cat-toggle="' + esc(c.id) + '"' + (state.mapCats[c.id] ? " checked" : "") + ">" +
            "</label>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      '<details class="adv-filter-details">' +
      '<summary><span>Filter Lanjutan</span><span>' + iconSvg("chevDown") + "</span></summary>" +
      '<div class="adv-filter-body">' +
      '<div><div class="map-side-title" style="margin-bottom:6px;">Urgensi</div><div class="adv-chip-row">' +
      ["all", "Kritis", "Tinggi", "Sedang"]
        .map(function (u) {
          return '<button type="button" class="dark-chip-btn" data-map-urgency="' + u + '" aria-pressed="' + (state.mapUrgencyFilter === u ? "true" : "false") + '">' + (u === "all" ? "Semua" : u) + "</button>";
        })
        .join("") +
      "</div></div>" +
      '<div><div class="map-side-title" style="margin-bottom:6px;">Status</div><div class="adv-chip-row">' +
      ["all", "Diteruskan", "Terverifikasi", "Diproses", "Selesai"]
        .map(function (st) {
          return '<button type="button" class="dark-chip-btn" data-report-status="' + st + '" aria-pressed="' + (state.reportStatusFilter === st ? "true" : "false") + '">' + (st === "all" ? "Semua" : st) + "</button>";
        })
        .join("") +
      "</div></div>" +
      "</div>" +
      "</details>" +
      "</aside>" +
      '<div class="map-canvas-wrap">' +
      '<div id="semarang-leaflet-map" aria-label="Peta gelap Kota Semarang"></div>' +
      '<canvas id="semarang-heat-canvas" aria-hidden="true"></canvas>' +
      '<div id="map-float-card-slot">' + renderFloatingInspectionCard(findReport(state.selectedReportId)) + "</div>" +
      '<div class="map-controls-dock" aria-label="Kontrol zoom dan layer peta">' +
      '<button type="button" class="dock-btn" data-map-action="recenter" title="Pusatkan ke Kota Semarang" aria-label="Pusatkan ke Kota Semarang">' + iconSvg("crosshair") + "</button>" +
      '<button type="button" class="dock-btn" data-map-action="zoom-in" title="Perbesar peta" aria-label="Perbesar peta">+</button>' +
      '<button type="button" class="dock-btn" data-map-action="zoom-out" title="Perkecil peta" aria-label="Perkecil peta">-</button>' +
      '<button type="button" class="dock-btn" data-map-action="toggle-heat" aria-pressed="' + (state.mapShowHeatmap ? "true" : "false") + '" title="Tampilkan atau sembunyikan peta panas" aria-label="Toggle heatmap">' + iconSvg("layers") + "</button>" +
      "</div>" +
      '<div class="map-scale-bar"><div class="map-scale-line"></div><div class="map-scale-nums"><span>0</span><span>1</span><span>2 km</span></div></div>' +
      "</div>" +
      "</div>" +
      "</section>";
    return html;
  }

  function filteredReports(tabOverride) {
    var q = state.searchQuery.trim().toLowerCase();
    var tab = typeof tabOverride === "string" ? tabOverride : state.hecatonTab;
    return state.reports.filter(function (rep) {
      if (state.reportStatusFilter !== "all" && rep.status !== state.reportStatusFilter) return false;
      if (state.reportDistrictFilter !== "all" && rep.district !== state.reportDistrictFilter) return false;
      if (state.reportCategoryFilter !== "all" && rep.category !== state.reportCategoryFilter) return false;
      if (typeof rep.daysAgo === "number" && rep.daysAgo > state.hecatonPeriodDays) return false;
      if (tab === "new" && rep.status !== "Terverifikasi") return false;
      if (tab === "progress" && rep.status !== "Diproses" && rep.status !== "Diteruskan") return false;
      if (tab === "resolved" && rep.status !== "Selesai") return false;
      if (tab === "mine" && !rep.mine) return false;
      if (q) {
        var hay = (rep.code + " " + rep.title + " " + rep.address + " " + rep.district + " " + rep.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderUrgencyBars(urgency) {
    var cls = urgency === "Kritis" ? "tone-high" : urgency === "Tinggi" ? "tone-med" : "tone-low";
    var barCls = urgency === "Kritis" ? "is-high" : urgency === "Tinggi" ? "is-med" : "is-low";
    return (
      '<span class="hecaton-urgency ' + cls + '">' +
      "<span>" + esc(urgency) + "</span>" +
      '<span class="signal-bars ' + barCls + '" aria-hidden="true"><i></i><i></i><i></i></span>' +
      "</span>"
    );
  }

  function hecatonStatusPillClass(status) {
    if (status === "Selesai") return "st-done";
    if (status === "Diproses") return "st-process";
    if (status === "Diteruskan") return "st-forward";
    return "st-verify";
  }

  function renderHecatonCard(rep) {
    var selected = state.selectedReportId === rep.id;
    return (
      '<article class="hecaton-card' + (selected ? " is-selected" : "") + '" data-report-card="' + esc(rep.id) + '">' +
      '<div class="hecaton-card-top">' +
      '<div>' +
      '<h2 class="hecaton-card-title">' + esc(rep.title) + "</h2>" +
      '<div class="hecaton-card-meta">' +
      '<span class="tabular">' + esc(rep.date) + "</span>" +
      "<span>" + esc(rep.category) + "</span>" +
      "</div>" +
      "</div>" +
      renderUrgencyBars(rep.urgency) +
      "</div>" +
      '<p class="hecaton-card-desc">' + esc(rep.description) + "</p>" +
      '<div class="hecaton-card-foot">' +
      '<span class="hecaton-status-pill ' + hecatonStatusPillClass(rep.status) + '">' + esc(rep.status) + "</span>" +
      '<div style="display:flex;align-items:center;gap:6px;">' +
      '<button type="button" class="inline-action-btn" data-focus-map-report="' + esc(rep.id) + '">Peta</button>' +
      '<button type="button" class="inline-action-btn" data-open-report="' + esc(rep.id) + '">' + (can("verifyReportStatus") ? "Disposisi" : "Detail") + "</button>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function renderReportCard(rep) {
    var selected = state.selectedReportId === rep.id;
    var accent = statusPinColor(rep.status);
    var coords = typeof rep.lat === "number" && typeof rep.lng === "number" ? rep.lat.toFixed(4) + ", " + rep.lng.toFixed(4) : "-";
    return (
      '<article class="report-item' + (selected ? " is-selected" : "") + '" style="--report-accent:' + esc(accent) + ';" data-report-card="' + esc(rep.id) + '">' +
      '<div class="report-item-top">' +
      '<div class="report-badges">' +
      '<span class="code-stamp">' + esc(rep.code) + "</span>" +
      '<span class="status-dot-label ' + statusToneClass(rep.statusTone) + '">' + esc(rep.status) + "</span>" +
      '<span class="status-dot-label ' + statusToneClass(rep.urgencyTone) + '">Urgensi: ' + esc(rep.urgency) + "</span>" +
      "</div>" +
      '<span class="mono" style="font-size:0.72rem;color:var(--ink-faint);">' + esc(coords) + "</span>" +
      "</div>" +
      "<h3>" + esc(rep.title) + "</h3>" +
      "<p>" + esc(rep.description) + "</p>" +
      '<div class="report-foot">' +
      "<span>" + esc(formatLocation(rep.address, rep.district)) + " &middot; " + esc(rep.date) + "</span>" +
      '<div class="row-actions">' +
      '<button type="button" class="inline-action-btn" data-focus-map-report="' + esc(rep.id) + '">Lihat di Peta</button>' +
      (can("voteProposal")
        ? '<button type="button" class="inline-action-btn" data-vote-report="' + esc(rep.id) + '">Dukung &middot; ' + rep.supports + "</button>"
        : "") +
      '<button type="button" class="btn btn-outline" data-open-report="' + esc(rep.id) + '">' + (can("verifyReportStatus") ? "Disposisi" : "Detail") + "</button>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  var VIEW_RENDERERS = {
    "dashboard/overview": function () {
      var role = currentRole();
      var totalSupports = state.reports.reduce(function (sum, r) {
        return sum + r.supports;
      }, 0);
      var resolvedCount = state.reports.filter(function (r) {
        return r.status === "Selesai";
      }).length;
      var roleHero = {
        warga: {
          title: "Portal Layanan Digital & Ikhtisar Warga",
          sub: "Akses layanan publik Kota Semarang, pantau peta pelaporan sekitar, dan ikuti musyawarah warga.",
          action: "",
        },
        komunitas: {
          title: "Ruang Kerja Kolaborasi Komunitas",
          sub: "Kelola kampanye wilayah, buka shift relawan lapangan, serta pantau tren kecamatan binaan Anda.",
          action:
            (can("manageCampaigns") ? '<button type="button" class="btn btn-primary" data-go="action/campaigns">Kelola Kampanye</button>' : "") +
            (can("viewRegionalInsights") ? '<button type="button" class="btn btn-outline" data-go="insights/regional">Regional Insights</button>' : ""),
        },
        instansi: {
          title: "Ruang Kerja Disposisi & Layanan Instansi",
          sub: "Verifikasi antrean laporan warga, proses permohonan layanan dinas, dan perbarui progres proyek APBD.",
          action:
            '<button type="button" class="btn btn-primary" data-go="report/explore">Antrean Disposisi</button>' +
            (can("exportAudit") ? '<button type="button" class="btn btn-outline" data-go="transparency/monitoring">Ekspor Audit</button>' : ""),
        },
        admin: {
          title: "Pusat Kendali Tata Kelola Kota Semarang",
          sub: "Kelola matriks peran di modul Administration, awasi analitik lintas dinas, dan moderasi program kota.",
          action:
            (can("viewCityAnalytics") ? '<button type="button" class="btn btn-outline" data-go="insights/analytics">Analytics Kota</button>' : "") +
            (can("manageRbac") ? '<button type="button" class="btn btn-primary" data-go="admin/rbac">Manajemen Peran &amp; Akses</button>' : ""),
        },
      }[role.id] || {
        title: "Portal Layanan Digital & Ikhtisar CIVORA",
        sub: "Akses layanan publik Kota Semarang, pantau peta pelaporan warga, dan kelola kolaborasi dalam satu ruang kerja.",
        action: "",
      };
      return (
        heroBlock(
          roleHero.title,
          roleHero.sub,
          role.title + " · Kota Semarang",
          roleHero.action
        ) +
        bannerBlock() +
        '<section class="summary-strip" aria-label="Ringkasan Aktivitas Wilayah Pilot">' +
        '<div class="summary-cell"><div class="summary-label">Layanan Terhubung</div><div class="summary-val tabular">' + state.services.length + '</div><div class="summary-sub">Masyarakat &amp; Administrasi</div></div>' +
        '<div class="summary-cell"><div class="summary-label">Laporan Warga</div><div class="summary-val tabular">' + state.reports.length + '</div><div class="summary-sub">' + resolvedCount + ' tuntas &middot; 1 kritis</div></div>' +
        '<div class="summary-cell"><div class="summary-label">Dukungan Warga</div><div class="summary-val tabular">' + totalSupports + '</div><div class="summary-sub">4 kecamatan pilot</div></div>' +
        '<div class="summary-cell"><div class="summary-label">Komunitas Mitra</div><div class="summary-val tabular">' + state.communities.length + '</div><div class="summary-sub">Tembalang, Pedurungan, Tengah</div></div>' +
        "</section>" +
        renderServicesPortalSection()
      );
    },

    "dashboard/activity": function () {
      var list = state.myActivity.filter(function (item) {
        return state.activityFilter === "all" || item.type === state.activityFilter;
      });
      return (
        heroBlock(
          "My Activity",
          "Riwayat pelaporan, dukungan aspirasi, kegiatan relawan, dan keanggotaan komunitas Anda.",
          list.length + " Aktivitas",
          '<button type="button" class="btn btn-ghost" data-go="report/mine">Lihat Laporan Saya</button>'
        ) +
        '<div class="underline-tabs" role="tablist" aria-label="Filter riwayat aktivitas">' +
        [
          ["all", "Semua"],
          ["report", "Reports"],
          ["voice", "Voice"],
          ["volunteer", "Volunteer"],
          ["community", "Community"],
        ]
          .map(function (pair) {
            return (
              '<button type="button" class="utab-btn" role="tab" data-activity-filter="' +
              pair[0] +
              '" aria-selected="' +
              (state.activityFilter === pair[0] ? "true" : "false") +
              '">' +
              pair[1] +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<section class="card-panel">' +
        '<ol class="timeline-list">' +
        list
          .map(function (it) {
            return (
              '<li class="timeline-item">' +
              '<div class="tab-row">' +
              "<strong>" + esc(it.title) + "</strong>" +
              '<button type="button" class="btn btn-outline" data-go="' +
              esc(it.route) +
              '"' +
              (it.reportId ? ' data-report-ref="' + esc(it.reportId) + '"' : "") +
              ">Buka Modul</button>" +
              "</div>" +
              '<span class="field-hint">' + esc(it.meta) + " · " + esc(it.time) + "</span>" +
              "</li>"
            );
          })
          .join("") +
        "</ol></section>"
      );
    },

    "dashboard/notifications": function () {
      var unread = state.notifications.filter(function (n) {
        return n.unread;
      }).length;
      return (
        heroBlock(
          "Notifications",
          "Pembaruan progres disposisi instansi, jadwal aksi komunitas, dan tanggapan aspirasi.",
          unread + " Belum Dibaca",
          '<button type="button" class="btn btn-primary" data-action="mark-all-read">Tandai Semua Dibaca</button>'
        ) +
        '<section class="stack-lg">' +
        state.notifications
          .map(function (n) {
            return (
              '<article class="report-item' + (n.unread ? " is-selected" : "") + '">' +
              '<div class="report-badges">' +
              '<span class="' + badgeClass(n.unread ? "info" : "neutral") + '">' + (n.unread ? "Baru" : "Dibaca") + "</span>" +
              '<span class="field-hint">' + esc(n.time) + "</span>" +
              "</div>" +
              "<h3>" + esc(n.title) + "</h3>" +
              "<p>" + esc(n.detail) + "</p>" +
              '<div class="row-actions">' +
              (n.unread
                ? '<button type="button" class="btn btn-outline" data-read-notif="' + esc(n.id) + '">Tandai Dibaca</button>'
                : "") +
              '<button type="button" class="btn btn-primary" data-go="' +
              esc(n.target) +
              '"' +
              (n.reportId ? ' data-report-ref="' + esc(n.reportId) + '"' : "") +
              ">Tinjau Detail</button>" +
              "</div></article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "report/explore": function () {
      if (state.hecatonTab === "mine" && !can("createReport")) {
        state.hecatonTab = "all";
      }
      var list = filteredReports();
      var categories = [];
      state.reports.forEach(function (r) {
        if (categories.indexOf(r.category) === -1) categories.push(r.category);
      });
      var tabs = [
        { id: "all", label: "Semua", count: filteredReports("all").length },
        { id: "new", label: "Baru", count: filteredReports("new").length },
        { id: "progress", label: "Proses", count: filteredReports("progress").length },
        { id: "resolved", label: "Selesai", count: filteredReports("resolved").length },
      ];
      if (can("createReport")) {
        tabs.push({ id: "mine", label: "Milikku", count: filteredReports("mine").length });
      }
      var pctData = state.reports.length ? Math.round((list.length / state.reports.length) * 100) : 0;

      return (
        '<div class="hecaton-stage" aria-label="Peta Pengelolaan Laporan Warga Semarang">' +
        '<div id="report-explore-map" class="hecaton-map-canvas" aria-label="Peta titik laporan Semarang"></div>' +
        '<canvas id="hecaton-halo-canvas" class="hecaton-halo-canvas" aria-hidden="true"></canvas>' +
        '<aside class="hecaton-panel" aria-label="Daftar dan filter laporan warga">' +
        '<div class="hecaton-panel-head">' +
        '<div><h1>Daftar Laporan Semarang</h1></div>' +
        (can("createReport")
          ? '<button type="button" class="btn btn-primary" style="min-height:30px;padding:4px 10px;font-size:0.74rem;" data-go="report/create">+ Buat</button>'
          : '<span class="badge badge-info">Mode ' + esc(currentRole().title) + "</span>") +
        "</div>" +
        '<div class="hecaton-tabs" style="grid-template-columns:repeat(' + tabs.length + ', minmax(0, 1fr));" role="tablist" aria-label="Filter tab status laporan">' +
        tabs
          .map(function (tb) {
            return (
              '<button type="button" class="hecaton-tab" role="tab" data-hecaton-tab="' + tb.id + '" aria-selected="' + (state.hecatonTab === tb.id ? "true" : "false") + '">' +
              "<span>" + esc(tb.label) + "</span>" +
              '<strong class="tabular">(' + tb.count + ")</strong>" +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<div class="hecaton-search-row">' +
        '<input id="report-explore-search" type="search" value="' + esc(state.searchQuery) + '" placeholder="Cari jalan atau kode..." aria-label="Cari laporan" />' +
        '<button type="button" class="hecaton-filter-toggle" data-action="toggle-hecaton-filters" aria-expanded="' + (state.hecatonFiltersOpen ? "true" : "false") + '">Filter</button>' +
        "</div>" +
        (state.hecatonFiltersOpen
          ? '<div class="hecaton-filter-drawer">' +
            '<select id="report-category-select" aria-label="Filter kategori">' +
            '<option value="all">Semua Kategori</option>' +
            categories
              .map(function (c) {
                return '<option value="' + esc(c) + '"' + (state.reportCategoryFilter === c ? " selected" : "") + ">" + esc(c) + "</option>";
              })
              .join("") +
            "</select>" +
            '<select id="report-district-select" aria-label="Filter kecamatan">' +
            '<option value="all">Semua Kecamatan</option>' +
            ["Semarang Tengah", "Tembalang", "Pedurungan", "Banyumanik"]
              .map(function (d) {
                return '<option value="' + esc(d) + '"' + (state.reportDistrictFilter === d ? " selected" : "") + ">" + esc(d) + "</option>";
              })
              .join("") +
            "</select>" +
            "</div>"
          : "") +
        '<div class="hecaton-list">' +
        (list.length === 0
          ? '<div class="empty-box" style="padding:20px 12px;"><h2>Nihil Laporan</h2><p>Reset filter atau rentang hari.</p><button type="button" class="btn btn-primary" data-action="reset-report-filters">Reset</button></div>'
          : list.map(renderHecatonCard).join("")) +
        "</div>" +
        "</aside>" +
        '<div class="hecaton-map-tools">' +
        '<div class="map-mode-toggle" style="position:static;" role="group" aria-label="Mode tampilan peta">' +
        '<button type="button" class="mode-btn" data-report-map-layer="map" aria-pressed="' + (state.reportMapLayer === "map" ? "true" : "false") + '">Map</button>' +
        '<button type="button" class="mode-btn" data-report-map-layer="satellite" aria-pressed="' + (state.reportMapLayer === "satellite" ? "true" : "false") + '">Satellite</button>' +
        "</div>" +
        '<div class="hecaton-tool-stack" aria-label="Kontrol peta">' +
        '<button type="button" class="hecaton-tool-btn" data-hecaton-tool="zoom-in" title="Perbesar peta" aria-label="Perbesar peta">+</button>' +
        '<button type="button" class="hecaton-tool-btn" data-hecaton-tool="zoom-out" title="Perkecil peta" aria-label="Perkecil peta">-</button>' +
        '<button type="button" class="hecaton-tool-btn" data-hecaton-tool="halo" aria-pressed="' + (state.hecatonShowHalo ? "true" : "false") + '" title="Toggle halo kepadatan" aria-label="Toggle halo">' + iconSvg("layers") + "</button>" +
        '<button type="button" class="hecaton-tool-btn" data-hecaton-tool="recenter" title="Pusatkan Semarang" aria-label="Pusatkan Semarang">' + iconSvg("crosshair") + "</button>" +
        "</div>" +
        "</div>" +
        '<div class="hecaton-timeline-card" aria-label="Filter rentang waktu laporan">' +
        '<div class="hecaton-tl-head">' +
        '<div class="hecaton-tl-title">' +
        "<strong>04/11/26 - 03/12/26</strong>" +
        '<span class="tabular">' + list.length + " laporan tampil</span>" +
        "</div>" +
        '<div class="hecaton-period-pills" role="group" aria-label="Preset rentang waktu">' +
        [
          [1, "Hari ini"],
          [7, "7 hari"],
          [30, "30 hari"],
          [90, "Semua"],
        ]
          .map(function (pr) {
            return '<button type="button" class="hecaton-period-btn" data-hecaton-period="' + pr[0] + '" aria-pressed="' + (state.hecatonPeriodDays === pr[0] ? "true" : "false") + '">' + pr[1] + "</button>";
          })
          .join("") +
        "</div>" +
        "</div>" +
        '<input id="hecaton-period-range" class="hecaton-tl-slider" type="range" min="1" max="90" value="' + state.hecatonPeriodDays + '" aria-label="Slider rentang hari laporan" />' +
        '<div class="hecaton-tl-foot">' +
        "<span>Rentang " + state.hecatonPeriodDays + " hari terakhir</span>" +
        '<span class="code-stamp tabular">' + pctData + "% data tampil</span>" +
        "</div>" +
        "</div>" +
        "</div>"
      );
    },

    "report/create": function () {
      return (
        heroBlock(
          "Create Report",
          "Tandai titik lokasi masalah langsung pada peta Semarang, unggah foto bukti, lalu kirim laporan.",
          "Deteksi Duplikat Radius 400m",
          '<button type="button" class="btn btn-ghost" data-go="explore/map">Lihat Peta Heatmap</button>'
        ) +
        bannerBlock() +
        '<div class="report-map-split">' +
        '<div class="stack-lg">' +
        '<section class="card-panel">' +
        '<div class="tab-row"><h2 style="margin:0;font-size:1.02rem;">Lokasi Titik Laporan</h2><span class="badge badge-success">0 Duplikat Radius 400m</span></div>' +
        '<p class="field-hint" style="margin:0;">Klik pada peta atau seret pin merah untuk menentukan titik koordinat isu lapangan di Kota Semarang.</p>' +
        '<div class="coord-bar">' +
        '<span>Koordinat GPS: <strong id="picker-coords-text" class="mono">' + state.pickerLat + ", " + state.pickerLng + "</strong></span>" +
        '<span class="field-hint">Geser pin atau pilih lokasi cepat</span>' +
        "</div>" +
        '<div class="preset-chips">' +
        '<button type="button" class="preset-chip" data-preset-loc="-6.9889,110.4158,Semarang Tengah,Jl. Pandanaran KM 2 Semarang">Jl. Pandanaran</button>' +
        '<button type="button" class="preset-chip" data-preset-loc="-7.0568,110.4402,Tembalang,Taman RW 04 Tembalang">Tembalang</button>' +
        '<button type="button" class="preset-chip" data-preset-loc="-7.0498,110.4152,Banyumanik,Jl. Setiabudi Banyumanik">Jl. Setiabudi</button>' +
        '<button type="button" class="preset-chip" data-preset-loc="-6.9935,110.4596,Pedurungan,Balai RW 09 Pedurungan">Pedurungan</button>' +
        "</div>" +
        "</section>" +
        '<section class="picker-map-card">' +
        '<div class="picker-map-wrap">' +
        '<div class="map-mode-toggle" role="group" aria-label="Pilih mode tampilan peta">' +
        '<button type="button" class="mode-btn" data-picker-layer="map" aria-pressed="' + (state.pickerLayer === "map" ? "true" : "false") + '">Map</button>' +
        '<button type="button" class="mode-btn" data-picker-layer="satellite" aria-pressed="' + (state.pickerLayer === "satellite" ? "true" : "false") + '">Satellite</button>' +
        "</div>" +
        '<div id="report-picker-map" class="picker-leaflet-canvas" aria-label="Peta interaktif pilih lokasi laporan"></div>' +
        "</div>" +
        "</section>" +
        "</div>" +
        '<section class="card-panel">' +
        '<form id="create-report-form" class="stack-lg" novalidate>' +
        '<div class="field">' +
        '<label for="rep-title">Judul Permasalahan</label>' +
        '<span id="rep-title-hint" class="field-hint">Tulis kondisi dan ruas jalan secara jelas, minimal 8 karakter.</span>' +
        '<input id="rep-title" name="title" type="text" required minlength="8" aria-describedby="rep-title-hint" data-error="rep-title-err" placeholder="Contoh: Lampu PJU padam di depan Halte Simpang Lima">' +
        '<div id="rep-title-err" class="error-msg">Error: Masukkan judul masalah minimal 8 karakter.</div>' +
        "</div>" +
        '<div class="two-col">' +
        '<div class="field">' +
        '<label for="rep-district">Kecamatan</label>' +
        '<select id="rep-district" name="district" required data-error="rep-district-err">' +
        '<option value="">Pilih Kecamatan...</option>' +
        '<option value="Semarang Tengah">Semarang Tengah</option>' +
        '<option value="Tembalang">Tembalang</option>' +
        '<option value="Pedurungan">Pedurungan</option>' +
        '<option value="Banyumanik">Banyumanik</option>' +
        "</select>" +
        '<div id="rep-district-err" class="error-msg">Error: Pilih kecamatan lokasi permasalahan.</div>' +
        "</div>" +
        '<div class="field">' +
        '<label for="rep-category">Kategori Masalah</label>' +
        '<select id="rep-category" name="category" required data-error="rep-category-err">' +
        '<option value="">Pilih Kategori...</option>' +
        '<option value="Infrastruktur &amp; PJU">Infrastruktur &amp; PJU</option>' +
        '<option value="Rambu &amp; Keselamatan">Rambu &amp; Keselamatan</option>' +
        '<option value="Drainase &amp; Saluran">Drainase &amp; Saluran</option>' +
        '<option value="Lingkungan &amp; Kebersihan">Lingkungan &amp; Kebersihan</option>' +
        "</select>" +
        '<div id="rep-category-err" class="error-msg">Error: Pilih kategori permasalahan.</div>' +
        "</div>" +
        "</div>" +
        '<div class="field">' +
        '<label for="rep-address">Alamat / Patokan Lokasi</label>' +
        '<input id="rep-address" name="address" type="text" required minlength="6" autocomplete="street-address" data-error="rep-address-err" placeholder="Jl. Pandanaran KM 2 dekat perempatan">' +
        '<div id="rep-address-err" class="error-msg">Error: Masukkan patokan jalan minimal 6 karakter.</div>' +
        "</div>" +
        '<div class="field">' +
        '<label for="rep-urgency">Tingkat Urgensi</label>' +
        '<select id="rep-urgency" name="urgency">' +
        '<option value="Tinggi">Tinggi (Berdampak ke keselamatan umum)</option>' +
        '<option value="Kritis">Kritis (Segera ditangani darurat)</option>' +
        '<option value="Sedang">Sedang (Perlu penjadwalan rutin)</option>' +
        "</select>" +
        "</div>" +
        '<div class="upload-dropzone">' +
        '<div><strong style="font-size:0.82rem;">Unggah Foto Bukti Lapangan</strong><div id="upload-file-status" class="field-hint">' + (state.uploadedFileName ? esc(state.uploadedFileName) : "Belum ada file dipilih (JPG/PNG)") + "</div></div>" +
        '<label class="upload-label-btn"><span>Upload Files</span><input id="rep-file-input" type="file" accept="image/*" class="visually-hidden"></label>' +
        "</div>" +
        '<div class="field">' +
        '<label for="rep-desc">Deskripsi Kondisi Lapangan</label>' +
        '<textarea id="rep-desc" name="description" rows="3" required minlength="15" data-error="rep-desc-err" placeholder="Jelaskan kronologi singkat, perkiraan panjang/luas terdampak, dan risiko warga sekitar..."></textarea>' +
        '<div id="rep-desc-err" class="error-msg">Error: Lengkapi deskripsi lapangan minimal 15 karakter.</div>' +
        "</div>" +
        '<div class="row-actions">' +
        '<button type="submit" class="btn btn-primary">Kirim Laporan Pilot</button>' +
        '<button type="reset" class="btn btn-outline">Reset</button>' +
        "</div>" +
        "</form>" +
        "</section>" +
        "</div>"
      );
    },

    "report/mine": function () {
      var mine = state.reports.filter(function (r) {
        return r.mine;
      });
      return (
        heroBlock(
          "My Reports",
          "Pantau seluruh titik laporan yang pernah Anda kirimkan pada peta Kota Semarang dan progres penanganannya.",
          "Laporan Saya · " + mine.length + " Titik",
          '<button type="button" class="btn btn-primary" data-go="report/create">Buat Laporan Baru</button>'
        ) +
        renderReportMapBox(
          "report-mine-map",
          state.reportMapLayer,
          mine.length + " laporan saya",
          "Setiap pin menampilkan titik koordinat laporan yang Anda kirimkan."
        ) +
        (mine.length === 0
          ? '<div class="empty-box"><h2>Belum ada laporan Anda</h2><p>Kirim laporan baru untuk memantau progresnya di sini.</p><button type="button" class="btn btn-primary" data-go="report/create">Create Report</button></div>'
          : '<section class="report-cards-grid">' + mine.map(renderReportCard).join("") + "</section>")
      );
    },

    "report/details": function () {
      var rep = findReport(state.selectedReportId);
      return (
        heroBlock(
          rep.title,
          formatLocation(rep.address, rep.district) + " · Koordinat " + rep.lat + ", " + rep.lng,
          rep.code + " · " + rep.status,
          can("voteProposal")
            ? '<button type="button" class="btn ' +
                (rep.voted ? "btn-outline" : "btn-primary") +
                '" data-vote-report="' +
                esc(rep.id) +
                '">' +
                (rep.voted ? "Didukung (" + rep.supports + ")" : "Dukung Laporan (" + rep.supports + ")") +
                "</button>"
            : '<button type="button" class="btn btn-outline" data-go="report/explore">Semua Laporan</button>'
        ) +
        bannerBlock() +
        '<div class="section-toolbar">' +
        '<div class="report-badges">' +
        '<span class="code-stamp">' + esc(rep.code) + "</span>" +
        '<span class="status-dot-label ' + statusToneClass(rep.statusTone) + '">' + esc(rep.status) + "</span>" +
        '<span class="status-dot-label ' + statusToneClass(rep.urgencyTone) + '">Urgensi: ' + esc(rep.urgency) + "</span>" +
        '<span style="font-size:0.78rem;color:var(--ink-muted);">' + esc(rep.actionability) + "</span>" +
        "</div>" +
        '<select id="report-detail-switcher" class="filter-select" aria-label="Pilih laporan untuk dilihat detailnya">' +
        state.reports
          .map(function (item) {
            return (
              '<option value="' + esc(item.id) + '"' + (item.id === rep.id ? " selected" : "") + ">" + esc(item.code + " - " + item.title) + "</option>"
            );
          })
          .join("") +
        "</select>" +
        "</div>" +
        '<div class="map-split">' +
        '<section class="card-panel">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<h2 style="margin:0;font-size:1.05rem;">Lokasi Tepat &amp; Kronologi Penanganan</h2>' +
        '<button type="button" class="inline-action-btn" data-detail-recenter="1">Pusatkan Pin</button>' +
        "</div>" +
        '<p style="margin:0;color:var(--ink-muted);font-size:0.88rem;">' + esc(rep.description) + "</p>" +
        '<div class="info-kv">' +
        '<div><strong>Lokasi</strong><div>' + esc(rep.address) + "</div></div>" +
        '<div><strong>Kecamatan</strong><div>' + esc(rep.district) + "</div></div>" +
        '<div><strong>Kategori</strong><div>' + esc(rep.category) + "</div></div>" +
        '<div><strong>Koordinat GPS</strong><div class="mono">' + esc(rep.lat) + ", " + esc(rep.lng) + "</div></div>" +
        "</div>" +
        '<h3 style="margin:2px 0 0;font-size:0.9rem;">Dokumentasi Bukti Lapangan</h3>' +
        '<div class="report-photo-grid">' +
        reportPhotosFor(rep)
          .map(function (ph) {
            return '<figure class="report-photo-card"><img src="' + esc(ph.src) + '" alt="' + esc(ph.cap) + '" loading="lazy" /><figcaption>' + esc(ph.cap) + "</figcaption></figure>";
          })
          .join("") +
        "</div>" +
        '<div class="picker-map-wrap detail-map-wrap">' +
        '<div class="map-mode-toggle" role="group" aria-label="Pilih mode peta lokasi laporan">' +
        '<button type="button" class="mode-btn" data-detail-layer="map" aria-pressed="' + (state.detailLayer === "map" ? "true" : "false") + '">Map</button>' +
        '<button type="button" class="mode-btn" data-detail-layer="satellite" aria-pressed="' + (state.detailLayer === "satellite" ? "true" : "false") + '">Satellite</button>' +
        "</div>" +
        '<div id="report-detail-map" class="picker-leaflet-canvas" aria-label="Peta titik lokasi laporan"></div>' +
        "</div>" +
        '<h3 style="margin:4px 0 0;font-size:0.94rem;">Jejak Status Terverifikasi</h3>' +
        '<ol class="timeline-list">' +
        (rep.timeline || [])
          .map(function (t) {
            return (
              '<li class="timeline-item"><strong>' +
              esc(t.actor) +
              '</strong><span style="font-size:0.84rem;color:var(--ink-muted);">' +
              esc(t.note) +
              '</span><span class="field-hint">' +
              esc(t.time) +
              "</span></li>"
            );
          })
          .join("") +
        "</ol>" +
        "</section>" +
        '<aside class="card-panel">' +
        (can("verifyReportStatus")
          ? '<div class="dispo-panel">' +
            "<h3>Panel Disposisi Resmi · " + esc(currentRole().title) + "</h3>" +
            '<form id="dispo-status-form" class="stack-lg" style="gap:10px;" data-dispo-report="' + esc(rep.id) + '">' +
            '<div class="field"><label for="dispo-status-select">Ubah Status Resmi Tiket</label><select id="dispo-status-select" name="status">' +
            ["Terverifikasi", "Diproses", "Diteruskan", "Selesai"]
              .map(function (st) {
                return '<option value="' + st + '"' + (rep.status === st ? " selected" : "") + ">" + st + "</option>";
              })
              .join("") +
            "</select></div>" +
            '<div class="field"><label for="dispo-note-input">Catatan Resmi Tindak Lanjut</label><input id="dispo-note-input" name="note" type="text" required minlength="5" placeholder="Contoh: Tim teknisi meluncur ke lokasi malam ini..."></div>' +
            '<button type="submit" class="btn btn-primary">Simpan Disposisi Resmi</button>' +
            "</form></div>"
          : "") +
        '<h2 style="margin:0;font-size:1.05rem;">Diskusi Lapangan (' + (rep.comments || []).length + ")</h2>" +
        '<div class="stack-lg">' +
        ((rep.comments || []).length === 0
          ? '<span class="field-hint">Belum ada komentar. Tambahkan pembaruan kondisi sekitar lokasi.</span>'
          : (rep.comments || [])
              .map(function (cm) {
                return (
                  '<div class="comment-bubble' + (cm.official ? " is-official" : "") + '">' +
                  '<div class="report-badges"><strong>' +
                  esc(cm.author) +
                  "</strong>" +
                  (cm.official ? '<span class="badge badge-info">Mitra Resmi</span>' : "") +
                  "</div>" +
                  '<span style="font-size:0.84rem;">' + esc(cm.text) + "</span>" +
                  "</div>"
                );
              })
              .join("")) +
        "</div>" +
        '<form id="report-comment-form" class="field" data-report-comment-form="' + esc(rep.id) + '" novalidate>' +
        '<label for="rep-comment-input">Tambahkan Pembaruan Kondisi</label>' +
        '<input id="rep-comment-input" name="body" type="text" required minlength="4" data-error="rep-comment-err" placeholder="Tulis konfirmasi lapangan atau info tambahan...">' +
        '<div id="rep-comment-err" class="error-msg">Error: Komentar minimal 4 karakter.</div>' +
        '<div style="margin-top:8px;"><button type="submit" class="btn btn-primary">Kirim Komentar</button></div>' +
        "</form>" +
        "</aside>" +
        "</div>"
      );
    },

    "voice/explore": function () {
      var cats = [];
      state.proposals.forEach(function (pr) {
        if (cats.indexOf(pr.category) === -1) cats.push(pr.category);
      });
      var list = state.proposals.filter(function (pr) {
        if (state.voiceCategory !== "all" && pr.category !== state.voiceCategory) return false;
        if (state.voiceTag && (!pr.tags || pr.tags.indexOf(state.voiceTag) === -1)) return false;
        return true;
      });
      if (state.voiceSort === "supports") {
        list = list.slice().sort(function (a, b) {
          return b.supports - a.supports;
        });
      } else if (state.voiceSort === "active") {
        list = list.slice().sort(function (a, b) {
          return b.supports + b.comments.length * 4 - (a.supports + a.comments.length * 4);
        });
      }
      var picked = state.proposals.slice().sort(function (a, b) {
        return b.supports - a.supports;
      }).slice(0, 2);

      return (
        heroBlock(
          "Aspirasi & Proposal Warga",
          "Diskusi terbuka dan penggalangan dukungan gagasan pembangunan Kota Semarang ala musyawarah partisipatif.",
          list.length + " Proposal Terbuka",
          ""
        ) +
        bannerBlock() +
        '<div class="consul-layout">' +
        '<div class="consul-main">' +
        '<div class="consul-sort-row">' +
        '<div class="underline-tabs" role="tablist" aria-label="Urutkan proposal warga">' +
        [
          ["active", "Paling Aktif"],
          ["supports", "Dukungan Tertinggi"],
          ["newest", "Terbaru"],
        ]
          .map(function (s) {
            return '<button type="button" class="utab-btn" role="tab" data-voice-sort="' + s[0] + '" aria-selected="' + (state.voiceSort === s[0] ? "true" : "false") + '">' + s[1] + "</button>";
          })
          .join("") +
        "</div>" +
        (state.voiceCategory !== "all" || state.voiceTag
          ? '<button type="button" class="inline-action-btn" data-voice-cat="all">Reset Filter (' + esc(state.voiceCategory !== "all" ? state.voiceCategory : "#" + state.voiceTag) + ")</button>"
          : "") +
        "</div>" +
        (list.length === 0
          ? '<div class="empty-box"><h2>Tidak ada proposal yang cocok</h2><p>Reset kategori atau tag untuk melihat semua proposal.</p><button type="button" class="btn btn-primary" data-voice-cat="all">Semua Kategori</button></div>'
          : '<div class="consul-cards-stack">' +
            list
              .map(function (p) {
                var target = p.targetSupports || 40;
                var pct = Math.min(100, Math.round((p.supports / target) * 100));
                return (
                  '<article class="consul-card">' +
                  '<div class="consul-thumb">' +
                  '<img src="' + esc(p.photo || "assets/img/prop-green.jpg") + '" alt="' + esc(p.title) + '" loading="lazy" />' +
                  '<span class="consul-sdg" style="background:' + esc(p.sdgColor || "#163a70") + ';">' + esc(p.sdgCode || "SDG 11") + "</span>" +
                  "</div>" +
                  '<div class="consul-body">' +
                  "<h3>" + esc(p.title) + "</h3>" +
                  '<div class="consul-meta tabular">' + p.comments.length + " komentar &middot; " + esc(p.date) + " &middot; " + esc(p.author) + "</div>" +
                  "<p>" + esc(p.solution) + "</p>" +
                  '<div class="consul-tags">' +
                  (p.tags || [])
                    .map(function (tg) {
                      return '<button type="button" class="consul-tag-btn" data-voice-tag="' + esc(tg) + '" aria-pressed="' + (state.voiceTag === tg ? "true" : "false") + '">' + esc(tg) + "</button>";
                    })
                    .join("") +
                  "</div>" +
                  "</div>" +
                  '<div class="consul-support-col">' +
                  '<div class="consul-bar-track" aria-hidden="true"><div class="consul-bar-fill" style="width:' + pct + '%;"></div></div>' +
                  '<div class="consul-bar-pct tabular">' + pct + "% / 100%</div>" +
                  '<div class="consul-support-num tabular">' + p.supports + " dukungan</div>" +
                  '<div class="consul-support-need tabular">' + target + " target kuorum</div>" +
                  (can("voteProposal")
                    ? '<button type="button" class="btn ' + (p.voted ? "btn-outline" : "btn-primary") + '" style="width:100%;" data-vote-proposal="' + esc(p.id) + '">' + (p.voted ? "Didukung" : "Dukung") + "</button>"
                    : can("verifyReportStatus")
                      ? '<span class="badge badge-info">' + esc(p.status) + '</span><button type="button" class="btn btn-outline" style="width:100%;font-size:0.76rem;" data-cycle-proposal-status="' + esc(p.id) + '">Ubah Status Tinjauan</button>'
                      : '<span class="badge badge-neutral">' + esc(p.status) + "</span>") +
                  '<button type="button" class="inline-action-btn" data-open-discussion="' + esc(p.id) + '">Diskusi (' + p.comments.length + ")</button>" +
                  "</div>" +
                  "</article>"
                );
              })
              .join("") +
            "</div>") +
        "</div>" +
        '<aside class="consul-aside" aria-label="Aksi dan filter kategori proposal">' +
        (can("createReport")
          ? '<button type="button" class="btn btn-primary" style="width:100%;min-height:42px;" data-go="voice/create">Buat Proposal</button>'
          : '<div class="card-panel" style="padding:14px;gap:6px;"><span class="badge badge-info" style="align-self:flex-start;">' + esc(currentRole().title) + '</span><span class="field-hint">Anda berada pada mode peninjauan &amp; tanggapan resmi aspirasi warga.</span></div>') +
        '<div class="consul-aside-box">' +
        "<h2>Proposal Terpilih</h2>" +
        picked
          .map(function (pk) {
            return '<button type="button" class="inline-action-btn" style="justify-content:flex-start;text-align:left;padding:4px 0;" data-open-discussion="' + esc(pk.id) + '">' + esc(pk.title) + "</button>";
          })
          .join("") +
        "</div>" +
        '<div class="consul-aside-box">' +
        "<h2>Kategori</h2>" +
        '<div class="consul-cat-cloud">' +
        '<button type="button" class="consul-cat-chip" data-voice-cat="all" aria-pressed="' + (state.voiceCategory === "all" ? "true" : "false") + '"><span>Semua Kategori</span><span class="consul-cat-count tabular">' + state.proposals.length + "</span></button>" +
        cats
          .map(function (c) {
            var cCount = state.proposals.filter(function (pr) {
              return pr.category === c;
            }).length;
            return '<button type="button" class="consul-cat-chip" data-voice-cat="' + esc(c) + '" aria-pressed="' + (state.voiceCategory === c ? "true" : "false") + '"><span>' + esc(c) + '</span><span class="consul-cat-count tabular">' + cCount + "</span></button>";
          })
          .join("") +
        "</div>" +
        "</div>" +
        "</aside>" +
        "</div>"
      );
    },

    "voice/create": function () {
      return (
        heroBlock(
          "Create Proposal",
          "Tandai titik lokasi sasaran usulan pada peta Semarang, lalu ajukan gagasan pembangunan lingkungan.",
          "Musyawarah Partisipatif · Geotag Aktif",
          '<button type="button" class="btn btn-ghost" data-go="voice/explore">Explore Aspirations</button>'
        ) +
        bannerBlock() +
        '<div class="report-map-split">' +
        '<section class="card-panel">' +
        '<div class="tab-row"><h2 style="margin:0;font-size:1rem;">Lokasi Sasaran Usulan</h2><span class="badge badge-info">Pin Koordinat Semarang</span></div>' +
        '<p class="field-hint" style="margin:0;">Klik pada peta atau seret pin merah untuk menentukan titik lokasi gagasan warga.</p>' +
        '<div class="coord-bar">' +
        '<span>Koordinat GPS: <strong id="proposal-coords-text" class="mono">' + state.proposalLat + ", " + state.proposalLng + "</strong></span>" +
        '<span class="field-hint">Pilih titik cepat</span>' +
        "</div>" +
        '<div class="preset-chips">' +
        '<button type="button" class="preset-chip" data-prop-preset="-7.0545,110.4382,Jl. Banjarsari Selatan Kec. Tembalang">Tembalang</button>' +
        '<button type="button" class="preset-chip" data-prop-preset="-6.9904,110.4231,Koridor Simpang Lima Semarang Tengah">Simpang Lima</button>' +
        '<button type="button" class="preset-chip" data-prop-preset="-6.9889,110.4158,Jl. Pandanaran KM 2 Semarang Tengah">Jl. Pandanaran</button>' +
        '<button type="button" class="preset-chip" data-prop-preset="-6.9935,110.4596,Balai RW 09 Tlogosari Kulon Pedurungan">Pedurungan</button>' +
        "</div>" +
        '<div class="picker-map-wrap">' +
        '<div class="map-mode-toggle" role="group" aria-label="Pilih mode peta proposal">' +
        '<button type="button" class="mode-btn" data-proposal-layer="map" aria-pressed="' + (state.proposalLayer === "map" ? "true" : "false") + '">Map</button>' +
        '<button type="button" class="mode-btn" data-proposal-layer="satellite" aria-pressed="' + (state.proposalLayer === "satellite" ? "true" : "false") + '">Satellite</button>' +
        "</div>" +
        '<div id="proposal-picker-map" class="picker-leaflet-canvas" aria-label="Peta pilih lokasi usulan Semarang"></div>' +
        "</div>" +
        "</section>" +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1rem;">Detail Gagasan Warga</h2>' +
        '<form id="create-proposal-form" class="stack-lg" novalidate>' +
        '<div class="field">' +
        '<label for="prop-title">Judul Gagasan / Usulan</label>' +
        '<input id="prop-title" name="title" type="text" required minlength="8" data-error="prop-title-err" placeholder="Contoh: Penambahan 8 sumur resapan di Jl. Prof. Soedarto">' +
        '<div id="prop-title-err" class="error-msg">Error: Judul gagasan minimal 8 karakter.</div>' +
        "</div>" +
        '<div class="two-col">' +
        '<div class="field">' +
        '<label for="prop-cat">Bidang Usulan</label>' +
        '<select id="prop-cat" name="category" required data-error="prop-cat-err">' +
        '<option value="">Pilih Bidang...</option>' +
        '<option value="Ruang Terbuka Hijau">Ruang Terbuka Hijau</option>' +
        '<option value="Keselamatan Jalan">Keselamatan Jalan</option>' +
        '<option value="Pengelolaan Sampah">Pengelolaan Sampah</option>' +
        '<option value="Mobilitas &amp; Difabel">Mobilitas &amp; Difabel</option>' +
        '<option value="Literasi &amp; Digital">Literasi &amp; Digital</option>' +
        "</select>" +
        '<div id="prop-cat-err" class="error-msg">Error: Pilih bidang usulan.</div>' +
        "</div>" +
        '<div class="field">' +
        '<label for="prop-loc">Lokasi Kecamatan / Ruas</label>' +
        '<input id="prop-loc" name="location" type="text" required minlength="5" data-error="prop-loc-err" value="Jl. Banjarsari Selatan, Kec. Tembalang" placeholder="Kec. Tembalang, Semarang">' +
        '<div id="prop-loc-err" class="error-msg">Error: Tulis lokasi sasaran usulan.</div>' +
        "</div>" +
        "</div>" +
        '<div class="field">' +
        '<label for="prop-sol">Usulan Solusi &amp; Dampak Warga</label>' +
        '<textarea id="prop-sol" name="solution" rows="4" required minlength="15" data-error="prop-sol-err" placeholder="Uraikan solusi teknis ringkas serta manfaat bagi masyarakat sekitar..."></textarea>' +
        '<div id="prop-sol-err" class="error-msg">Error: Jelaskan solusi usulan minimal 15 karakter.</div>' +
        "</div>" +
        '<div><button type="submit" class="btn btn-primary">Publikasikan Usulan</button></div>' +
        "</form></section>" +
        "</div>"
      );
    },

    "voice/voting": function () {
      var sorted = state.proposals.slice().sort(function (a, b) {
        return b.supports - a.supports;
      });
      var totalVotes = state.proposals.reduce(function (sum, p) {
        return sum + p.supports;
      }, 0) || 1;
      return (
        heroBlock(
          "Voting & Kuorum Aspirasi",
          "Peringkat dukungan warga secara real-time menuju target kuorum pembahasan musyawarah Kota Semarang.",
          totalVotes + " Total Dukungan",
          can("createReport") ? '<button type="button" class="btn btn-primary" data-go="voice/create">Buat Proposal</button>' : ""
        ) +
        '<div class="consul-cards-stack">' +
        sorted
          .map(function (p, idx) {
            var target = p.targetSupports || 40;
            var pct = Math.min(100, Math.round((p.supports / target) * 100));
            return (
              '<article class="consul-card">' +
              '<div class="consul-thumb">' +
              '<img src="' + esc(p.photo || "assets/img/prop-mobility.jpg") + '" alt="' + esc(p.title) + '" loading="lazy" />' +
              '<span class="consul-rank-pill tabular">#' + (idx + 1) + "</span>" +
              '<span class="consul-sdg" style="background:' + esc(p.sdgColor || "#163a70") + ';">' + esc(p.sdgCode || "SDG 11") + "</span>" +
              "</div>" +
              '<div class="consul-body">' +
              "<h3>" + esc(p.title) + "</h3>" +
              '<div class="consul-meta tabular">' + esc(p.category) + " &middot; " + esc(p.location) + "</div>" +
              "<p>" + esc(p.solution) + "</p>" +
              "</div>" +
              '<div class="consul-support-col">' +
              '<div class="consul-bar-track" aria-hidden="true"><div class="consul-bar-fill" style="width:' + pct + '%;"></div></div>' +
              '<div class="consul-bar-pct tabular">' + pct + "% kuorum</div>" +
              '<div class="consul-support-num tabular">' + p.supports + " / " + target + " dukungan</div>" +
              '<button type="button" class="btn ' + (p.voted ? "btn-outline" : "btn-primary") + '" style="width:100%;" data-vote-proposal="' + esc(p.id) + '">' + (p.voted ? "Suara Tercatat" : "Beri Dukungan") + "</button>" +
              "</div>" +
              "</article>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    "voice/discussions": function () {
      var prop = findProposal(state.activeProposalId);
      return (
        heroBlock(
          "Discussions · CIVORA Voice",
          "Forum dialog langsung antara warga pengusul, komunitas, dan mitra dinas Kota Semarang.",
          prop.comments.length + " Tanggapan pada Topik Aktif",
          '<button type="button" class="btn btn-ghost" data-go="voice/explore">Semua Usulan</button>'
        ) +
        '<div class="discussion-layout">' +
        '<section class="stack-lg" aria-label="Pilih topik diskusi">' +
        state.proposals
          .map(function (p) {
            return (
              '<button type="button" class="thread-btn" data-select-proposal="' +
              esc(p.id) +
              '" aria-pressed="' +
              (p.id === prop.id ? "true" : "false") +
              '">' +
              '<span class="badge badge-info" style="align-self:flex-start;">' + esc(p.category) + "</span>" +
              "<strong>" + esc(p.title) + "</strong>" +
              '<span class="field-hint">' + esc(p.location) + " · " + p.comments.length + " komentar</span>" +
              "</button>"
            );
          })
          .join("") +
        "</section>" +
        '<section class="card-panel">' +
        '<div class="report-badges"><span class="badge badge-success">' + esc(prop.status) + '</span><span class="field-hint">Oleh ' + esc(prop.author) + "</span></div>" +
        '<h2 style="margin:0;font-size:1.1rem;">' + esc(prop.title) + "</h2>" +
        '<p style="margin:0;font-size:0.86rem;color:var(--ink-muted);">' + esc(prop.solution) + "</p>" +
        '<div class="stack-lg">' +
        (prop.comments.length === 0
          ? '<span class="field-hint">Belum ada diskusi. Jadilah warga pertama yang memberi masukan.</span>'
          : prop.comments
              .map(function (cm) {
                return (
                  '<div class="comment-bubble' + (cm.official ? " is-official" : "") + '">' +
                  '<div class="report-badges"><strong>' + esc(cm.author) + "</strong>" + (cm.official ? '<span class="badge badge-info">Instansi Mitra</span>' : "") + "</div>" +
                  '<span style="font-size:0.84rem;">' + esc(cm.text) + "</span>" +
                  "</div>"
                );
              })
              .join("")) +
        "</div>" +
        '<form id="voice-comment-form" class="field" data-voice-comment-form="' + esc(prop.id) + '" novalidate>' +
        '<label for="voice-reply-input">Tulis Tanggapan Diskusi</label>' +
        '<input id="voice-reply-input" name="body" type="text" required minlength="4" data-error="voice-reply-err" placeholder="Berikan saran teknis atau kesiapan dukungan wilayah...">' +
        '<div id="voice-reply-err" class="error-msg">Error: Tanggapan minimal 4 karakter.</div>' +
        '<div style="margin-top:8px;"><button type="submit" class="btn btn-primary">Kirim Tanggapan</button></div>' +
        "</form>" +
        "</section>" +
        "</div>"
      );
    },

    "community/discover": function () {
      return (
        heroBlock(
          "Discover Communities",
          "Temukan komunitas warga, karang taruna, dan unit pengabdian kampus yang terverifikasi di Semarang.",
          state.communities.length + " Mitra Aktif",
          can("joinVolunteer") ? '<button type="button" class="btn btn-ghost" data-go="community/mine">My Communities</button>' : ""
        ) +
        bannerBlock() +
        '<section class="three-col">' +
        state.communities
          .map(function (c) {
            var verified = c.verified !== false;
            return (
              '<article class="service-card">' +
              '<div>' +
              '<div class="report-badges"><span class="badge ' + (verified ? "badge-success" : "badge-warn") + '">' + (verified ? "Terverifikasi" : "Ditangguhkan") + '</span><span class="badge badge-info">' + esc(c.district) + "</span></div>" +
              '<h2 class="card-title" style="margin-top:10px;">' + esc(c.name) + "</h2>" +
              '<div class="card-agency" style="margin-top:4px;">' + esc(c.type) + "</div>" +
              '<p class="card-desc" style="margin-top:8px;">' + esc(c.focus) + "</p>" +
              "</div>" +
              '<div class="card-footer">' +
              '<span class="tabular field-hint">' + c.members + " anggota</span>" +
              (can("joinVolunteer")
                ? '<button type="button" class="btn ' + (c.joined ? "btn-outline" : "btn-primary") + '" data-toggle-community="' + esc(c.id) + '">' + (c.joined ? "Tergabung" : "Gabung") + "</button>"
                : can("manageCampaigns")
                  ? '<button type="button" class="btn btn-outline" data-verify-community="' + esc(c.id) + '">' + (verified ? "Tangguhkan" : "Verifikasi") + "</button>"
                  : '<span class="field-hint">Mitra Terdaftar</span>') +
              "</div></article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "community/mine": function () {
      var mine = state.communities.filter(function (c) {
        return c.joined;
      });
      return (
        heroBlock(
          "My Communities",
          "Daftar komunitas dan organisasi sipil yang Anda ikuti saat ini.",
          mine.length + " Komunitas Diikuti",
          '<button type="button" class="btn btn-primary" data-go="community/discover">Cari Komunitas Lain</button>'
        ) +
        (mine.length === 0
          ? '<div class="empty-box"><h2>Anda belum tergabung dalam komunitas</h2><p>Jelajahi mitra warga dan kampus Semarang di menu Discover.</p><button type="button" class="btn btn-primary" data-go="community/discover">Buka Discover</button></div>'
          : '<section class="two-col">' +
            mine
              .map(function (c) {
                return (
                  '<article class="card-panel">' +
                  '<div class="tab-row"><strong>' + esc(c.name) + '</strong><span class="badge badge-success">Aktif</span></div>' +
                  '<span class="card-agency">' + esc(c.type) + " · " + esc(c.district) + "</span>" +
                  '<p style="margin:0;font-size:0.84rem;color:var(--ink-muted);">' + esc(c.focus) + "</p>" +
                  '<div class="row-actions">' +
                  '<button type="button" class="btn btn-primary" data-go="community/events">Lihat Agenda</button>' +
                  '<button type="button" class="btn btn-outline" data-toggle-community="' + esc(c.id) + '">Keluar</button>' +
                  "</div></article>"
                );
              })
              .join("") +
            "</section>")
      );
    },

    "community/feed": function () {
      return (
        heroBlock(
          "Community Feed",
          "Kabar lapangan, dokumentasi gotong royong, dan pengumuman agenda warga Semarang.",
          state.communityFeed.length + " Kabar Terbaru",
          '<button type="button" class="btn btn-ghost" data-go="community/events">Lihat Events</button>'
        ) +
        '<div class="two-col">' +
        '<section class="card-panel">' +
        '<form id="feed-post-form" class="field" novalidate>' +
        '<label for="feed-text-input">Bagikan Pembaruan Komunitas</label>' +
        '<textarea id="feed-text-input" name="text" rows="3" required minlength="6" data-error="feed-text-err" placeholder="Bagikan informasi alat kebersihan, jadwal posko RW, atau ajakan relawan..."></textarea>' +
        '<div id="feed-text-err" class="error-msg">Error: Tulisan minimal 6 karakter.</div>' +
        '<div style="margin-top:8px;"><button type="submit" class="btn btn-primary">Terbitkan ke Feed</button></div>' +
        "</form>" +
        "</section>" +
        '<section class="stack-lg">' +
        state.communityFeed
          .map(function (f) {
            return (
              '<article class="report-item">' +
              '<div class="tab-row"><strong>' + esc(f.author) + '</strong><span class="badge badge-info">' + esc(f.org) + "</span></div>" +
              (f.photo ? '<img class="media-card-cover" src="' + esc(f.photo) + '" alt="Dokumentasi ' + esc(f.org) + '" loading="lazy" />' : "") +
              "<p>" + esc(f.text) + "</p>" +
              '<div class="report-foot"><span>' + esc(f.time) + '</span><button type="button" class="btn ' + (f.liked ? "btn-primary" : "btn-outline") + '" data-like-feed="' + esc(f.id) + '">Apresiasi (' + f.likes + ")</button></div>" +
              "</article>"
            );
          })
          .join("") +
        "</section>" +
        "</div>"
      );
    },

    "community/events": function () {
      return (
        heroBlock(
          "Community Events",
          "Kalender kegiatan lapangan bersama karang taruna, komunitas kampus, dan warga RW.",
          state.events.length + " Agenda Terdekat",
          (can("manageCampaigns")
            ? '<button type="button" class="btn btn-primary" data-open-create-modal="event">+ Buat Agenda Komunitas</button>'
            : "") +
          (can("joinVolunteer")
            ? '<button type="button" class="btn btn-ghost" data-go="action/volunteers">Volunteer Opportunities</button>'
            : "")
        ) +
        bannerBlock() +
        '<section class="three-col">' +
        state.events
          .map(function (ev) {
            var pct = Math.min(100, Math.round((ev.registered / ev.quota) * 100));
            var closed = Boolean(ev.closed);
            return (
              '<article class="card-panel">' +
              '<div class="tab-row"><span class="card-agency">' + esc(ev.org) + "</span>" + (closed ? '<span class="badge badge-warn">RSVP Ditutup</span>' : "") + "</div>" +
              '<h2 style="margin:0;font-size:1rem;">' + esc(ev.title) + "</h2>" +
              '<span class="field-hint">' + esc(ev.date) + "</span>" +
              '<span class="field-hint">' + esc(ev.location) + "</span>" +
              '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
              '<div class="card-footer">' +
              '<span class="tabular field-hint">' + ev.registered + " / " + ev.quota + " peserta</span>" +
              '<div class="row-actions">' +
              (can("joinVolunteer")
                ? '<button type="button" class="btn ' + (ev.rsvp ? "btn-outline" : "btn-primary") + '" data-rsvp-event="' + esc(ev.id) + '"' + (closed && !ev.rsvp ? " disabled" : "") + ">" + (ev.rsvp ? "Batalkan RSVP" : closed ? "Ditutup" : "Daftar Hadir") + "</button>"
                : "") +
              (can("manageCampaigns")
                ? '<button type="button" class="btn btn-outline" data-toggle-event-status="' + esc(ev.id) + '">' + (closed ? "Buka RSVP" : "Tutup RSVP") + "</button>"
                : !can("joinVolunteer")
                  ? '<span class="badge badge-neutral">Pemantauan</span>'
                  : "") +
              "</div></div></article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "action/campaigns": function () {
      return (
        heroBlock(
          "Action Campaigns",
          "Kampanye kolaborasi berkelanjutan yang terhubung langsung ke tiket laporan terverifikasi.",
          state.campaigns.length + " Kampanye Berjalan",
          (can("manageCampaigns")
            ? '<button type="button" class="btn btn-primary" data-open-create-modal="campaign">+ Buat Kampanye Baru</button>'
            : "") +
          '<button type="button" class="btn btn-ghost" data-go="action/impact">Lihat Before / After</button>'
        ) +
        bannerBlock() +
        '<section class="three-col">' +
        state.campaigns
          .map(function (c) {
            var pct = Math.min(100, Math.round((c.current / c.target) * 100));
            var closed = Boolean(c.closed);
            return (
              '<article class="card-panel">' +
              (c.photo ? '<img class="media-card-cover" src="' + esc(c.photo) + '" alt="' + esc(c.title) + '" loading="lazy" />' : "") +
              '<div class="report-badges"><span class="badge badge-neutral mono">' + esc(c.linkedCode) + '</span><span class="badge badge-info">' + esc(c.district) + "</span>" + (closed ? '<span class="badge badge-warn">Arsip</span>' : "") + "</div>" +
              '<h2 style="margin:0;font-size:1rem;">' + esc(c.title) + "</h2>" +
              '<p style="margin:0;font-size:0.83rem;color:var(--ink-muted);">' + esc(c.summary) + "</p>" +
              '<div class="bar-row"><div class="bar-meta"><span class="field-hint">' + esc(c.owner) + '</span><span class="tabular">' + c.current + " / " + c.target + " " + esc(c.unit) + '</span></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div></div>' +
              '<div class="card-footer">' +
              (can("voteProposal")
                ? '<button type="button" class="btn ' + (c.supported ? "btn-outline" : "btn-primary") + '" data-support-campaign="' + esc(c.id) + '"' + (closed && !c.supported ? " disabled" : "") + ">" + (c.supported ? "Didukung" : closed ? "Diarsipkan" : "Dukung Kampanye") + "</button>"
                : "") +
              (can("manageCampaigns")
                ? '<button type="button" class="btn btn-outline" data-toggle-campaign-status="' + esc(c.id) + '">' + (closed ? "Aktifkan Kembali" : "Arsipkan") + "</button>"
                : !can("voteProposal")
                  ? '<span class="badge badge-neutral">' + (closed ? "Diarsipkan" : "Aktif Dipantau") + "</span>"
                  : "") +
              "</div></article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "action/volunteers": function () {
      return (
        heroBlock(
          "Volunteer Opportunities",
          can("joinVolunteer")
            ? "Pilih kegiatan relawan aktif di Kota Semarang lengkap dengan lokasi dan sisa kursi."
            : can("manageCampaigns")
              ? "Kelola ketersediaan shift relawan, buka kegiatan baru, dan pantau pemenuhan kuota lapangan."
              : "Pantau ketersediaan shift relawan komunitas dan keterisian kursi aksi lapangan Semarang.",
          state.activities.length + " Shift Relawan",
          (can("manageCampaigns")
            ? '<button type="button" class="btn btn-primary" data-open-create-modal="volunteer">+ Buka Shift Relawan</button>'
            : "") +
          (can("joinVolunteer")
            ? '<button type="button" class="btn btn-ghost" data-go="action/my-activities">My Activities</button>'
            : "")
        ) +
        bannerBlock() +
        '<section class="two-col">' +
        state.activities
          .map(function (act) {
            var pct = Math.min(100, Math.round((act.registered / act.quota) * 100));
            var closed = Boolean(act.closed);
            return (
              '<article class="card-panel">' +
              '<div class="tab-row"><span class="card-agency">' + esc(act.org) + '</span><span class="badge ' + (closed ? "badge-warn" : "badge-success") + '">' + esc(closed ? "Pendaftaran Ditutup" : act.badge) + "</span></div>" +
              '<h2 style="margin:0;font-size:1.05rem;">' + esc(act.title) + "</h2>" +
              '<p style="margin:0;font-size:0.84rem;color:var(--ink-muted);">' + esc(act.description) + "</p>" +
              '<div class="info-kv"><div><strong>Jadwal</strong><div>' + esc(act.schedule) + '</div></div><div><strong>Lokasi</strong><div>' + esc(act.location) + "</div></div></div>" +
              '<div class="bar-row"><div class="bar-meta"><span>Kursi Relawan (' + esc(act.linkedCode) + ')</span><span class="tabular">' + act.registered + " / " + act.quota + ' relawan</span></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div></div>' +
              '<div class="card-footer">' +
              (can("joinVolunteer")
                ? '<button type="button" class="btn ' + (act.joined ? "btn-outline" : "btn-primary") + '" data-toggle-volunteer="' + esc(act.id) + '"' + (closed && !act.joined ? " disabled" : "") + ">" + (act.joined ? "Terdaftar (Batalkan)" : closed ? "Pendaftaran Ditutup" : "Ikut Relawan") + "</button>"
                : "") +
              (can("manageCampaigns")
                ? '<button type="button" class="btn btn-outline" data-toggle-vol-open="' + esc(act.id) + '">' + (closed ? "Buka Pendaftaran" : "Tutup Pendaftaran") + "</button>"
                : !can("joinVolunteer")
                  ? '<span class="field-hint">Pemantauan Kuota · Mode ' + esc(currentRole().title) + "</span>"
                  : "") +
              "</div></article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "action/my-activities": function () {
      var joined = state.activities.filter(function (a) {
        return a.joined;
      });
      var hours = joined.reduce(function (sum, a) {
        return sum + (a.hours || 3);
      }, 4);
      return (
        heroBlock(
          "My Volunteer Activities",
          "Daftar shift relawan yang sedang Anda ikuti dan rekap kontribusi jam kerja bakti.",
          hours + " Jam Kontribusi Pilot",
          '<button type="button" class="btn btn-primary" data-go="action/volunteers">Cari Peluang Lain</button>'
        ) +
        (joined.length === 0
          ? '<div class="empty-box"><h2>Belum ada jadwal relawan aktif</h2><p>Daftar kegiatan kerja bakti atau penanaman pohon melalui Volunteer Opportunities.</p><button type="button" class="btn btn-primary" data-go="action/volunteers">Lihat Peluang Relawan</button></div>'
          : '<section class="report-list">' +
            joined
              .map(function (a) {
                return (
                  '<article class="report-item"><div class="report-badges"><span class="badge badge-success">Terdaftar</span><span class="badge badge-info">' +
                  esc(a.linkedCode) +
                  "</span></div><h3>" +
                  esc(a.title) +
                  "</h3><p>" +
                  esc(a.schedule + " · " + a.location) +
                  '</p><div class="row-actions"><button type="button" class="btn btn-outline" data-toggle-volunteer="' +
                  esc(a.id) +
                  '">Batalkan Kehadiran</button></div></article>'
                );
              })
              .join("") +
            "</section>")
      );
    },

    "action/impact": function () {
      return (
        heroBlock(
          "Action Impact · Before / After",
          "Bukti perubahan fisik lapangan yang memvalidasi penutupan tiket CIVORA secara transparan.",
          "Taman RW 04 Tembalang · Selesai",
          '<button type="button" class="btn btn-ghost" data-go="transparency/monitoring">Jejak Audit</button>'
        ) +
        '<section class="card-panel">' +
        '<div class="tab-row"><div><h2 style="margin:0;font-size:1.05rem;">Aksi Bersih &amp; Revitalisasi Taman RW 04 Tembalang</h2><span class="field-hint">420 kg sampah plastik terangkut · 24 Relawan · CVR-2027-0001</span></div><span class="badge badge-success">Terverifikasi Selesai</span></div>' +
        '<div id="compare-stage" class="compare-stage" style="--split:' + state.compareSplit + '%;">' +
        '<div class="compare-layer compare-after">' +
        '<img src="assets/img/impact-after.jpg" alt="Kondisi Taman RW 04 Tembalang sesudah dibersihkan relawan" />' +
        '<span class="compare-tag compare-tag-after">Sesudah Aksi · Terverifikasi</span>' +
        "</div>" +
        '<div class="compare-layer compare-before">' +
        '<img src="assets/img/impact-before.jpg" alt="Kondisi Taman RW 04 Tembalang sebelum aksi pembersihan" />' +
        '<span class="compare-tag compare-tag-before">Sebelum Aksi · CVR-2027-0001</span>' +
        "</div>" +
        '<div class="compare-divider"><div class="compare-handle" aria-hidden="true">' + iconSvg("arrowsH") + "</div></div>" +
        "</div>" +
        '<label for="impact-range" class="field-hint">Geser pembanding Before / After (<span id="impact-split-pct" class="tabular">' + state.compareSplit + "%</span>)</label>" +
        '<input id="impact-range" class="compare-range" type="range" min="10" max="90" value="' + state.compareSplit + '">' +
        "</section>"
      );
    },

    "explore/map": function () {
      var visibleList = filteredMapReports();
      return (
        heroBlock(
          "Public Map · Monitoring Kota Semarang",
          "Peta panas sebaran aduan urban, filter kategori real-time, dan titik penanganan aktif Semarang.",
          visibleList.length + " Titik Terpetakan",
          can("createReport") ? '<button type="button" class="btn btn-primary" data-go="report/create">+ Create Report</button>' : ""
        ) +
        renderSemarangMapSvg() +
        '<section id="map-report-list" class="report-list">' +
        (visibleList.length
          ? visibleList.map(renderReportCard).join("")
          : '<div class="empty-box"><h2>Tidak ada titik cocok dengan filter aktif</h2><p>Aktifkan kembali layer kategori atau klik Reset.</p><button type="button" class="btn btn-primary" data-map-action="reset">Reset Filter</button></div>') +
        "</section>"
      );
    },

    "explore/services": function () {
      return (
        heroBlock(
          "Public Services · Portal Layanan Digital",
          "Seluruh layanan kependudukan, pendidikan, PJU, kesehatan, dan kolaborasi warga Kota Semarang dalam satu pintu.",
          state.services.length + " Layanan Tervalidasi",
          '<button type="button" class="btn btn-ghost" data-go="explore/map">Buka Public Map</button>'
        ) +
        bannerBlock() +
        renderServicesPortalSection()
      );
    },

    "insights/analytics": function () {
      var resolved = state.reports.filter(function (r) {
        return r.status === "Selesai";
      }).length;
      var rate = state.reports.length ? Math.round((resolved / state.reports.length) * 100) : 0;
      var catCounts = {};
      state.reports.forEach(function (r) {
        var key = r.category || "Lainnya";
        catCounts[key] = (catCounts[key] || 0) + 1;
      });
      var cats = Object.keys(catCounts)
        .map(function (k) {
          return [k, catCounts[k]];
        })
        .sort(function (a, b) {
          return b[1] - a[1];
        });
      return (
        heroBlock(
          "Analytics & Metrik Operasional",
          "Ringkasan performa verifikasi laporan, respons instansi, dan dampak relawan pilot.",
          "Pembaruan Pilot Semarang",
          '<button type="button" class="btn btn-ghost" data-go="insights/regional">Regional Insights</button>'
        ) +
        '<section class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">Total Laporan Terverifikasi</div><div class="kpi-value tabular">' + state.reports.length + '</div><div class="kpi-sub">Nol laporan duplikat</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Rasio Penyelesaian</div><div class="kpi-value tabular">' + rate + '%</div><div class="kpi-sub">' + resolved + ' tiket ditutup Before/After</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Median Respon Verifikasi</div><div class="kpi-value tabular">14 jam</div><div class="kpi-sub">Triase hingga disposisi</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Jam Kerja Relawan</div><div class="kpi-value tabular">138.5j</div><div class="kpi-sub">Aksi komunitas RW &amp; kampus</div></div>' +
        "</section>" +
        '<section class="card-panel"><h2 style="margin:0;font-size:1rem;">Sebaran Kategori Permasalahan</h2><div class="bar-list">' +
        cats
          .map(function (row) {
            var pct = Math.round((row[1] / state.reports.length) * 100);
            return (
              '<div class="bar-row"><div class="bar-meta"><span>' +
              esc(row[0]) +
              '</span><span class="tabular">' +
              row[1] +
              " laporan (" +
              pct +
              '%)</span></div><div class="progress-track"><div class="progress-fill" style="width:' +
              pct +
              '%;"></div></div></div>'
            );
          })
          .join("") +
        "</div></section>"
      );
    },

    "insights/regional": function () {
      return (
        heroBlock(
          "Regional Insights · Kecamatan Semarang",
          "Perbandingan beban masalah, kecepatan tindak lanjut, dan kekuatan relawan per kecamatan pilot.",
          "4 Kecamatan Aktif",
          '<button type="button" class="btn btn-ghost" data-go="explore/map">Lihat Sebaran Peta</button>'
        ) +
        '<section class="card-panel table-wrap">' +
        '<table class="audit-table"><thead><tr><th>Kecamatan</th><th>Laporan</th><th>Selesai</th><th>Relawan Aktif</th><th>Median Respon</th><th>Topik Dominan</th><th>Aksi</th></tr></thead><tbody>' +
        state.regionalInsights
          .map(function (reg) {
            return (
              "<tr><td><strong>" +
              esc(reg.district) +
              '</strong></td><td class="tabular">' +
              reg.reports +
              '</td><td class="tabular">' +
              reg.resolved +
              '</td><td class="tabular">' +
              reg.volunteers +
              '</td><td class="tabular">' +
              reg.responseHours +
              " jam</td><td>" +
              esc(reg.topIssue) +
              '</td><td><button type="button" class="btn btn-outline" data-filter-district="' +
              esc(reg.district) +
              '">Lihat Laporan</button></td></tr>'
            );
          })
          .join("") +
        "</tbody></table></section>"
      );
    },

    "transparency/projects": function () {
      return (
        heroBlock(
          "Public Projects",
          "Daftar inisiatif perbaikan infrastruktur & lingkungan yang dapat dipantau progres fisiknya oleh warga.",
          state.publicProjects.length + " Proyek Terbuka",
          (can("exportAudit")
            ? '<button type="button" class="btn btn-primary" data-export-csv="projects">Ekspor APBD (CSV)</button>'
            : "") +
          '<button type="button" class="btn btn-ghost" data-go="transparency/monitoring">Project Monitoring</button>'
        ) +
        bannerBlock() +
        '<section class="two-col">' +
        state.publicProjects
          .map(function (prj) {
            return (
              '<article class="card-panel">' +
              '<div class="report-badges"><span class="badge badge-neutral mono">' + esc(prj.code) + '</span><span class="' + badgeClass(prj.tone) + '">' + esc(prj.status) + "</span></div>" +
              '<h2 style="margin:0;font-size:1.02rem;">' + esc(prj.name) + "</h2>" +
              '<span class="card-agency">' + esc(prj.lead) + "</span>" +
              '<span class="field-hint">Skema: ' + esc(prj.budgetNote) + " · Update " + esc(prj.updated) + "</span>" +
              '<div class="bar-row"><div class="bar-meta"><span>Progres Fisik</span><span class="tabular">' + prj.progress + '%</span></div><div class="progress-track"><div class="progress-fill" style="width:' + prj.progress + '%;"></div></div></div>' +
              (can("exportAudit")
                ? '<div class="card-footer"><span class="field-hint">Pembaruan Lapangan</span>' +
                  (prj.progress < 100
                    ? '<button type="button" class="btn btn-outline" data-advance-project="' + esc(prj.code) + '">+10% Progres Fisik</button>'
                    : '<span class="badge badge-success">Tuntas 100%</span>') +
                  "</div>"
                : "") +
              "</article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "transparency/monitoring": function () {
      return (
        heroBlock(
          "Project Monitoring & Audit Log",
          "Catatan kronologis setiap perubahan status yang diverifikasi oleh moderator, komunitas, atau instansi.",
          state.auditLogs.length + " Entri Audit",
          (can("exportAudit")
            ? '<button type="button" class="btn btn-primary" data-export-csv="audit">Ekspor Log Audit (CSV)</button>'
            : "") +
          '<button type="button" class="btn btn-ghost" data-go="transparency/projects">Public Projects</button>'
        ) +
        bannerBlock() +
        '<section class="card-panel table-wrap">' +
        '<table class="audit-table"><thead><tr><th>Kode Tiket</th><th>Perihal</th><th>Status</th><th>Aktor Penindak</th><th>Catatan</th><th>Waktu</th></tr></thead><tbody>' +
        state.auditLogs
          .map(function (log) {
            return (
              '<tr><td><button type="button" class="btn btn-outline mono" data-open-report="' +
              esc(log.reportId) +
              '">' +
              esc(log.code) +
              "</button></td><td><strong>" +
              esc(log.title) +
              '</strong></td><td><span class="' +
              badgeClass(log.tone) +
              '">' +
              esc(log.status) +
              "</span></td><td>" +
              esc(log.actor) +
              "</td><td>" +
              esc(log.note) +
              '</td><td class="tabular">' +
              esc(log.time) +
              "</td></tr>"
            );
          })
          .join("") +
        "</tbody></table></section>"
      );
    },

    "settings/profile": function () {
      var role = currentRole();
      var activeCaps = D.rbacCapabilities.filter(function (cap) {
        return Boolean(state.rbacMatrix[role.id] && state.rbacMatrix[role.id][cap.key]);
      });
      return (
        heroBlock(
          "Profil Akun",
          "Kelola informasi kontak akun serta tinjau status peran dan kewenangan sesi Anda.",
          role.title,
          ""
        ) +
        bannerBlock() +
        '<div class="two-col">' +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1.02rem;">Identitas Akun</h2>' +
        '<form id="profile-form" class="stack-lg" novalidate>' +
        '<div class="field"><label for="prof-name">Nama Lengkap</label><input id="prof-name" name="name" type="text" required minlength="3" autocomplete="name" data-error="prof-name-err" value="' + esc(state.profile.name) + '"><div id="prof-name-err" class="error-msg">Error: Nama minimal 3 karakter.</div></div>' +
        '<div class="field"><label for="prof-email">Email Kontak</label><input id="prof-email" name="email" type="email" required autocomplete="email" data-error="prof-email-err" value="' + esc(state.profile.email) + '"><div id="prof-email-err" class="error-msg">Error: Format email tidak valid.</div></div>' +
        '<div class="field"><label for="prof-district">Domisili Kecamatan</label><select id="prof-district" name="district">' +
        ["Tembalang", "Semarang Tengah", "Pedurungan", "Banyumanik"]
          .map(function (d) {
            return '<option value="' + esc(d) + '"' + (state.profile.district === d ? " selected" : "") + ">" + esc(d) + "</option>";
          })
          .join("") +
        "</select></div>" +
        '<div class="field"><label for="prof-bio">Catatan Komunitas</label><textarea id="prof-bio" name="bio" rows="2">' + esc(state.profile.bio) + "</textarea></div>" +
        '<div><button type="submit" class="btn btn-primary">Simpan Profil</button></div>' +
        "</form></section>" +
        '<section class="card-panel">' +
        '<div class="tab-row"><h2 style="margin:0;font-size:1.02rem;">Peran &amp; Kewenangan Aktif</h2><span class="' + badgeClass(role.badgeTone) + '">' + esc(role.title) + "</span></div>" +
        '<p class="field-hint" style="margin:0;">' + esc(role.summary) + "</p>" +
        '<div class="info-kv">' +
        "<div><strong>Nama Akun Sesi</strong><div>" + esc(role.name) + "</div></div>" +
        "<div><strong>Unit / Wilayah</strong><div>" + esc(role.sub) + "</div></div>" +
        "<div><strong>Email Terdaftar</strong><div>" + esc(role.email) + "</div></div>" +
        "<div><strong>Status Akses</strong><div>Terverifikasi · Aktif</div></div>" +
        "</div>" +
        '<div><strong style="font-size:0.84rem;">Kewenangan yang Berlaku (' + activeCaps.length + ')</strong><ul style="margin:6px 0 0;padding-left:18px;font-size:0.84rem;color:var(--ink-muted);">' +
        activeCaps
          .map(function (cap) {
            return "<li>" + esc(cap.label) + " (" + esc(cap.scope) + ")</li>";
          })
          .join("") +
        "</ul></div>" +
        '<div class="row-actions" style="margin-top:4px;flex-wrap:wrap;">' +
        (can("manageRbac") ? '<button type="button" class="btn btn-primary" data-go="admin/rbac">Kelola Peran &amp; Akses</button>' : "") +
        '<button type="button" class="btn btn-outline" data-go="login">Keluar &amp; Ganti Akun</button>' +
        "</div></section></div>"
      );
    },

    "settings/preferences": function () {
      var prefs = state.profile.preferences;
      return (
        heroBlock("Preferences", "Atur notifikasi wilayah serta kerapatan tata letak kartu kerja.", "Tersimpan Lokal", "") +
        bannerBlock() +
        '<section class="card-panel" style="max-width:740px;">' +
        '<form id="prefs-form" class="stack-lg">' +
        '<label class="switch-row"><span><strong>Notifikasi Disposisi Instansi</strong><br><span class="field-hint">Kirim ringkasan perubahan status laporan melalui email.</span></span><input type="checkbox" name="emailAlerts"' + (prefs.emailAlerts ? " checked" : "") + "></label>" +
        '<label class="switch-row"><span><strong>Ringkasan Mingguan Peta Kecamatan</strong><br><span class="field-hint">Soroti isu baru radius 1 km sekitar Tembalang &amp; Semarang Tengah.</span></span><input type="checkbox" name="mapDigest"' + (prefs.mapDigest ? " checked" : "") + "></label>" +
        '<label class="switch-row"><span><strong>Compact Interface Density</strong><br><span class="field-hint">Padatkan padding kartu agar lebih banyak data muat dalam satu layar.</span></span><input type="checkbox" name="compactDensity"' + (prefs.compactDensity ? " checked" : "") + "></label>" +
        '<div><button type="submit" class="btn btn-primary">Terapkan Preferensi</button></div>' +
        "</form></section>"
      );
    },

    "explore/service-detail": function () {
      var svc = findService(state.selectedServiceId) || state.services[0];
      return (
        heroBlock(
          svc.title,
          svc.agency + " · " + svc.description,
          svc.traffic,
          '<button type="button" class="btn btn-outline" data-go="explore/services">Semua Layanan</button>'
        ) +
        bannerBlock() +
        '<section class="summary-strip" aria-label="Ringkasan Standar Pelayanan">' +
        '<div class="summary-cell"><div class="summary-label">Standar Waktu (SLA)</div><div class="summary-val" style="font-size:1rem;">' + esc(svc.sla || "2 Hari Kerja") + '</div><div class="summary-sub">' + esc(svc.hours) + "</div></div>" +
        '<div class="summary-cell"><div class="summary-label">Biaya Layanan</div><div class="summary-val" style="font-size:1rem;">' + esc(svc.fee || "Gratis") + '</div><div class="summary-sub">Resmi Tanpa Pungli</div></div>' +
        '<div class="summary-cell"><div class="summary-label">Partisipasi Aktif</div><div class="summary-val" style="font-size:1rem;">' + esc(svc.usersLabel) + '</div><div class="summary-sub">' + esc(svc.agency) + "</div></div>" +
        '<div class="summary-cell"><div class="summary-label">Kontak Resmi</div><div class="summary-val" style="font-size:0.9rem;">' + esc(svc.contact) + '</div><div class="summary-sub">' + esc(svc.location) + "</div></div>" +
        "</section>" +
        '<div class="map-split">' +
        '<section class="card-panel">' +
        (svc.photo ? '<img class="service-detail-cover" src="' + esc(svc.photo) + '" alt="' + esc(svc.title) + '" />' : "") +
        '<h2 style="margin:0;font-size:1.02rem;">Persyaratan &amp; Alur Prosedur</h2>' +
        '<div class="two-col">' +
        '<div><strong style="font-size:0.84rem;">Persyaratan Berkas</strong><ul style="margin:6px 0 0;padding-left:18px;font-size:0.84rem;color:var(--ink-muted);">' +
        svc.requirements.map(function (rq) { return "<li>" + esc(rq) + "</li>"; }).join("") +
        "</ul></div>" +
        '<div><strong style="font-size:0.84rem;">Langkah Pengajuan</strong><ol style="margin:6px 0 0;padding-left:18px;font-size:0.84rem;color:var(--ink-muted);">' +
        svc.steps.map(function (st) { return "<li>" + esc(st) + "</li>"; }).join("") +
        "</ol></div>" +
        "</div>" +
        '<h3 style="margin:6px 0 0;font-size:0.94rem;">Lokasi Loket &amp; Layanan Semarang</h3>' +
        '<div class="picker-map-wrap detail-map-wrap">' +
        '<div class="map-mode-toggle" role="group" aria-label="Pilih mode peta loket layanan">' +
        '<button type="button" class="mode-btn" data-service-layer="map" aria-pressed="' + (state.serviceLayer === "map" ? "true" : "false") + '">Map</button>' +
        '<button type="button" class="mode-btn" data-service-layer="satellite" aria-pressed="' + (state.serviceLayer === "satellite" ? "true" : "false") + '">Satellite</button>' +
        "</div>" +
        '<div id="service-detail-map" class="picker-leaflet-canvas" aria-label="Peta loket layanan Semarang"></div>' +
        "</div>" +
        "</section>" +
        '<aside class="stack-lg">' +
        (can("createReport")
          ? '<section class="card-panel">' +
            '<h2 style="margin:0;font-size:1.02rem;">Ajukan Permohonan Layanan</h2>' +
            '<form id="service-apply-form" class="stack-lg" style="gap:12px;" data-apply-service="' + esc(svc.id) + '" novalidate>' +
            '<div class="field"><label for="srv-name">Nama Pemohon</label><input id="srv-name" name="applicant" type="text" required minlength="3" value="' + esc(currentRole().name) + '" data-error="srv-name-err"><div id="srv-name-err" class="error-msg">Error: Nama minimal 3 karakter.</div></div>' +
            '<div class="field"><label for="srv-nik">NIK / Nomor Registrasi (16 Digit)</label><input id="srv-nik" name="nik" type="text" required minlength="8" value="3374101205980004" data-error="srv-nik-err"><div id="srv-nik-err" class="error-msg">Error: Masukkan NIK atau nomor identitas valid.</div></div>' +
            '<div class="field"><label for="srv-note">Keperluan Pengajuan</label><textarea id="srv-note" name="note" rows="3" required minlength="8" data-error="srv-note-err" placeholder="Jelaskan dokumen atau jadwal layanan yang diajukan..."></textarea><div id="srv-note-err" class="error-msg">Error: Tulis keperluan minimal 8 karakter.</div></div>' +
            '<button type="submit" class="btn btn-primary">Kirim Permohonan Layanan</button>' +
            "</form>" +
            "</section>"
          : '<section class="card-panel">' +
            '<div class="tab-row"><h2 style="margin:0;font-size:1.02rem;">Verifikasi Antrean Loket</h2><span class="badge badge-info">' + esc(currentRole().title) + "</span></div>" +
            '<p class="field-hint" style="margin:0;">Anda berada pada mode verifikasi dinas. Gunakan tombol <strong>Proses / Selesaikan</strong> pada daftar antrean di bawah untuk memperbarui status permohonan warga.</p>' +
            "</section>") +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1rem;">Antrean &amp; Status Permohonan (' + svc.statusItems.length + ")</h2>" +
        '<div class="stack-lg" style="gap:8px;">' +
        svc.statusItems
          .map(function (st, stIdx) {
            var isDone = st.state === "Selesai";
            return (
              '<div class="comment-bubble">' +
              '<div class="tab-row"><span class="code-stamp">' + esc(st.code) + '</span><span class="badge ' + (isDone ? "badge-success" : "badge-info") + '">' + esc(st.state) + "</span></div>" +
              '<span style="font-size:0.83rem;color:var(--ink-muted);">' + esc(st.label) + "</span>" +
              (can("verifyReportStatus") && !isDone
                ? '<div class="row-actions" style="margin-top:4px;"><button type="button" class="btn btn-outline" style="min-height:30px;padding:4px 10px;font-size:0.75rem;" data-advance-service-ticket="' + esc(svc.id + ":" + stIdx) + '">' + (st.state === "Diproses" ? "Tandai Selesai" : "Proses Permohonan") + "</button></div>"
                : "") +
              "</div>"
            );
          })
          .join("") +
        "</div>" +
        "</section>" +
        "</aside>" +
        "</div>"
      );
    },

    "admin/rbac": function () {
      return (
        heroBlock(
          "Manajemen Peran & Akses",
          "Konsol administrasi khusus Admin Kota untuk mengatur matriks kewenangan modul serta memantau jejak audit keamanan CIVORA.",
          "Administration · 4 Peran",
          '<button type="button" class="btn btn-outline" data-go="login">Ganti Akun (Login)</button>'
        ) +
        bannerBlock() +
        '<div class="lp-rbac-grid">' +
        D.roles
          .map(function (r) {
            var allowedCount = Object.keys(state.rbacMatrix[r.id] || {}).filter(function (k) {
              return state.rbacMatrix[r.id][k];
            }).length;
            return (
              '<article class="lp-role-card">' +
              '<div><div class="tab-row"><span class="' + badgeClass(r.badgeTone) + '">' + esc(r.title) + '</span><span class="code-stamp tabular">' + allowedCount + " / " + D.rbacCapabilities.length + " izin</span></div>" +
              "<h3>" + esc(r.name) + "</h3>" +
              "<p>" + esc(r.summary) + "</p></div>" +
              '<div class="field-hint">' + esc(r.email) + "</div>" +
              "</article>"
            );
          })
          .join("") +
        "</div>" +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1.02rem;">Matriks Kewenangan Peran (RBAC)</h2>' +
        '<p class="field-hint" style="margin:0;">Perubahan izin langsung memfilter menu navigasi serta perlindungan rute 403 di seluruh modul CIVORA.</p>' +
        '<div class="table-wrap">' +
        '<table class="rbac-matrix-table">' +
        "<thead><tr><th>Kewenangan &amp; Modul</th>" +
        D.roles.map(function (r) { return '<th class="rbac-check-cell">' + esc(r.title) + "</th>"; }).join("") +
        "</tr></thead><tbody>" +
        D.rbacCapabilities
          .map(function (cap) {
            return (
              "<tr><td><strong>" + esc(cap.label) + '</strong><div class="field-hint">' + esc(cap.scope) + "</div></td>" +
              D.roles
                .map(function (r) {
                  var checked = Boolean(state.rbacMatrix[r.id] && state.rbacMatrix[r.id][cap.key]);
                  var disabled = r.id === "admin" && cap.key === "manageRbac";
                  return (
                    '<td class="rbac-check-cell"><input type="checkbox" aria-label="' + esc(cap.label + " untuk " + r.title) + '" data-rbac-toggle="' + esc(r.id + ":" + cap.key) + '"' + (checked ? " checked" : "") + (disabled ? " disabled" : "") + "></td>"
                  );
                })
                .join("") +
              "</tr>"
            );
          })
          .join("") +
        "</tbody></table></div></section>" +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1.02rem;">Log Audit Akses &amp; Disposisi</h2>' +
        '<div class="table-wrap"><table class="rbac-matrix-table"><thead><tr><th>Waktu</th><th>Aktor</th><th>Aktivitas</th><th>Status</th></tr></thead><tbody>' +
        state.rbacAuditLog
          .map(function (lg) {
            var tone = lg.status.indexOf("403") !== -1 ? "badge-danger" : "badge-success";
            return '<tr><td class="tabular">' + esc(lg.time) + "</td><td><strong>" + esc(lg.actor) + "</strong></td><td>" + esc(lg.action) + '</td><td><span class="badge ' + tone + '">' + esc(lg.status) + "</span></td></tr>";
          })
          .join("") +
        "</tbody></table></div></section>"
      );
    },

    "settings/security": function () {
      return (
        heroBlock("Security", "Kelola verifikasi dua langkah serta kata sandi akun pilot CIVORA.", "Perlindungan Aktif", "") +
        bannerBlock() +
        '<div class="two-col">' +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1.02rem;">Ubah Kata Sandi</h2>' +
        '<form id="security-form" class="stack-lg" novalidate>' +
        '<div class="field"><label for="sec-pass">Kata Sandi Baru</label><span id="sec-hint" class="field-hint">Minimal 8 karakter dengan huruf besar dan angka.</span><input id="sec-pass" name="password" type="password" required autocomplete="new-password" minlength="8" pattern="(?=.*\\d)(?=.*[A-Z]).{8,}" aria-describedby="sec-hint" data-error="sec-pass-err"><div id="sec-pass-err" class="error-msg">Error: Kata sandi minimal 8 karakter, mengandung huruf besar dan angka.</div></div>' +
        '<div><button type="submit" class="btn btn-primary">Perbarui Kata Sandi</button></div>' +
        "</form></section>" +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1.02rem;">Otentikasi &amp; Sesi</h2>' +
        '<label class="switch-row"><span><strong>Aktifkan 2FA Kode OTP</strong><br><span class="field-hint">Wajibkan konfirmasi tambahan saat login perangkat baru.</span></span><input id="sec-2fa-toggle" type="checkbox"' + (state.profile.security.twoFactor ? " checked" : "") + "></label>" +
        '<div class="comment-bubble"><strong>Perangkat Aktif: Chrome Desktop (Kota Semarang)</strong><span class="field-hint">Sesi simulasi lokal · Terakhir aktif baru saja</span></div>' +
        "</section></div>"
      );
    },
  };

  function renderCurrentView() {
    var activeFocusId = document.activeElement ? document.activeElement.id : "";
    var activeSelStart =
      document.activeElement && typeof document.activeElement.selectionStart === "number"
        ? document.activeElement.selectionStart
        : null;

    cleanupLeafletMaps();

    var isPublic = state.route === "landing" || state.route === "login";
    document.body.classList.toggle("is-public-route", isPublic);
    if (publicRoot) {
      publicRoot.hidden = !isPublic;
    }

    if (isPublic) {
      if (publicRoot) {
        publicRoot.innerHTML = state.route === "login" ? renderLoginPage() : renderLandingPage();
      }
      state.bannerMsg = "";
      initFormAria();
      return;
    }

    if (!canAccessRoute(state.route)) {
      var reqCap = ROUTE_CAPABILITY[state.route];
      logRbac("Akses #" + state.route + " ditahan gerbang RBAC", "Dibatasi (403)");
      viewRoot.innerHTML = renderRbacDenied(state.route, reqCap);
    } else {
      var renderer = VIEW_RENDERERS[state.route] || VIEW_RENDERERS["dashboard/overview"];
      viewRoot.innerHTML = renderer();
    }
    state.bannerMsg = "";

    updateNavStates();
    updateHeaderStats();
    initFormAria();

    requestAnimationFrame(function () {
      if (!canAccessRoute(state.route)) return;
      if (state.route === "explore/map") {
        mountPublicMonitoringMap();
      } else if (state.route === "report/explore") {
        mountReportOverviewMap("report-explore-map", filteredReports(), state.reportMapLayer, true);
      } else if (state.route === "report/mine") {
        mountReportOverviewMap(
          "report-mine-map",
          state.reports.filter(function (r) {
            return r.mine;
          }),
          state.reportMapLayer,
          false
        );
      } else if (state.route === "report/create") {
        mountSingleLeafletMap("report-picker-map", state.pickerLat, state.pickerLng, state.pickerLayer, true);
      } else if (state.route === "voice/create") {
        mountSingleLeafletMap("proposal-picker-map", state.proposalLat, state.proposalLng, state.proposalLayer, true);
      } else if (state.route === "explore/service-detail") {
        var activeSvc = findService(state.selectedServiceId) || state.services[0];
        mountSingleLeafletMap("service-detail-map", activeSvc.lat || -6.9889, activeSvc.lng || 110.4158, state.serviceLayer, false);
      } else if (state.route === "report/details") {
        var rep = findReport(state.selectedReportId);
        mountSingleLeafletMap("report-detail-map", rep.lat || -6.9889, rep.lng || 110.4158, state.detailLayer, false);
      }
    });

    if (activeFocusId && activeFocusId !== "global-search-input") {
      var targetEl = document.getElementById(activeFocusId);
      if (targetEl) {
        targetEl.focus();
        if (activeSelStart !== null && targetEl.setSelectionRange) {
          targetEl.setSelectionRange(activeSelStart, activeSelStart);
        }
      }
    }
  }

  function updateNavStates() {
    var groupName = state.route.split("/")[0];
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      var r = btn.getAttribute("data-route");
      var allowed = canAccessRoute(r);
      if (btn.parentElement) {
        btn.parentElement.hidden = !allowed;
      }
      if (allowed && (r === state.route || (state.route === "explore/service-detail" && r === "explore/services"))) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    document.querySelectorAll(".nav-group").forEach(function (det) {
      var buttons = det.querySelectorAll(".nav-btn");
      var hasVisible = Array.prototype.some.call(buttons, function (btn) {
        return !btn.parentElement || !btn.parentElement.hidden;
      });
      det.hidden = !hasVisible;
      if (!hasVisible) {
        det.open = false;
      } else if (det.getAttribute("data-group") === groupName) {
        det.open = true;
      }
    });
    document.querySelectorAll(".mobile-tab-btn").forEach(function (btn) {
      var r = btn.getAttribute("data-route");
      var matches = r === state.route || (r.split("/")[0] === groupName && r === groupName + "/explore");
      if (matches) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
    if (backOverviewBtn) {
      backOverviewBtn.hidden = state.route === "dashboard/overview";
    }
  }

  function navigate(route, focusHeading) {
    if (route === "settings/rbac") {
      route = "admin/rbac";
    }
    if (route !== "landing" && route !== "login" && !VIEW_RENDERERS[route]) {
      route = "dashboard/overview";
    }
    state.route = route;
    if (location.hash.slice(1) !== route) {
      history.replaceState(null, "", "#" + route);
    }
    setDrawerOpen(false);
    renderCurrentView();
    if (focusHeading) {
      var root = route === "landing" || route === "login" ? publicRoot : viewRoot;
      var h1 = root ? root.querySelector("h1") : null;
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        h1.focus();
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openDialog(title, sub, bodyHtml, footHtml) {
    lastFocusedEl = document.activeElement;
    dialogTitle.textContent = title;
    dialogSub.textContent = sub || "";
    dialogBody.innerHTML = bodyHtml;
    dialogFoot.innerHTML =
      footHtml ||
      '<form method="dialog"><button type="submit" class="btn btn-primary">Tutup</button></form>';
    dialog.showModal();
  }

  function openServiceDialog(serviceId) {
    var svc = findService(serviceId);
    if (!svc) return;
    var reqs = svc.requirements
      .map(function (r) {
        return "<li>" + esc(r) + "</li>";
      })
      .join("");
    var steps = svc.steps
      .map(function (s) {
        return "<li>" + esc(s) + "</li>";
      })
      .join("");
    var body =
      '<div class="info-kv">' +
      "<div><strong>Jam Layanan</strong><div>" + esc(svc.hours) + "</div></div>" +
      "<div><strong>Lokasi / Kanal</strong><div>" + esc(svc.location) + "</div></div>" +
      "<div><strong>Kontak Resmi</strong><div>" + esc(svc.contact) + "</div></div>" +
      "<div><strong>Partisipasi</strong><div>" + esc(svc.usersLabel) + "</div></div>" +
      "</div>" +
      "<div><strong>Persyaratan Berkas</strong><ul>" + reqs + "</ul></div>" +
      "<div><strong>Alur Prosedur</strong><ol>" + steps + "</ol></div>" +
      '<div id="dialog-feedback" class="alert-banner" hidden></div>';
    var foot =
      '<button type="button" class="btn btn-primary" data-simulate-service="' + esc(svc.id) + '">Simulasikan Ajukan Layanan</button>' +
      '<form method="dialog"><button type="submit" class="btn btn-outline">Tutup</button></form>';
    openDialog(svc.title, svc.agency + " · " + svc.traffic, body, foot);
  }

  function openNotificationsDialog() {
    var html = state.notifications
      .map(function (n) {
        return (
          '<div class="comment-bubble' + (n.unread ? " is-official" : "") + '">' +
          "<strong>" + esc(n.title) + "</strong>" +
          "<span>" + esc(n.detail) + "</span>" +
          '<span class="field-hint">' + esc(n.time) + "</span>" +
          "</div>"
        );
      })
      .join("");
    var foot =
      '<button type="button" class="btn btn-primary" data-dialog-go="dashboard/notifications">Buka Halaman Notifications</button>' +
      '<form method="dialog"><button type="submit" class="btn btn-outline">Tutup</button></form>';
    openDialog("Notifikasi Terbaru", state.notifications.length + " pembaruan aktivitas", html, foot);
  }

  function openCreateModal(kind) {
    if (!can("manageCampaigns")) return;
    if (kind === "campaign") {
      var body =
        '<form id="modal-create-campaign" class="stack-lg" style="gap:12px;">' +
        '<div class="field"><label for="mc-title">Judul Kampanye</label><input id="mc-title" name="title" type="text" required minlength="6" placeholder="Contoh: Bebas Genangan Drainase Pedurungan"></div>' +
        '<div class="two-col">' +
        '<div class="field"><label for="mc-district">Kecamatan</label><select id="mc-district" name="district"><option value="Tembalang">Tembalang</option><option value="Semarang Tengah">Semarang Tengah</option><option value="Pedurungan">Pedurungan</option><option value="Banyumanik">Banyumanik</option></select></div>' +
        '<div class="field"><label for="mc-target">Target Dukungan</label><input id="mc-target" name="target" type="number" min="10" max="500" value="40" required></div>' +
        "</div>" +
        '<div class="field"><label for="mc-summary">Ringkasan Aksi</label><textarea id="mc-summary" name="summary" rows="3" required minlength="10" placeholder="Jelaskan target lapangan dan kolaborasi warga..."></textarea></div>' +
        '<div class="row-actions"><button type="submit" class="btn btn-primary">Terbitkan Kampanye</button></div>' +
        "</form>";
      openDialog("Buat Kampanye Baru", currentRole().title + " · Pengelolaan Aksi", body, '<form method="dialog"><button type="submit" class="btn btn-outline">Batal</button></form>');
    } else if (kind === "volunteer") {
      var vBody =
        '<form id="modal-create-volunteer" class="stack-lg" style="gap:12px;">' +
        '<div class="field"><label for="mv-title">Nama Shift Relawan</label><input id="mv-title" name="title" type="text" required minlength="6" placeholder="Contoh: Kerja Bakti Pembersihan Saluran RW 05"></div>' +
        '<div class="two-col">' +
        '<div class="field"><label for="mv-schedule">Jadwal Pelaksanaan</label><input id="mv-schedule" name="schedule" type="text" required minlength="5" value="Minggu, 14 Des 2026 · 07.00 WIB"></div>' +
        '<div class="field"><label for="mv-quota">Kuota Relawan</label><input id="mv-quota" name="quota" type="number" min="5" max="200" value="25" required></div>' +
        "</div>" +
        '<div class="field"><label for="mv-loc">Lokasi Titik Kumpul</label><input id="mv-loc" name="location" type="text" required minlength="5" placeholder="Contoh: Balai RW 05 Bulusan, Tembalang"></div>' +
        '<div class="field"><label for="mv-desc">Uraian Tugas Relawan</label><textarea id="mv-desc" name="description" rows="2" required minlength="10" placeholder="Perlengkapan yang disiapkan dan target kegiatan..."></textarea></div>' +
        '<div class="row-actions"><button type="submit" class="btn btn-primary">Buka Shift Relawan</button></div>' +
        "</form>";
      openDialog("Buka Shift Relawan Baru", currentRole().title + " · Pengelolaan Relawan", vBody, '<form method="dialog"><button type="submit" class="btn btn-outline">Batal</button></form>');
    } else if (kind === "event") {
      var eBody =
        '<form id="modal-create-event" class="stack-lg" style="gap:12px;">' +
        '<div class="field"><label for="me-title">Nama Agenda Komunitas</label><input id="me-title" name="title" type="text" required minlength="6" placeholder="Contoh: Rembuk Warga Drainase & Bank Sampah"></div>' +
        '<div class="two-col">' +
        '<div class="field"><label for="me-date">Tanggal &amp; Waktu</label><input id="me-date" name="date" type="text" required minlength="5" value="Sabtu, 20 Des 2026 · 09.00 WIB"></div>' +
        '<div class="field"><label for="me-quota">Kuota Peserta</label><input id="me-quota" name="quota" type="number" min="10" max="300" value="50" required></div>' +
        "</div>" +
        '<div class="field"><label for="me-loc">Lokasi Acara</label><input id="me-loc" name="location" type="text" required minlength="5" placeholder="Contoh: Aula Kelurahan Tembalang"></div>' +
        '<div class="row-actions"><button type="submit" class="btn btn-primary">Publikasikan Agenda</button></div>' +
        "</form>";
      openDialog("Buat Agenda Komunitas", currentRole().title + " · Kalender Warga", eBody, '<form method="dialog"><button type="submit" class="btn btn-outline">Batal</button></form>');
    }
  }

  function exportCsvReport(kind) {
    if (!can("exportAudit")) return;
    var rows = [];
    var filename = "civora-semarang.csv";
    if (kind === "projects") {
      filename = "civora-proyek-apbd-semarang.csv";
      rows.push(["Kode", "Nama Proyek", "Pelaksana", "Status", "Progres (%)", "Skema Anggaran", "Update"]);
      state.publicProjects.forEach(function (p) {
        rows.push([p.code, p.name, p.lead, p.status, String(p.progress), p.budgetNote, p.updated]);
      });
    } else {
      filename = "civora-audit-log-semarang.csv";
      rows.push(["Kode Tiket", "Perihal", "Status", "Aktor Penindak", "Catatan", "Waktu"]);
      state.auditLogs.forEach(function (l) {
        rows.push([l.code, l.title, l.status, l.actor, l.note, l.time]);
      });
    }
    var csv = rows
      .map(function (cols) {
        return cols
          .map(function (c) {
            return '"' + String(c || "").replace(/"/g, '""') + '"';
          })
          .join(",");
      })
      .join("\n");
    try {
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 800);
    } catch (err) {
      // Fallback in restricted contexts
    }
    logRbac("Ekspor file " + filename + " (" + (rows.length - 1) + " baris)", "Diizinkan");
    state.bannerMsg = "Berkas " + filename + " (" + (rows.length - 1) + " baris data) berhasil diekspor.";
    renderCurrentView();
  }

  function openHelpDialog() {
    var html =
      "<p style=\"margin:0;\">Portal <strong>CIVORA</strong> menyesuaikan menu navigasi dan kewenangan modul secara otomatis berdasarkan peran akun yang masuk (Warga, Komunitas, Mitra Instansi, atau Admin Kota).</p>" +
      "<ul>" +
      "<li>Gunakan menu navigasi di sisi kiri untuk membuka modul layanan, peta laporan, aspirasi warga, komunitas, dan transparansi.</li>" +
      "<li>Untuk menguji sudut pandang peran berbeda (termasuk disposisi instansi atau konsol Administration), gunakan <strong>Keluar / Ganti Akun</strong> menuju halaman Login.</li>" +
      "<li>Di <strong>Create Report</strong> &amp; <strong>Create Proposal</strong>, tandai titik lokasi pada peta Semarang lalu kirim untuk simulasi langsung.</li>" +
      "</ul>";
    openDialog("Pusat Bantuan Portal CIVORA", "Panduan Navigasi & Hak Akses", html);
  }

  function linkError(el, shown) {
    var errorId = el.dataset.error;
    if (!errorId) return;
    var ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter(function (id) {
        return id && id !== errorId;
      });
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  }

  function syncFieldAria(el, doAnnounce) {
    if (!el || !el.matches || !el.matches("input, select, textarea")) return;
    if (el.validity && el.validity.valid) {
      el.classList.remove("user-invalid-fallback");
    }
    var invalid = false;
    try {
      invalid = el.matches(":user-invalid");
    } catch (e) {
      invalid = !el.validity.valid && el.classList.contains("user-invalid-fallback");
    }
    if (invalid) {
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      if (doAnnounce) {
        var errNode = document.getElementById(el.dataset.error || "");
        if (errNode) announce(errNode.textContent);
      }
    } else {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
    }
  }

  function initFormAria() {
    viewRoot.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.setAttribute("aria-invalid", "false");
    });
  }

  // Global Event Listeners (zero inline onclick)
  document.addEventListener("click", function (e) {
    var target = e.target;

    var navBtn = target.closest("[data-route]");
    if (navBtn) {
      navigate(navBtn.getAttribute("data-route"), true);
      return;
    }

    var goBtn = target.closest("[data-go]");
    if (goBtn) {
      var ref = goBtn.getAttribute("data-report-ref");
      if (ref) state.selectedReportId = ref;
      navigate(goBtn.getAttribute("data-go"), true);
      return;
    }

    var dialogGoBtn = target.closest("[data-dialog-go]");
    if (dialogGoBtn) {
      dialog.close();
      navigate(dialogGoBtn.getAttribute("data-dialog-go"), true);
      return;
    }

    var stageBtn = target.closest("[data-stage]");
    if (stageBtn) {
      var st = stageBtn.getAttribute("data-stage");
      state.activeStage = state.activeStage === st ? "" : st;
      renderCurrentView();
      return;
    }

    var tabBtn = target.closest("[data-service-tab]");
    if (tabBtn) {
      state.serviceTab = tabBtn.getAttribute("data-service-tab");
      renderCurrentView();
      return;
    }

    var accBtn = target.closest("[data-access-service]");
    if (accBtn) {
      state.selectedServiceId = accBtn.getAttribute("data-access-service");
      navigate("explore/service-detail", true);
      return;
    }

    var quickRoleBtn = target.closest("[data-quick-role]");
    if (quickRoleBtn) {
      state.roleIndex = Number(quickRoleBtn.getAttribute("data-quick-role")) || 0;
      state.loginRoleIndex = state.roleIndex;
      syncProfileWithRole();
      var targetRoute = quickRoleBtn.getAttribute("data-target-route") || "dashboard/overview";
      logRbac("Login sesi RBAC ke #" + targetRoute, "Diizinkan");
      state.bannerMsg = "Masuk sebagai " + currentRole().name + " (" + currentRole().title + ").";
      navigate(targetRoute, true);
      return;
    }

    var propPreset = target.closest("[data-prop-preset]");
    if (propPreset) {
      var pp = propPreset.getAttribute("data-prop-preset").split(",");
      updatePickerCoords(Number(pp[0]), Number(pp[1]), true);
      var locIn = document.getElementById("prop-loc");
      if (locIn && pp[2]) locIn.value = pp[2];
      return;
    }

    var propLayerBtn = target.closest("[data-proposal-layer]");
    if (propLayerBtn) {
      state.proposalLayer = propLayerBtn.getAttribute("data-proposal-layer");
      document.querySelectorAll("[data-proposal-layer]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-proposal-layer") === state.proposalLayer ? "true" : "false");
      });
      if (activeMap && activeTileLayer && window.L) {
        activeMap.removeLayer(activeTileLayer);
        activeTileLayer = window.L.tileLayer(tileLayerUrl(state.proposalLayer), { maxZoom: 19 }).addTo(activeMap);
      }
      return;
    }

    var srvLayerBtn = target.closest("[data-service-layer]");
    if (srvLayerBtn) {
      state.serviceLayer = srvLayerBtn.getAttribute("data-service-layer");
      document.querySelectorAll("[data-service-layer]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-service-layer") === state.serviceLayer ? "true" : "false");
      });
      if (activeMap && activeTileLayer && window.L) {
        activeMap.removeLayer(activeTileLayer);
        activeTileLayer = window.L.tileLayer(tileLayerUrl(state.serviceLayer), { maxZoom: 19 }).addTo(activeMap);
      }
      return;
    }

    var simBtn = target.closest("[data-simulate-service]");
    if (simBtn) {
      var fb = document.getElementById("dialog-feedback");
      if (fb) {
        fb.textContent = "Permintaan layanan disimulasikan terkirim ke antrean wilayah pilot Semarang.";
        fb.hidden = false;
      }
      return;
    }

    var actBtn = target.closest("[data-action]");
    if (actBtn) {
      var act = actBtn.getAttribute("data-action");
      if (act === "reset-lifecycle") {
        state.activeStage = "";
        renderCurrentView();
      } else if (act === "reset-all-services") {
        state.activeStage = "";
        state.searchQuery = "";
        if (globalSearchInput) globalSearchInput.value = "";
        renderCurrentView();
      } else if (act === "reset-report-filters") {
        state.reportStatusFilter = "all";
        state.reportDistrictFilter = "all";
        state.reportCategoryFilter = "all";
        state.hecatonTab = "all";
        state.hecatonPeriodDays = 90;
        state.searchQuery = "";
        if (globalSearchInput) globalSearchInput.value = "";
        renderCurrentView();
      } else if (act === "toggle-hecaton-filters") {
        state.hecatonFiltersOpen = !state.hecatonFiltersOpen;
        renderCurrentView();
      } else if (act === "mark-all-read") {
        state.notifications.forEach(function (n) {
          n.unread = false;
        });
        renderCurrentView();
      }
      return;
    }

    var selRep = target.closest("[data-select-report]");
    if (selRep) {
      state.selectedReportId = selRep.getAttribute("data-select-report");
      renderCurrentView();
      return;
    }

    var focusRep = target.closest("[data-focus-map-report]");
    if (focusRep) {
      var fid = focusRep.getAttribute("data-focus-map-report");
      var frep = findReport(fid);
      if (frep) {
        state.selectedReportId = frep.id;
        document.querySelectorAll("[data-report-card]").forEach(function (card) {
          card.classList.toggle("is-selected", card.getAttribute("data-report-card") === frep.id);
        });
        if (activeMap) {
          activeMap.setView([frep.lat, frep.lng], 15, { animate: false });
          var fmarker = reportMarkersById[frep.id];
          if (fmarker) fmarker.openPopup();
          var mapContainer = activeMap.getContainer();
          if (mapContainer && mapContainer.scrollIntoView) {
            mapContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
        announce("Memusatkan peta pada " + frep.code + " " + frep.title);
      }
      return;
    }

    var repMapLayerBtn = target.closest("[data-report-map-layer]");
    if (repMapLayerBtn) {
      state.reportMapLayer = repMapLayerBtn.getAttribute("data-report-map-layer");
      document.querySelectorAll("[data-report-map-layer]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-report-map-layer") === state.reportMapLayer ? "true" : "false");
      });
      if (activeMap && activeTileLayer) {
        activeMap.removeLayer(activeTileLayer);
        activeTileLayer = window.L.tileLayer(tileLayerUrl(state.reportMapLayer), {
          maxZoom: 19,
          attribution: state.reportMapLayer === "satellite" ? "Esri World Imagery" : "&copy; OpenStreetMap",
        }).addTo(activeMap);
      }
      return;
    }

    var hecTab = target.closest("[data-hecaton-tab]");
    if (hecTab) {
      state.hecatonTab = hecTab.getAttribute("data-hecaton-tab");
      renderCurrentView();
      return;
    }

    var hecPer = target.closest("[data-hecaton-period]");
    if (hecPer) {
      state.hecatonPeriodDays = Number(hecPer.getAttribute("data-hecaton-period")) || 30;
      renderCurrentView();
      return;
    }

    var hecTool = target.closest("[data-hecaton-tool]");
    if (hecTool) {
      var ht = hecTool.getAttribute("data-hecaton-tool");
      if (ht === "zoom-in" && activeMap) activeMap.zoomIn();
      else if (ht === "zoom-out" && activeMap) activeMap.zoomOut();
      else if (ht === "halo") {
        state.hecatonShowHalo = !state.hecatonShowHalo;
        hecTool.setAttribute("aria-pressed", state.hecatonShowHalo ? "true" : "false");
        drawHecatonHalo(filteredReports());
      } else if (ht === "recenter" && activeMap) {
        activeMap.flyTo([-7.015, 110.422], 12);
      }
      return;
    }

    var vSort = target.closest("[data-voice-sort]");
    if (vSort) {
      state.voiceSort = vSort.getAttribute("data-voice-sort");
      renderCurrentView();
      return;
    }

    var vCat = target.closest("[data-voice-cat]");
    if (vCat) {
      var pickedCat = vCat.getAttribute("data-voice-cat");
      state.voiceCategory = pickedCat === "all" ? "all" : state.voiceCategory === pickedCat ? "all" : pickedCat;
      if (pickedCat === "all") state.voiceTag = "";
      renderCurrentView();
      return;
    }

    var vTag = target.closest("[data-voice-tag]");
    if (vTag) {
      var tg = vTag.getAttribute("data-voice-tag");
      state.voiceTag = state.voiceTag === tg ? "" : tg;
      renderCurrentView();
      return;
    }

    var recenterBtn = target.closest("[data-detail-recenter]");
    if (recenterBtn) {
      var drep = findReport(state.selectedReportId);
      if (drep && activeMap) {
        activeMap.flyTo([drep.lat, drep.lng], 16, { duration: 0.35 });
        if (activePickerMarker) activePickerMarker.openPopup();
      }
      return;
    }

    var openRep = target.closest("[data-open-report]");
    if (openRep) {
      state.selectedReportId = openRep.getAttribute("data-open-report");
      navigate("report/details", true);
      return;
    }

    var voteRep = target.closest("[data-vote-report]");
    if (voteRep) {
      if (!can("voteProposal")) return;
      var rep = findReport(voteRep.getAttribute("data-vote-report"));
      if (rep) {
        rep.voted = !rep.voted;
        rep.supports += rep.voted ? 1 : -1;
        renderCurrentView();
      }
      return;
    }

    var repSt = target.closest("[data-report-status]");
    if (repSt) {
      state.reportStatusFilter = repSt.getAttribute("data-report-status");
      if (state.route === "explore/map") {
        document.querySelectorAll("[data-report-status]").forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-report-status") === state.reportStatusFilter ? "true" : "false");
        });
        refreshPublicMapInPlace();
      } else {
        renderCurrentView();
      }
      return;
    }

    var mapFocusCat = target.closest("[data-map-focus-cat]");
    if (mapFocusCat) {
      var catId = mapFocusCat.getAttribute("data-map-focus-cat");
      state.mapCats[catId] = !state.mapCats[catId];
      mapFocusCat.setAttribute("aria-pressed", state.mapCats[catId] ? "true" : "false");
      var sw = document.querySelector('[data-map-cat-toggle="' + catId + '"]');
      if (sw) sw.checked = state.mapCats[catId];
      refreshPublicMapInPlace();
      return;
    }

    var mapUrg = target.closest("[data-map-urgency]");
    if (mapUrg) {
      state.mapUrgencyFilter = mapUrg.getAttribute("data-map-urgency");
      document.querySelectorAll("[data-map-urgency]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-map-urgency") === state.mapUrgencyFilter ? "true" : "false");
      });
      refreshPublicMapInPlace();
      return;
    }

    var mapAct = target.closest("[data-map-action]");
    if (mapAct) {
      var mAct = mapAct.getAttribute("data-map-action");
      if (mAct === "close-card") {
        state.mapCardOpen = false;
        refreshPublicMapInPlace();
      } else if (mAct === "recenter" && activeMap) {
        activeMap.flyTo([-7.01, 110.426], 12);
      } else if (mAct === "zoom-in" && activeMap) {
        activeMap.zoomIn();
      } else if (mAct === "zoom-out" && activeMap) {
        activeMap.zoomOut();
      } else if (mAct === "toggle-heat") {
        state.mapShowHeatmap = !state.mapShowHeatmap;
        refreshPublicMapInPlace();
      } else if (mAct === "reset") {
        state.mapCats = { jalan: true, rambu: true, drainase: true, lingkungan: true };
        state.reportStatusFilter = "all";
        state.mapUrgencyFilter = "all";
        state.mapShowHeatmap = true;
        renderCurrentView();
      }
      return;
    }

    var mapVote = target.closest("[data-map-vote]");
    if (mapVote) {
      if (!can("voteProposal")) return;
      var vrep = findReport(mapVote.getAttribute("data-map-vote"));
      if (vrep) {
        vrep.voted = !vrep.voted;
        vrep.supports += vrep.voted ? 1 : -1;
        refreshPublicMapInPlace();
      }
      return;
    }

    var presetLoc = target.closest("[data-preset-loc]");
    if (presetLoc) {
      var parts = presetLoc.getAttribute("data-preset-loc").split(",");
      updatePickerCoords(Number(parts[0]), Number(parts[1]), true);
      var distSel = document.getElementById("rep-district");
      var addrIn = document.getElementById("rep-address");
      if (distSel && parts[2]) distSel.value = parts[2];
      if (addrIn && parts[3]) addrIn.value = parts[3];
      return;
    }

    var pLayerBtn = target.closest("[data-picker-layer]");
    if (pLayerBtn) {
      state.pickerLayer = pLayerBtn.getAttribute("data-picker-layer");
      document.querySelectorAll("[data-picker-layer]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-picker-layer") === state.pickerLayer ? "true" : "false");
      });
      if (activeMap && activeTileLayer && window.L) {
        activeMap.removeLayer(activeTileLayer);
        activeTileLayer = window.L.tileLayer(tileLayerUrl(state.pickerLayer), { maxZoom: 19 }).addTo(activeMap);
      }
      return;
    }

    var dLayerBtn = target.closest("[data-detail-layer]");
    if (dLayerBtn) {
      state.detailLayer = dLayerBtn.getAttribute("data-detail-layer");
      document.querySelectorAll("[data-detail-layer]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-detail-layer") === state.detailLayer ? "true" : "false");
      });
      if (activeMap && activeTileLayer && window.L) {
        activeMap.removeLayer(activeTileLayer);
        activeTileLayer = window.L.tileLayer(tileLayerUrl(state.detailLayer), { maxZoom: 19 }).addTo(activeMap);
      }
      return;
    }

    var actFilt = target.closest("[data-activity-filter]");
    if (actFilt) {
      state.activityFilter = actFilt.getAttribute("data-activity-filter");
      renderCurrentView();
      return;
    }

    var readN = target.closest("[data-read-notif]");
    if (readN) {
      var nid = readN.getAttribute("data-read-notif");
      state.notifications.forEach(function (n) {
        if (n.id === nid) n.unread = false;
      });
      renderCurrentView();
      return;
    }

    var voteProp = target.closest("[data-vote-proposal]");
    if (voteProp) {
      if (!can("voteProposal")) return;
      var p = findProposal(voteProp.getAttribute("data-vote-proposal"));
      if (p) {
        p.voted = !p.voted;
        p.supports += p.voted ? 1 : -1;
        renderCurrentView();
      }
      return;
    }

    var cycleProp = target.closest("[data-cycle-proposal-status]");
    if (cycleProp) {
      if (!can("verifyReportStatus")) return;
      var cp = findProposal(cycleProp.getAttribute("data-cycle-proposal-status"));
      if (cp) {
        var order = ["Terbuka", "Dalam Tinjauan Mitra", "Masuk Musrenbang", "Terjadwal"];
        var nextIdx = (order.indexOf(cp.status) + 1) % order.length;
        cp.status = order[nextIdx];
        logRbac("Moderasi status usulan '" + cp.title.slice(0, 32) + "' -> " + cp.status, "Diizinkan");
        state.bannerMsg = "Status usulan diperbarui menjadi " + cp.status + ".";
        renderCurrentView();
      }
      return;
    }

    var openDisc = target.closest("[data-open-discussion]");
    if (openDisc) {
      state.activeProposalId = openDisc.getAttribute("data-open-discussion");
      navigate("voice/discussions", true);
      return;
    }

    var selProp = target.closest("[data-select-proposal]");
    if (selProp) {
      state.activeProposalId = selProp.getAttribute("data-select-proposal");
      renderCurrentView();
      return;
    }

    var togCom = target.closest("[data-toggle-community]");
    if (togCom) {
      if (!can("joinVolunteer")) return;
      var cid = togCom.getAttribute("data-toggle-community");
      state.communities.forEach(function (c) {
        if (c.id === cid) {
          c.joined = !c.joined;
          c.members += c.joined ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var verCom = target.closest("[data-verify-community]");
    if (verCom) {
      if (!can("manageCampaigns")) return;
      var vcid = verCom.getAttribute("data-verify-community");
      state.communities.forEach(function (c) {
        if (c.id === vcid) {
          c.verified = c.verified === false ? true : false;
          logRbac((c.verified ? "Verifikasi" : "Tangguhkan") + " komunitas " + c.name, "Diizinkan");
          state.bannerMsg = "Status komunitas " + c.name + " diperbarui menjadi " + (c.verified ? "Terverifikasi" : "Ditangguhkan") + ".";
        }
      });
      renderCurrentView();
      return;
    }

    var likeFeed = target.closest("[data-like-feed]");
    if (likeFeed) {
      var fid = likeFeed.getAttribute("data-like-feed");
      state.communityFeed.forEach(function (f) {
        if (f.id === fid) {
          f.liked = !f.liked;
          f.likes += f.liked ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var rsvpEv = target.closest("[data-rsvp-event]");
    if (rsvpEv) {
      if (!can("joinVolunteer")) return;
      var eid = rsvpEv.getAttribute("data-rsvp-event");
      state.events.forEach(function (ev) {
        if (ev.id === eid && (!ev.closed || ev.rsvp)) {
          ev.rsvp = !ev.rsvp;
          ev.registered += ev.rsvp ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var togEvSt = target.closest("[data-toggle-event-status]");
    if (togEvSt) {
      if (!can("manageCampaigns")) return;
      var teid = togEvSt.getAttribute("data-toggle-event-status");
      state.events.forEach(function (ev) {
        if (ev.id === teid) {
          ev.closed = !ev.closed;
          logRbac((ev.closed ? "Tutup" : "Buka") + " RSVP agenda " + ev.title, "Diizinkan");
          state.bannerMsg = "Pendaftaran agenda '" + ev.title + "' kini " + (ev.closed ? "ditutup." : "dibuka kembali.");
        }
      });
      renderCurrentView();
      return;
    }

    var supCmp = target.closest("[data-support-campaign]");
    if (supCmp) {
      if (!can("voteProposal")) return;
      var cmpId = supCmp.getAttribute("data-support-campaign");
      state.campaigns.forEach(function (c) {
        if (c.id === cmpId && (!c.closed || c.supported)) {
          c.supported = !c.supported;
          c.current += c.supported ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var togCmpSt = target.closest("[data-toggle-campaign-status]");
    if (togCmpSt) {
      if (!can("manageCampaigns")) return;
      var tcid = togCmpSt.getAttribute("data-toggle-campaign-status");
      state.campaigns.forEach(function (c) {
        if (c.id === tcid) {
          c.closed = !c.closed;
          logRbac((c.closed ? "Arsipkan" : "Aktifkan") + " kampanye " + c.title, "Diizinkan");
          state.bannerMsg = "Kampanye '" + c.title + "' kini " + (c.closed ? "diarsipkan." : "aktif kembali.");
        }
      });
      renderCurrentView();
      return;
    }

    var togVol = target.closest("[data-toggle-volunteer]");
    if (togVol) {
      if (!can("joinVolunteer")) return;
      var aid = togVol.getAttribute("data-toggle-volunteer");
      state.activities.forEach(function (a) {
        if (a.id === aid && (!a.closed || a.joined)) {
          a.joined = !a.joined;
          a.registered += a.joined ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var togVolOpen = target.closest("[data-toggle-vol-open]");
    if (togVolOpen) {
      if (!can("manageCampaigns")) return;
      var vaid = togVolOpen.getAttribute("data-toggle-vol-open");
      state.activities.forEach(function (a) {
        if (a.id === vaid) {
          a.closed = !a.closed;
          logRbac((a.closed ? "Tutup" : "Buka") + " pendaftaran relawan " + a.title, "Diizinkan");
          state.bannerMsg = "Shift relawan '" + a.title + "' kini " + (a.closed ? "ditutup." : "dibuka kembali.");
        }
      });
      renderCurrentView();
      return;
    }

    var openCreateBtn = target.closest("[data-open-create-modal]");
    if (openCreateBtn) {
      openCreateModal(openCreateBtn.getAttribute("data-open-create-modal"));
      return;
    }

    var advSrvBtn = target.closest("[data-advance-service-ticket]");
    if (advSrvBtn) {
      if (!can("verifyReportStatus")) return;
      var sp = advSrvBtn.getAttribute("data-advance-service-ticket").split(":");
      var svcItem = findService(sp[0]);
      var stObj = svcItem && svcItem.statusItems[Number(sp[1])];
      if (stObj && stObj.state !== "Selesai") {
        stObj.state = stObj.state === "Diproses" ? "Selesai" : "Diproses";
        logRbac("Verifikasi antrean layanan " + stObj.code + " -> " + stObj.state, "Diizinkan");
        state.bannerMsg = "Status permohonan " + stObj.code + " diperbarui menjadi " + stObj.state + ".";
        renderCurrentView();
      }
      return;
    }

    var advPrjBtn = target.closest("[data-advance-project]");
    if (advPrjBtn) {
      if (!can("exportAudit")) return;
      var pCode = advPrjBtn.getAttribute("data-advance-project");
      state.publicProjects.forEach(function (prj) {
        if (prj.code === pCode && prj.progress < 100) {
          prj.progress = Math.min(100, prj.progress + 10);
          prj.updated = "Baru saja";
          if (prj.progress >= 100) {
            prj.status = "Selesai";
            prj.tone = "success";
          } else {
            prj.status = "Berjalan";
            prj.tone = "info";
          }
          state.auditLogs.unshift({
            code: prj.code,
            reportId: state.reports[0] ? state.reports[0].id : "rep-1",
            title: prj.name,
            status: prj.status,
            tone: prj.tone,
            actor: currentRole().name + " (" + currentRole().title + ")",
            note: "Pembaruan progres fisik lapangan menjadi " + prj.progress + "%.",
            time: "Baru saja",
          });
          logRbac("Update progres proyek " + prj.code + " -> " + prj.progress + "%", "Diizinkan");
          state.bannerMsg = "Progres proyek " + prj.code + " diperbarui menjadi " + prj.progress + "%.";
        }
      });
      renderCurrentView();
      return;
    }

    var expCsvBtn = target.closest("[data-export-csv]");
    if (expCsvBtn) {
      exportCsvReport(expCsvBtn.getAttribute("data-export-csv"));
      return;
    }

    var fDist = target.closest("[data-filter-district]");
    if (fDist) {
      state.reportDistrictFilter = fDist.getAttribute("data-filter-district");
      state.reportStatusFilter = "all";
      navigate("report/explore", true);
      return;
    }
  });

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "service-search-input" || t.id === "report-explore-search" || t.id === "global-search-input") {
      state.searchQuery = t.value;
      if (globalSearchInput && t !== globalSearchInput) {
        globalSearchInput.value = t.value;
      }
      if (state.route === "dashboard/overview" || state.route === "explore/services" || state.route === "report/explore" || state.route === "explore/map") {
        renderCurrentView();
      }
      return;
    }

    if (t.id === "hecaton-period-range") {
      state.hecatonPeriodDays = Number(t.value) || 30;
      renderCurrentView();
      return;
    }

    if (t.id === "impact-range") {
      state.compareSplit = Number(t.value);
      var stage = document.getElementById("compare-stage");
      var pct = document.getElementById("impact-split-pct");
      if (stage) stage.style.setProperty("--split", state.compareSplit + "%");
      if (pct) pct.textContent = state.compareSplit + "%";
      return;
    }

    if (t.hasAttribute && t.hasAttribute("aria-invalid")) {
      syncFieldAria(t, false);
    }
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute("data-map-cat-toggle")) {
      var cid = t.getAttribute("data-map-cat-toggle");
      state.mapCats[cid] = t.checked;
      var row = document.querySelector('[data-map-focus-cat="' + cid + '"]');
      if (row) row.setAttribute("aria-pressed", t.checked ? "true" : "false");
      refreshPublicMapInPlace();
      return;
    }
    if (t.id === "rep-district" && state.route === "report/create") {
      var distCenters = {
        "Semarang Tengah": [-6.9889, 110.4158],
        Tembalang: [-7.0568, 110.4402],
        Pedurungan: [-6.9935, 110.4596],
        Banyumanik: [-7.0498, 110.4152],
      };
      var dc = distCenters[t.value];
      if (dc) updatePickerCoords(dc[0], dc[1], true);
    }
    if (t.id === "rep-file-input") {
      var fname = t.files && t.files[0] ? t.files[0].name : "";
      state.uploadedFileName = fname;
      var stEl = document.getElementById("upload-file-status");
      if (stEl) stEl.textContent = fname ? "Terlampir: " + fname : "Belum ada file dipilih (JPG/PNG)";
      return;
    }
    if (t.hasAttribute && t.hasAttribute("data-rbac-toggle")) {
      var parts = t.getAttribute("data-rbac-toggle").split(":");
      var rKey = parts[0];
      var cKey = parts[1];
      if (state.rbacMatrix[rKey]) {
        state.rbacMatrix[rKey][cKey] = t.checked;
        logRbac("Ubah izin " + cKey + " untuk peran " + rKey + " -> " + (t.checked ? "Aktif" : "Nonaktif"), "Diizinkan");
        updateNavStates();
        renderCurrentView();
      }
      return;
    }
    if (t.id === "login-role-select") {
      state.loginRoleIndex = Number(t.value) || 0;
      var emailField = document.getElementById("login-email");
      if (emailField && D.roles[state.loginRoleIndex]) {
        emailField.value = D.roles[state.loginRoleIndex].email;
      }
      return;
    }
    if (t.id === "report-category-select") {
      state.reportCategoryFilter = t.value;
      renderCurrentView();
      return;
    }
    if (t.id === "report-district-select") {
      state.reportDistrictFilter = t.value;
      renderCurrentView();
      return;
    }
    if (t.id === "report-detail-switcher") {
      state.selectedReportId = t.value;
      renderCurrentView();
      return;
    }
    if (t.id === "sec-2fa-toggle") {
      state.profile.security.twoFactor = t.checked;
      state.bannerMsg = t.checked ? "Verifikasi dua langkah diaktifkan." : "Verifikasi dua langkah dinonaktifkan.";
      renderCurrentView();
      return;
    }
    syncFieldAria(t, true);
  });

  document.addEventListener(
    "blur",
    function (e) {
      syncFieldAria(e.target, true);
    },
    true
  );

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.getAttribute("method") === "dialog") return;
    e.preventDefault();

    if (form.id === "global-search-form") {
      if (state.route !== "report/explore" && state.route !== "explore/services" && state.route !== "dashboard/overview") {
        navigate("report/explore", false);
      } else {
        renderCurrentView();
      }
      return;
    }

    if (typeof form.checkValidity === "function" && !form.checkValidity()) {
      var firstInvalid = null;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (el.matches && el.matches("input, select, textarea") && !el.validity.valid) {
          el.classList.add("user-invalid-fallback");
          el.setAttribute("aria-invalid", "true");
          linkError(el, true);
          if (!firstInvalid) firstInvalid = el;
        }
      });
      if (firstInvalid) {
        firstInvalid.focus();
        var errNode = document.getElementById(firstInvalid.dataset.error || "");
        if (errNode) announce(errNode.textContent);
      }
      return;
    }

    var fd = new FormData(form);

    if (form.id === "login-form") {
      state.roleIndex = Number(fd.get("roleIndex")) || 0;
      state.loginRoleIndex = state.roleIndex;
      syncProfileWithRole();
      logRbac("Autentikasi berhasil lewat formulir login", "Diizinkan");
      state.bannerMsg = "Selamat datang, " + currentRole().name + " (" + currentRole().title + ").";
      navigate("dashboard/overview", true);
      return;
    }

    if (form.id === "service-apply-form") {
      var svcObj = findService(form.getAttribute("data-apply-service"));
      if (svcObj) {
        var ticketCode = "SRV-2027-0" + (101 + svcObj.statusItems.length);
        svcObj.statusItems.unshift({
          code: ticketCode,
          label: String(fd.get("applicant")).trim() + " · " + String(fd.get("note")).trim(),
          state: "Diajukan",
        });
        logRbac("Pengajuan layanan " + svcObj.title + " (" + ticketCode + ")", "Diizinkan");
        state.bannerMsg = "Permohonan layanan " + ticketCode + " berhasil diajukan ke " + svcObj.agency + ".";
        renderCurrentView();
      }
      return;
    }

    if (form.id === "dispo-status-form") {
      var dRep = findReport(form.getAttribute("data-dispo-report"));
      if (dRep && can("verifyReportStatus")) {
        var newSt = String(fd.get("status"));
        var noteStr = String(fd.get("note")).trim();
        dRep.status = newSt;
        dRep.statusTone = newSt === "Selesai" ? "success" : newSt === "Diteruskan" ? "warn" : "info";
        dRep.timeline.unshift({
          time: "Baru saja",
          actor: currentRole().name + " (" + currentRole().title + ")",
          note: "Status diubah ke " + newSt + ": " + noteStr,
        });
        logRbac("Disposisi " + dRep.code + " -> " + newSt, "Diizinkan");
        state.bannerMsg = "Status resmi " + dRep.code + " diperbarui menjadi " + newSt + ".";
        renderCurrentView();
      }
      return;
    }

    if (form.id === "create-report-form") {
      var num = state.reports.length + 3;
      var newId = "rep-" + Date.now();
      var code = "CVR-2027-00" + (num < 10 ? "0" + num : num);
      var urg = String(fd.get("urgency") || "Tinggi");
      var dist = String(fd.get("district") || "Tembalang");
      var catStr = String(fd.get("category") || "Infrastruktur & PJU");
      var mapCatVal =
        catStr.indexOf("PJU") !== -1
          ? "jalan"
          : catStr.indexOf("Rambu") !== -1
            ? "rambu"
            : catStr.indexOf("Drainase") !== -1
              ? "drainase"
              : "lingkungan";

      state.reports.unshift({
        id: newId,
        code: code,
        title: String(fd.get("title")),
        address: String(fd.get("address")),
        district: dist,
        category: catStr,
        mapCat: mapCatVal,
        status: "Terverifikasi",
        statusTone: "info",
        urgency: urg,
        urgencyTone: urg === "Kritis" ? "danger" : urg === "Tinggi" ? "warn" : "neutral",
        supports: 1,
        photos: state.uploadedFileName ? 1 : 0,
        voted: true,
        mine: true,
        date: "Hari ini",
        daysAgo: 0,
        timeLabel: "03/12/2026 Baru saja",
        actionability: urg === "Kritis" ? "Kewenangan Instansi" : "Aksi Komunitas",
        description: String(fd.get("description")),
        lat: state.pickerLat,
        lng: state.pickerLng,
        heatWeight: 0.9,
        mapX: 50,
        mapY: 50,
        timeline: [
          { time: "Baru saja", actor: state.profile.name, note: "Laporan dibuat beserta koordinat peta (" + state.pickerLat + ", " + state.pickerLng + ")." },
        ],
        comments: [],
      });
      state.uploadedFileName = "";
      state.selectedReportId = newId;
      state.mapCardOpen = true;
      state.bannerMsg = "Laporan " + code + " berhasil ditambahkan ke daftar dan peta Semarang.";
      navigate("report/details", true);
      return;
    }

    if (form.id === "modal-create-campaign" && can("manageCampaigns")) {
      var cTitle = String(fd.get("title")).trim();
      state.campaigns.unshift({
        id: "cmp-" + Date.now(),
        linkedCode: "CVR-2027-00" + (10 + state.campaigns.length),
        district: String(fd.get("district") || "Tembalang"),
        title: cTitle,
        summary: String(fd.get("summary")).trim(),
        owner: currentRole().name + " (" + currentRole().title + ")",
        current: 1,
        target: Number(fd.get("target")) || 40,
        unit: "dukungan warga",
        photo: "assets/img/prop-green.jpg",
        supported: false,
      });
      dialog.close();
      logRbac("Buat kampanye baru '" + cTitle + "'", "Diizinkan");
      state.bannerMsg = "Kampanye baru '" + cTitle + "' berhasil diterbitkan.";
      renderCurrentView();
      return;
    }

    if (form.id === "modal-create-volunteer" && can("manageCampaigns")) {
      var vTitle = String(fd.get("title")).trim();
      state.activities.unshift({
        id: "act-" + Date.now(),
        org: currentRole().title + " · " + currentRole().name,
        badge: "Shift Baru",
        title: vTitle,
        description: String(fd.get("description")).trim(),
        schedule: String(fd.get("schedule")).trim(),
        location: String(fd.get("location")).trim(),
        linkedCode: "CVR-2027-0012",
        registered: 0,
        quota: Number(fd.get("quota")) || 25,
        hours: 3,
        joined: false,
      });
      dialog.close();
      logRbac("Buka shift relawan '" + vTitle + "'", "Diizinkan");
      state.bannerMsg = "Shift relawan '" + vTitle + "' berhasil dibuka untuk pendaftaran warga.";
      renderCurrentView();
      return;
    }

    if (form.id === "modal-create-event" && can("manageCampaigns")) {
      var eTitle = String(fd.get("title")).trim();
      state.events.unshift({
        id: "ev-" + Date.now(),
        org: currentRole().title + " · " + currentRole().name,
        title: eTitle,
        date: String(fd.get("date")).trim(),
        location: String(fd.get("location")).trim(),
        registered: 0,
        quota: Number(fd.get("quota")) || 50,
        rsvp: false,
      });
      dialog.close();
      logRbac("Buat agenda komunitas '" + eTitle + "'", "Diizinkan");
      state.bannerMsg = "Agenda komunitas '" + eTitle + "' berhasil dipublikasikan.";
      renderCurrentView();
      return;
    }

    if (form.hasAttribute("data-report-comment-form")) {
      var rTarget = findReport(form.getAttribute("data-report-comment-form"));
      rTarget.comments.push({
        author: currentRole().name,
        official: can("verifyReportStatus"),
        text: String(fd.get("body")).trim(),
      });
      renderCurrentView();
      return;
    }

    if (form.id === "create-proposal-form") {
      var pId = "prop-" + Date.now();
      state.proposals.unshift({
        id: pId,
        code: "#0" + (state.proposals.length + 1) + " Usulan Baru",
        category: String(fd.get("category")),
        title: String(fd.get("title")),
        location: String(fd.get("location")),
        author: state.profile.name,
        date: "Hari ini",
        status: "Terbuka",
        supports: 1,
        targetSupports: 30,
        voted: true,
        tags: ["usulan-warga"],
        sdgCode: "SDG 11",
        sdgColor: "#fd9d24",
        photo: "assets/img/prop-community.jpg",
        thumbBg: "#eff6ff",
        thumbIcon: "megaphone",
        solution: String(fd.get("solution")),
        comments: [],
      });
      state.bannerMsg = "Usulan baru berhasil dipublikasikan di CIVORA Voice.";
      navigate("voice/explore", true);
      return;
    }

    if (form.hasAttribute("data-voice-comment-form")) {
      var pTarget = findProposal(form.getAttribute("data-voice-comment-form"));
      pTarget.comments.push({
        author: currentRole().name,
        official: can("verifyReportStatus"),
        text: String(fd.get("body")).trim(),
      });
      renderCurrentView();
      return;
    }

    if (form.id === "feed-post-form") {
      state.communityFeed.unshift({
        id: "feed-" + Date.now(),
        author: state.profile.name,
        org: currentRole().title,
        time: "Baru saja",
        text: String(fd.get("text")).trim(),
        likes: 1,
        liked: true,
      });
      renderCurrentView();
      return;
    }

    if (form.id === "profile-form") {
      state.profile.name = String(fd.get("name")).trim();
      state.profile.email = String(fd.get("email")).trim();
      state.profile.district = String(fd.get("district"));
      state.profile.bio = String(fd.get("bio") || "").trim();
      state.bannerMsg = "Profil akun warga berhasil diperbarui.";
      renderCurrentView();
      return;
    }

    if (form.id === "prefs-form") {
      state.profile.preferences.emailAlerts = form.elements.emailAlerts.checked;
      state.profile.preferences.mapDigest = form.elements.mapDigest.checked;
      state.profile.preferences.compactDensity = form.elements.compactDensity.checked;
      state.bannerMsg = "Preferensi tampilan dan notifikasi disimpan.";
      renderCurrentView();
      return;
    }

    if (form.id === "security-form") {
      form.reset();
      state.bannerMsg = "Kata sandi simulasi berhasil diperbarui.";
      renderCurrentView();
    }
  });

  // Topbar, Sidebar Drawer, & Dialog Controls
  document.getElementById("menu-open-btn").addEventListener("click", function () {
    setDrawerOpen(true);
  });
  document.getElementById("sidebar-close-btn").addEventListener("click", function () {
    setDrawerOpen(false);
  });
  backdrop.addEventListener("click", function () {
    setDrawerOpen(false);
  });
  document.getElementById("back-overview-btn").addEventListener("click", function () {
    navigate("dashboard/overview", true);
  });
  document.getElementById("quick-create-btn").addEventListener("click", function () {
    navigate("report/create", true);
  });
  document.getElementById("landing-sidebar-btn").addEventListener("click", function () {
    navigate("landing", true);
  });
  document.getElementById("help-topbar-btn").addEventListener("click", openHelpDialog);
  document.getElementById("help-sidebar-btn").addEventListener("click", openHelpDialog);
  document.getElementById("notif-topbar-btn").addEventListener("click", openNotificationsDialog);
  document.getElementById("profile-topbar-btn").addEventListener("click", function () {
    navigate("settings/profile", true);
  });
  document.getElementById("logout-sidebar-btn").addEventListener("click", function () {
    logRbac("Keluar dari sesi ruang kerja", "Diizinkan");
    navigate("login", true);
  });

  window.addEventListener("hashchange", function () {
    var nextHash = location.hash ? location.hash.slice(1) : "";
    if (nextHash === "settings/rbac") nextHash = "admin/rbac";
    if (nextHash && nextHash !== state.route && (nextHash === "landing" || nextHash === "login" || VIEW_RENDERERS[nextHash])) {
      navigate(nextHash, false);
    }
  });

  // Cross-browser light dismiss fallback for <dialog>
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", function () {
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  });

  // Boot route from hash if matching
  var initialHash = location.hash ? location.hash.slice(1) : "";
  if (initialHash === "settings/rbac") {
    initialHash = "admin/rbac";
  }
  if (initialHash === "landing" || initialHash === "login" || VIEW_RENDERERS[initialHash]) {
    state.route = initialHash;
  } else {
    state.route = "landing";
  }
  renderCurrentView();
})();
