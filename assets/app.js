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
  };

  var state = {
    route: "dashboard/overview",
    roleIndex: 0,
    serviceTab: "masyarakat",
    activeStage: "",
    searchQuery: "",
    reportStatusFilter: "all",
    reportDistrictFilter: "all",
    selectedReportId: "rep-4",
    activityFilter: "all",
    activeProposalId: "prop-1",
    compareSplit: 52,
    bannerMsg: "",
    services: D.services.slice(),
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
      '<section class="hero-banner">' +
      '<div class="hero-main">' +
      '<div class="hero-icon-box">' + iconSvg("grid") + "</div>" +
      '<div class="hero-text">' +
      "<h1>" + esc(title) + "</h1>" +
      "<p>" + esc(subtitle) + "</p>" +
      "</div>" +
      "</div>" +
      '<div class="hero-actions">' +
      '<span class="hero-status-chip">' + esc(chipText) + "</span>" +
      (actionHtml || "") +
      "</div>" +
      "</section>"
    );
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
    items.forEach(function (svc) {
      html +=
        '<article class="service-card">' +
        '<div>' +
        '<div class="card-top">' +
        '<div class="card-icon" style="background:' + esc(svc.iconBg) + ";color:" + esc(svc.iconColor) + ';">' +
        iconSvg(svc.icon) +
        "</div>" +
        '<span class="rating-chip tabular">&#9733; ' + esc(svc.rating) + "</span>" +
        "</div>" +
        '<div class="card-body" style="margin-top:14px;">' +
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
              '</span><span class="badge badge-info">' +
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
        '<div>' +
        '<div class="card-meta-users">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>' +
        '<span class="tabular">' + esc(svc.usersLabel) + "</span>" +
        "</div>" +
        '<div class="card-footer" style="margin-top:10px;">' +
        '<span class="' + badgeClass(svc.trafficTone) + '">' + esc(svc.traffic) + "</span>" +
        '<button type="button" class="btn btn-primary" data-access-service="' + esc(svc.id) + '">Akses &#8599;</button>' +
        "</div>" +
        "</div>" +
        "</article>";
    });
    html += "</section>";
    return html;
  }

  function renderSemarangMapSvg() {
    var html =
      '<div class="map-card">' +
      '<div class="semarang-map" role="region" aria-label="Peta Vektor Kota Semarang">' +
      '<svg viewBox="0 0 640 380" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect width="640" height="380" fill="#EDF2FA"/>' +
      '<path d="M0 78 Q180 96 340 72 T640 84 L640 0 L0 0 Z" fill="#DCE8F8"/>' +
      '<path d="M120 0 L120 380 M280 0 L280 380 M460 0 L460 380 M0 140 L640 140 M0 265 L640 265" stroke="#CBD5E1" stroke-width="1"/>' +
      '<path d="M170 95 C235 155 310 205 390 290 M460 95 C470 175 495 230 530 315" fill="none" stroke="#94A3B8" stroke-width="3" stroke-dasharray="6 6"/>' +
      '<text x="150" y="96" fill="#334155" font-size="13" font-weight="700">Semarang Tengah (Jl. Pandanaran)</text>' +
      '<text x="455" y="112" fill="#334155" font-size="13" font-weight="700">Pedurungan</text>' +
      '<text x="150" y="290" fill="#334155" font-size="13" font-weight="700">Banyumanik (Jl. Setiabudi)</text>' +
      '<text x="390" y="255" fill="#334155" font-size="13" font-weight="700">Tembalang</text>' +
      "</svg>";

    state.reports.forEach(function (rep, idx) {
      var pressed = state.selectedReportId === rep.id;
      html +=
        '<button type="button" class="map-pin tone-' + esc(rep.urgencyTone) + '" data-select-report="' + esc(rep.id) + '" ' +
        'aria-pressed="' + (pressed ? "true" : "false") + '" ' +
        'aria-label="' + esc(rep.code + ": " + rep.title) + '" ' +
        'style="left:' + esc(rep.mapX) + "%;top:" + esc(rep.mapY) + '%;">' +
        (idx + 1) +
        "</button>";
    });

    html +=
      "</div>" +
      '<div class="map-legend">' +
      '<div class="legend-dots">' +
      '<span class="legend-item"><span class="dot" style="background:var(--danger);"></span>Kritis</span>' +
      '<span class="legend-item"><span class="dot" style="background:#d97706;"></span>Tinggi</span>' +
      '<span class="legend-item"><span class="dot" style="background:var(--success);"></span>Selesai</span>' +
      "</div>" +
      '<span class="tabular">' + state.reports.length + " titik koordinat Semarang</span>" +
      "</div>" +
      "</div>";
    return html;
  }

  function filteredReports() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.reports.filter(function (rep) {
      if (state.reportStatusFilter !== "all" && rep.status !== state.reportStatusFilter) return false;
      if (state.reportDistrictFilter !== "all" && rep.district !== state.reportDistrictFilter) return false;
      if (q) {
        var hay = (rep.code + " " + rep.title + " " + rep.address + " " + rep.district).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderReportCard(rep) {
    var selected = state.selectedReportId === rep.id;
    return (
      '<article class="report-item' + (selected ? " is-selected" : "") + '" data-report-card="' + esc(rep.id) + '">' +
      '<div class="report-badges">' +
      '<span class="badge badge-neutral mono">' + esc(rep.code) + "</span>" +
      '<span class="' + badgeClass(rep.statusTone) + '">' + esc(rep.status) + "</span>" +
      '<span class="' + badgeClass(rep.urgencyTone) + '">Urgensi: ' + esc(rep.urgency) + "</span>" +
      '<span class="badge badge-info">' + esc(rep.district) + "</span>" +
      "</div>" +
      "<h3>" + esc(rep.title) + "</h3>" +
      "<p>" + esc(rep.description) + "</p>" +
      '<div class="report-foot">' +
      "<span>" + esc(rep.address) + " · " + esc(rep.date) + "</span>" +
      '<div class="row-actions">' +
      '<button type="button" class="btn ' + (rep.voted ? "btn-primary" : "btn-outline") + '" data-vote-report="' + esc(rep.id) + '">Dukung (' + rep.supports + ")</button>" +
      '<button type="button" class="btn btn-outline" data-open-report="' + esc(rep.id) + '">Report Details</button>' +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  var VIEW_RENDERERS = {
    "dashboard/overview": function () {
      var totalSupports = state.reports.reduce(function (sum, r) {
        return sum + r.supports;
      }, 0);
      var resolvedCount = state.reports.filter(function (r) {
        return r.status === "Selesai";
      }).length;
      return (
        heroBlock(
          "Portal Layanan Digital & Ikhtisar CIVORA",
          "Akses layanan publik, pelaporan wilayah Semarang, dan kolaborasi warga dalam satu pintu terpadu.",
          "Kota Semarang · Pilot Aktif",
          '<button type="button" class="btn btn-primary" data-go="report/create">+ Create Report</button>'
        ) +
        bannerBlock() +
        '<section class="kpi-grid" aria-label="Ringkasan Aktivitas Wilayah Pilot">' +
        '<div class="kpi-card"><div class="kpi-label">Layanan Publik Terhubung</div><div class="kpi-value tabular">' + state.services.length + '</div><div class="kpi-sub">Masyarakat &amp; Administrasi</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Laporan Warga Terverifikasi</div><div class="kpi-value tabular">' + state.reports.length + '</div><div class="kpi-sub">' + resolvedCount + ' tuntas · 1 prioritas kritis</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Dukungan Warga &amp; Voice</div><div class="kpi-value tabular">' + totalSupports + '</div><div class="kpi-sub">Partisipasi 4 kecamatan pilot</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Komunitas &amp; Mitra Aktif</div><div class="kpi-value tabular">' + state.communities.length + '</div><div class="kpi-sub">Tembalang, Pedurungan, Tengah</div></div>' +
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
        '<div class="tab-group" role="tablist" aria-label="Filter riwayat aktivitas">' +
        [
          ["all", "Semua"],
          ["report", "Reports"],
          ["voice", "Voice"],
          ["volunteer", "Volunteer"],
          ["community", "Community"],
        ]
          .map(function (pair) {
            return (
              '<button type="button" class="tab-btn" role="tab" data-activity-filter="' +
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
      var list = filteredReports();
      return (
        heroBlock(
          "Explore Reports",
          "Daftar lengkap laporan warga Kota Semarang beserta tingkat urgensi, kecamatan, dan status penanganan.",
          list.length + " Laporan Ditampilkan",
          '<button type="button" class="btn btn-primary" data-go="report/create">+ Create Report</button>'
        ) +
        '<div class="section-toolbar">' +
        '<div class="tab-group" role="tablist" aria-label="Filter status laporan">' +
        ["all", "Terverifikasi", "Diproses", "Diteruskan", "Selesai"]
          .map(function (st) {
            return (
              '<button type="button" class="tab-btn" role="tab" data-report-status="' +
              st +
              '" aria-selected="' +
              (state.reportStatusFilter === st ? "true" : "false") +
              '">' +
              (st === "all" ? "Semua Status" : st) +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<select id="report-district-select" class="filter-select" aria-label="Filter kecamatan">' +
        '<option value="all">Semua Kecamatan</option>' +
        ["Semarang Tengah", "Tembalang", "Pedurungan", "Banyumanik"]
          .map(function (d) {
            return (
              '<option value="' + esc(d) + '"' + (state.reportDistrictFilter === d ? " selected" : "") + ">" + esc(d) + "</option>"
            );
          })
          .join("") +
        "</select>" +
        "</div>" +
        (list.length === 0
          ? '<div class="empty-box"><h2>Tidak ada laporan yang cocok</h2><p>Reset filter status atau kecamatan untuk menampilkan semua laporan Semarang.</p><button type="button" class="btn btn-primary" data-action="reset-report-filters">Reset Filter</button></div>'
          : '<section class="report-list">' + list.map(renderReportCard).join("") + "</section>")
      );
    },

    "report/create": function () {
      return (
        heroBlock(
          "Create Report",
          "Laporkan kendala fasilitas umum, PJU padam, drainase, atau titik sampah liar di Kota Semarang.",
          "Deteksi Duplikat Radius 400m",
          '<button type="button" class="btn btn-ghost" data-go="explore/map">Lihat Peta Aktif</button>'
        ) +
        bannerBlock() +
        '<div class="form-grid">' +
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
        '<option value="Lingkungan &amp; Kebersihan">Lingkungan &amp; Kebersihan</option>' +
        '<option value="Drainase &amp; Genangan">Drainase &amp; Genangan</option>' +
        '<option value="Ruang Terbuka Hijau">Ruang Terbuka Hijau</option>' +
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
        '<div class="field">' +
        '<label for="rep-desc">Deskripsi Kondisi Lapangan</label>' +
        '<textarea id="rep-desc" name="description" rows="4" required minlength="15" data-error="rep-desc-err" placeholder="Jelaskan kronologi singkat, perkiraan panjang/luas terdampak, dan risiko warga sekitar..."></textarea>' +
        '<div id="rep-desc-err" class="error-msg">Error: Lengkapi deskripsi lapangan minimal 15 karakter.</div>' +
        "</div>" +
        '<div class="row-actions">' +
        '<button type="submit" class="btn btn-primary">Kirim Laporan Pilot</button>' +
        '<button type="reset" class="btn btn-outline">Reset Formulir</button>' +
        "</div>" +
        "</form>" +
        "</section>" +
        '<aside class="card-panel">' +
        '<h2 style="margin:0;font-size:1rem;">Alur Verifikasi Laporan CIVORA</h2>' +
        '<ol class="timeline-list">' +
        '<li class="timeline-item"><strong>1. Pengecekan Duplikat 400m</strong><span class="field-hint">Mencegah penumpukan tiket serupa pada ruas jalan yang sama.</span></li>' +
        '<li class="timeline-item"><strong>2. Penentuan Jalur Solusi</strong><span class="field-hint">Kewenangan Instansi, Aksi Komunitas, atau Kolaborasi Hybrid.</span></li>' +
        '<li class="timeline-item"><strong>3. Penutupan Before/After</strong><span class="field-hint">Laporan ditutup hanya setelah dokumentasi hasil terunggah.</span></li>' +
        "</ol>" +
        "</aside>" +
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
          "Laporan yang pernah Anda kirimkan beserta catatan tindak lanjut resmi terbaru.",
          mine.length + " Laporan Saya",
          '<button type="button" class="btn btn-primary" data-go="report/create">+ Create Report</button>'
        ) +
        (mine.length === 0
          ? '<div class="empty-box"><h2>Belum ada laporan Anda</h2><p>Kirim laporan baru untuk memantau progresnya di sini.</p><button type="button" class="btn btn-primary" data-go="report/create">Create Report</button></div>'
          : '<section class="report-list">' + mine.map(renderReportCard).join("") + "</section>")
      );
    },

    "report/details": function () {
      var rep = findReport(state.selectedReportId);
      return (
        heroBlock(
          "Report Details · " + rep.code,
          rep.title,
          rep.status + " · " + rep.district,
          '<button type="button" class="btn ' +
            (rep.voted ? "btn-outline" : "btn-primary") +
            '" data-vote-report="' +
            esc(rep.id) +
            '">' +
            (rep.voted ? "Didukung (" + rep.supports + ")" : "Dukung Laporan (" + rep.supports + ")") +
            "</button>"
        ) +
        bannerBlock() +
        '<div class="section-toolbar">' +
        '<div class="report-badges">' +
        '<span class="badge badge-neutral mono">' + esc(rep.code) + "</span>" +
        '<span class="' + badgeClass(rep.statusTone) + '">' + esc(rep.status) + "</span>" +
        '<span class="' + badgeClass(rep.urgencyTone) + '">Urgensi: ' + esc(rep.urgency) + "</span>" +
        '<span class="badge badge-info">' + esc(rep.actionability) + "</span>" +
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
        '<h2 style="margin:0;font-size:1.05rem;">Informasi &amp; Kronologi Penanganan</h2>' +
        '<p style="margin:0;color:var(--ink-muted);font-size:0.88rem;">' + esc(rep.description) + "</p>" +
        '<div class="info-kv">' +
        '<div><strong>Lokasi</strong><div>' + esc(rep.address) + "</div></div>" +
        '<div><strong>Kecamatan</strong><div>' + esc(rep.district) + "</div></div>" +
        '<div><strong>Kategori</strong><div>' + esc(rep.category) + "</div></div>" +
        '<div><strong>Tanggal</strong><div>' + esc(rep.date) + "</div></div>" +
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
      return (
        heroBlock(
          "Explore Aspirations",
          "Gagasan peningkatan ruang publik dan infrastruktur warga Kota Semarang.",
          state.proposals.length + " Usulan Terbuka",
          '<button type="button" class="btn btn-primary" data-go="voice/create">+ Create Proposal</button>'
        ) +
        bannerBlock() +
        '<section class="report-list">' +
        state.proposals
          .map(function (p) {
            return (
              '<article class="report-item">' +
              '<div class="report-badges">' +
              '<span class="badge badge-info">' + esc(p.code) + "</span>" +
              '<span class="badge badge-neutral">' + esc(p.category) + "</span>" +
              '<span class="badge badge-success">' + esc(p.status) + "</span>" +
              "</div>" +
              "<h3>" + esc(p.title) + "</h3>" +
              "<p>" + esc(p.solution) + "</p>" +
              '<div class="report-foot">' +
              "<span>" + esc(p.location) + " · Oleh " + esc(p.author) + "</span>" +
              '<div class="row-actions">' +
              '<button type="button" class="btn ' + (p.voted ? "btn-primary" : "btn-outline") + '" data-vote-proposal="' + esc(p.id) + '">Vote (' + p.supports + ")</button>" +
              '<button type="button" class="btn btn-outline" data-open-discussion="' + esc(p.id) + '">Discussions (' + p.comments.length + ")</button>" +
              "</div>" +
              "</div>" +
              "</article>"
            );
          })
          .join("") +
        "</section>"
      );
    },

    "voice/create": function () {
      return (
        heroBlock(
          "Create Proposal",
          "Ajukan gagasan pembangunan lingkungan agar mendapat dukungan warga dan tanggapan mitra Semarang.",
          "Masukan Musyawarah Partisipatif",
          '<button type="button" class="btn btn-ghost" data-go="voice/explore">Explore Aspirations</button>'
        ) +
        '<section class="card-panel" style="max-width:760px;">' +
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
        '<option value="Fasilitas Pendidikan">Fasilitas Pendidikan</option>' +
        "</select>" +
        '<div id="prop-cat-err" class="error-msg">Error: Pilih bidang usulan.</div>' +
        "</div>" +
        '<div class="field">' +
        '<label for="prop-loc">Lokasi Kecamatan / Ruas</label>' +
        '<input id="prop-loc" name="location" type="text" required minlength="5" data-error="prop-loc-err" placeholder="Kec. Tembalang, Semarang">' +
        '<div id="prop-loc-err" class="error-msg">Error: Tulis lokasi sasaran usulan.</div>' +
        "</div>" +
        "</div>" +
        '<div class="field">' +
        '<label for="prop-sol">Usulan Solusi &amp; Dampak Warga</label>' +
        '<textarea id="prop-sol" name="solution" rows="4" required minlength="15" data-error="prop-sol-err" placeholder="Uraikan solusi teknis ringkas serta manfaat bagi masyarakat sekitar..."></textarea>' +
        '<div id="prop-sol-err" class="error-msg">Error: Jelaskan solusi usulan minimal 15 karakter.</div>' +
        "</div>" +
        '<div><button type="submit" class="btn btn-primary">Publikasikan Usulan</button></div>' +
        "</form></section>"
      );
    },

    "voice/voting": function () {
      var totalVotes = state.proposals.reduce(function (sum, p) {
        return sum + p.supports;
      }, 0) || 1;
      var sorted = state.proposals.slice().sort(function (a, b) {
        return b.supports - a.supports;
      });
      return (
        heroBlock(
          "Voting Aspirasi Warga",
          "Peringkat dukungan warga secara real-time untuk menentukan prioritas pembahasan musyawarah.",
          totalVotes + " Total Suara",
          '<button type="button" class="btn btn-primary" data-go="voice/create">+ Create Proposal</button>'
        ) +
        '<section class="card-panel">' +
        '<div class="bar-list">' +
        sorted
          .map(function (p, idx) {
            var pct = Math.round((p.supports / totalVotes) * 100);
            return (
              '<div class="bar-row">' +
              '<div class="bar-meta">' +
              "<span>#" + (idx + 1) + " · " + esc(p.title) + " (" + esc(p.category) + ")</span>" +
              '<span class="tabular">' + p.supports + " suara (" + pct + "%)</span>" +
              "</div>" +
              '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
              '<div style="display:flex;justify-content:flex-end;margin-top:4px;">' +
              '<button type="button" class="btn ' + (p.voted ? "btn-primary" : "btn-outline") + '" data-vote-proposal="' + esc(p.id) + '">' + (p.voted ? "Suara Tercatat" : "Beri Dukungan") + "</button>" +
              "</div>" +
              "</div>"
            );
          })
          .join("") +
        "</div></section>"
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
          '<button type="button" class="btn btn-ghost" data-go="community/mine">My Communities</button>'
        ) +
        '<section class="three-col">' +
        state.communities
          .map(function (c) {
            return (
              '<article class="service-card">' +
              '<div>' +
              '<div class="report-badges"><span class="badge badge-success">Terverifikasi</span><span class="badge badge-info">' + esc(c.district) + "</span></div>" +
              '<h2 class="card-title" style="margin-top:10px;">' + esc(c.name) + "</h2>" +
              '<div class="card-agency" style="margin-top:4px;">' + esc(c.type) + "</div>" +
              '<p class="card-desc" style="margin-top:8px;">' + esc(c.focus) + "</p>" +
              "</div>" +
              '<div class="card-footer">' +
              '<span class="tabular field-hint">' + c.members + " anggota</span>" +
              '<button type="button" class="btn ' + (c.joined ? "btn-outline" : "btn-primary") + '" data-toggle-community="' + esc(c.id) + '">' + (c.joined ? "Tergabung" : "Gabung") + "</button>" +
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
          '<button type="button" class="btn btn-ghost" data-go="action/volunteers">Volunteer Opportunities</button>'
        ) +
        '<section class="three-col">' +
        state.events
          .map(function (ev) {
            var pct = Math.min(100, Math.round((ev.registered / ev.quota) * 100));
            return (
              '<article class="card-panel">' +
              '<span class="card-agency">' + esc(ev.org) + "</span>" +
              '<h2 style="margin:0;font-size:1rem;">' + esc(ev.title) + "</h2>" +
              '<span class="field-hint">' + esc(ev.date) + "</span>" +
              '<span class="field-hint">' + esc(ev.location) + "</span>" +
              '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
              '<div class="card-footer">' +
              '<span class="tabular field-hint">' + ev.registered + " / " + ev.quota + " peserta</span>" +
              '<button type="button" class="btn ' + (ev.rsvp ? "btn-outline" : "btn-primary") + '" data-rsvp-event="' + esc(ev.id) + '">' + (ev.rsvp ? "Batalkan RSVP" : "Daftar Hadir") + "</button>" +
              "</div></article>"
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
          '<button type="button" class="btn btn-ghost" data-go="action/impact">Lihat Before / After</button>'
        ) +
        '<section class="three-col">' +
        state.campaigns
          .map(function (c) {
            var pct = Math.min(100, Math.round((c.current / c.target) * 100));
            return (
              '<article class="card-panel">' +
              '<div class="report-badges"><span class="badge badge-neutral mono">' + esc(c.linkedCode) + '</span><span class="badge badge-info">' + esc(c.district) + "</span></div>" +
              '<h2 style="margin:0;font-size:1rem;">' + esc(c.title) + "</h2>" +
              '<p style="margin:0;font-size:0.83rem;color:var(--ink-muted);">' + esc(c.summary) + "</p>" +
              '<div class="bar-row"><div class="bar-meta"><span class="field-hint">' + esc(c.owner) + '</span><span class="tabular">' + c.current + " / " + c.target + " " + esc(c.unit) + '</span></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div></div>' +
              '<div class="card-footer"><button type="button" class="btn ' + (c.supported ? "btn-outline" : "btn-primary") + '" data-support-campaign="' + esc(c.id) + '">' + (c.supported ? "Didukung" : "Dukung Kampanye") + "</button></div>" +
              "</article>"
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
          "Pas kegiatan relawan aktif di Kota Semarang lengkap dengan lokasi dan sisa kursi.",
          state.activities.length + " Aksi Terbuka",
          '<button type="button" class="btn btn-ghost" data-go="action/my-activities">My Activities</button>'
        ) +
        '<section class="two-col">' +
        state.activities
          .map(function (act) {
            var pct = Math.min(100, Math.round((act.registered / act.quota) * 100));
            return (
              '<article class="card-panel">' +
              '<div class="tab-row"><span class="card-agency">' + esc(act.org) + '</span><span class="badge badge-success">' + esc(act.badge) + "</span></div>" +
              '<h2 style="margin:0;font-size:1.05rem;">' + esc(act.title) + "</h2>" +
              '<p style="margin:0;font-size:0.84rem;color:var(--ink-muted);">' + esc(act.description) + "</p>" +
              '<div class="info-kv"><div><strong>Jadwal</strong><div>' + esc(act.schedule) + '</div></div><div><strong>Lokasi</strong><div>' + esc(act.location) + "</div></div></div>" +
              '<div class="bar-row"><div class="bar-meta"><span>Kursi Relawan (' + esc(act.linkedCode) + ')</span><span class="tabular">' + act.registered + " / " + act.quota + ' relawan</span></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div></div>' +
              '<button type="button" class="btn ' + (act.joined ? "btn-outline" : "btn-primary") + '" data-toggle-volunteer="' + esc(act.id) + '">' + (act.joined ? "Terdaftar (Batalkan)" : "Ikut Relawan") + "</button>" +
              "</article>"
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
        '<svg viewBox="0 0 800 450" preserveAspectRatio="none" width="100%" height="100%" aria-label="Kondisi Taman RW 04 sesudah dibersihkan">' +
        '<rect width="800" height="450" fill="#ECFDF5"/><rect y="285" width="800" height="165" fill="#10B981" opacity="0.28"/><circle cx="170" cy="215" r="52" fill="#047857"/><circle cx="630" cy="210" r="56" fill="#065F46"/><rect x="330" y="255" width="140" height="24" rx="6" fill="#1D4ED8"/><text x="768" y="46" text-anchor="end" font-size="22" font-weight="800" fill="#065F46">SESUDAH AKSI (TERVERIFIKASI)</text></svg></div>' +
        '<div class="compare-layer compare-before">' +
        '<svg viewBox="0 0 800 450" preserveAspectRatio="none" width="100%" height="100%" aria-label="Kondisi Taman RW 04 sebelum aksi">' +
        '<rect width="800" height="450" fill="#F1F5F9"/><rect y="285" width="800" height="165" fill="#94A3B8"/><circle cx="240" cy="330" r="24" fill="#B91C1C"/><circle cx="295" cy="345" r="20" fill="#D97706"/><circle cx="345" cy="336" r="18" fill="#475569"/><text x="32" y="46" font-size="22" font-weight="800" fill="#0F172A">SEBELUM AKSI (CVR-2027-0001)</text></svg></div>' +
        '<div class="compare-divider"><div class="compare-handle" aria-hidden="true">&#8596;</div></div>' +
        "</div>" +
        '<label for="impact-range" class="field-hint">Geser pembanding Before / After (<span id="impact-split-pct" class="tabular">' + state.compareSplit + "%</span>)</label>" +
        '<input id="impact-range" class="compare-range" type="range" min="10" max="90" value="' + state.compareSplit + '">' +
        "</section>"
      );
    },

    "explore/map": function () {
      var list = filteredReports();
      return (
        heroBlock(
          "Public Map · Kota Semarang",
          "Peta sebaran laporan aktif di Semarang Tengah, Tembalang, Pedurungan, dan Banyumanik.",
          state.reports.length + " Pin Koordinat",
          '<button type="button" class="btn btn-primary" data-go="report/create">+ Create Report</button>'
        ) +
        '<div class="section-toolbar">' +
        '<div class="tab-group" role="tablist" aria-label="Filter status peta">' +
        ["all", "Terverifikasi", "Diproses", "Diteruskan", "Selesai"]
          .map(function (st) {
            return (
              '<button type="button" class="tab-btn" role="tab" data-report-status="' +
              st +
              '" aria-selected="' +
              (state.reportStatusFilter === st ? "true" : "false") +
              '">' +
              (st === "all" ? "Semua" : st) +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<button type="button" class="btn btn-outline" data-open-report="' + esc(state.selectedReportId) + '">Buka Report Details Terpilih</button>' +
        "</div>" +
        '<div class="map-split">' +
        renderSemarangMapSvg() +
        '<div class="report-list">' +
        list.map(renderReportCard).join("") +
        "</div></div>"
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
      var rate = Math.round((resolved / state.reports.length) * 100);
      var cats = [
        ["Lingkungan & Kebersihan", 2],
        ["Infrastruktur & PJU", 1],
        ["Ruang Terbuka Hijau", 1],
        ["Drainase & Genangan", 1],
      ];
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
          '<button type="button" class="btn btn-ghost" data-go="transparency/monitoring">Project Monitoring</button>'
        ) +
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
          '<button type="button" class="btn btn-ghost" data-go="transparency/projects">Public Projects</button>'
        ) +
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
      return (
        heroBlock(
          "Account Profile & Role Demo",
          "Kelola informasi akun warga serta uji perubahan sudut pandang antarperan ekosistem CIVORA.",
          currentRole().title,
          ""
        ) +
        bannerBlock() +
        '<div class="two-col">' +
        '<section class="card-panel">' +
        '<h2 style="margin:0;font-size:1.02rem;">Identitas Warga</h2>' +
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
        '<h2 style="margin:0;font-size:1.02rem;">Demo Switch Role (1-Klik)</h2>' +
        '<p class="field-hint" style="margin:0;">Pilih peran di bawah ini untuk melihat identitas aktif pada topbar mockup.</p>' +
        '<div class="stack-lg">' +
        D.roles
          .map(function (r, idx) {
            var active = state.roleIndex === idx;
            return (
              '<button type="button" class="thread-btn" data-pick-role="' + idx + '" aria-pressed="' + (active ? "true" : "false") + '">' +
              "<strong>" + esc(r.name) + " · " + esc(r.title) + "</strong>" +
              '<span class="field-hint">' + esc(r.sub) + "</span>" +
              "</button>"
            );
          })
          .join("") +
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

    var renderer = VIEW_RENDERERS[state.route] || VIEW_RENDERERS["dashboard/overview"];
    viewRoot.innerHTML = renderer();
    state.bannerMsg = "";

    updateNavStates();
    updateHeaderStats();
    initFormAria();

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
    document.querySelectorAll(".nav-group").forEach(function (det) {
      if (det.getAttribute("data-group") === groupName) {
        det.open = true;
      }
    });
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      if (btn.getAttribute("data-route") === state.route) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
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
    if (!VIEW_RENDERERS[route]) route = "dashboard/overview";
    state.route = route;
    if (location.hash.slice(1) !== route) {
      history.replaceState(null, "", "#" + route);
    }
    setDrawerOpen(false);
    renderCurrentView();
    if (focusHeading) {
      var h1 = viewRoot.querySelector("h1");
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

  function openHelpDialog() {
    var html =
      "<p style=\"margin:0;\">Mockup HTML interaktif ini memetakan <strong>9 grup modul &amp; 27 sub-halaman CIVORA</strong> menggunakan tata letak visual Portal Layanan Digital (PEMDI).</p>" +
      "<ul>" +
      "<li>Gunakan sidebar navy di kiri untuk berpindah ke 27 rute aktif.</li>" +
      "<li>Di <strong>Overview</strong> &amp; <strong>Public Services</strong>, klik tahap Community Lifecycle, buka <em>Lihat Status Permohonan</em>, atau klik <strong>Akses</strong>.</li>" +
      "<li>Di <strong>Create Report</strong> &amp; <strong>Create Proposal</strong>, kirim data untuk melihat penambahan tiket baru secara langsung.</li>" +
      "</ul>";
    openDialog("Pusat Bantuan Mockup CIVORA", "Panduan Navigasi & Pengujian", html);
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
      openServiceDialog(accBtn.getAttribute("data-access-service"));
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
        state.searchQuery = "";
        if (globalSearchInput) globalSearchInput.value = "";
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

    var openRep = target.closest("[data-open-report]");
    if (openRep) {
      state.selectedReportId = openRep.getAttribute("data-open-report");
      navigate("report/details", true);
      return;
    }

    var voteRep = target.closest("[data-vote-report]");
    if (voteRep) {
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
      renderCurrentView();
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
      var p = findProposal(voteProp.getAttribute("data-vote-proposal"));
      if (p) {
        p.voted = !p.voted;
        p.supports += p.voted ? 1 : -1;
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
      var eid = rsvpEv.getAttribute("data-rsvp-event");
      state.events.forEach(function (ev) {
        if (ev.id === eid) {
          ev.rsvp = !ev.rsvp;
          ev.registered += ev.rsvp ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var supCmp = target.closest("[data-support-campaign]");
    if (supCmp) {
      var cmpId = supCmp.getAttribute("data-support-campaign");
      state.campaigns.forEach(function (c) {
        if (c.id === cmpId) {
          c.supported = !c.supported;
          c.current += c.supported ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var togVol = target.closest("[data-toggle-volunteer]");
    if (togVol) {
      var aid = togVol.getAttribute("data-toggle-volunteer");
      state.activities.forEach(function (a) {
        if (a.id === aid) {
          a.joined = !a.joined;
          a.registered += a.joined ? 1 : -1;
        }
      });
      renderCurrentView();
      return;
    }

    var fDist = target.closest("[data-filter-district]");
    if (fDist) {
      state.reportDistrictFilter = fDist.getAttribute("data-filter-district");
      state.reportStatusFilter = "all";
      navigate("report/explore", true);
      return;
    }

    var pickRole = target.closest("[data-pick-role]");
    if (pickRole) {
      state.roleIndex = Number(pickRole.getAttribute("data-pick-role")) || 0;
      state.bannerMsg = "Peran aktif diganti ke " + currentRole().title + ".";
      renderCurrentView();
    }
  });

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "service-search-input" || t.id === "global-search-input") {
      state.searchQuery = t.value;
      if (globalSearchInput && t !== globalSearchInput) {
        globalSearchInput.value = t.value;
      }
      if (state.route === "dashboard/overview" || state.route === "explore/services" || state.route === "report/explore" || state.route === "explore/map") {
        renderCurrentView();
      }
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

    if (form.id === "create-report-form") {
      var num = state.reports.length + 3;
      var newId = "rep-" + Date.now();
      var code = "CVR-2027-000" + num;
      var urg = String(fd.get("urgency") || "Tinggi");
      var dist = String(fd.get("district") || "Tembalang");
      var coords = {
        "Semarang Tengah": [36, 36],
        Tembalang: [64, 72],
        Pedurungan: [74, 42],
        Banyumanik: [42, 68],
      }[dist] || [52, 52];

      state.reports.unshift({
        id: newId,
        code: code,
        title: String(fd.get("title")),
        address: String(fd.get("address")),
        district: dist,
        category: String(fd.get("category")),
        status: "Terverifikasi",
        statusTone: "info",
        urgency: urg,
        urgencyTone: urg === "Kritis" ? "danger" : urg === "Tinggi" ? "warn" : "neutral",
        supports: 1,
        voted: true,
        mine: true,
        date: "Hari ini",
        actionability: urg === "Kritis" ? "Kewenangan Instansi" : "Aksi Komunitas",
        description: String(fd.get("description")),
        mapX: coords[0],
        mapY: coords[1],
        timeline: [
          { time: "Baru saja", actor: state.profile.name, note: "Laporan dibuat melalui formulir CIVORA mockup." },
        ],
        comments: [],
      });
      state.selectedReportId = newId;
      state.bannerMsg = "Laporan " + code + " berhasil ditambahkan ke daftar dan peta Semarang.";
      navigate("report/details", true);
      return;
    }

    if (form.hasAttribute("data-report-comment-form")) {
      var rTarget = findReport(form.getAttribute("data-report-comment-form"));
      rTarget.comments.push({
        author: state.profile.name,
        official: false,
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
        voted: true,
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
        author: state.profile.name,
        official: false,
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
  document.getElementById("help-topbar-btn").addEventListener("click", openHelpDialog);
  document.getElementById("help-sidebar-btn").addEventListener("click", openHelpDialog);
  document.getElementById("notif-topbar-btn").addEventListener("click", openNotificationsDialog);
  document.getElementById("profile-topbar-btn").addEventListener("click", function () {
    navigate("settings/profile", true);
  });
  document.getElementById("role-sidebar-btn").addEventListener("click", function () {
    state.roleIndex = (state.roleIndex + 1) % D.roles.length;
    state.bannerMsg = "Peran aktif berpindah ke " + currentRole().title + ".";
    renderCurrentView();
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
  if (VIEW_RENDERERS[initialHash]) {
    state.route = initialHash;
  }
  renderCurrentView();
})();
