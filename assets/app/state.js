"use strict";
/* ==========================================================================
   CIVORA Portal Application — Proportional Civic Ledger & Geospatial Triage
   8-Status Lifecycle, Strict Role SoD, FixMyStreet Spatial UX, WCAG 2.2 AA
   ========================================================================== */


  const DATA = window.CIVORA_DATA;
  const STATE_KEY = "civora_mockup_state_v8";
  const DRAFT_KEY = "civora_report_draft_v7";
  const SEMARANG_CENTER = [-7.0051, 110.4381];

  const LANDMARKS = [
    { label: "Simpang Lima", lat: -6.9904, lng: 110.4229, district: "Kec. Semarang Tengah", kelurahan: "Karangkidul", address: "Kawasan Simpang Lima, Kel. Karangkidul, Kec. Semarang Tengah" },
    { label: "Jl. Pandanaran", lat: -6.9862, lng: 110.4158, district: "Kec. Semarang Tengah", kelurahan: "Pekunden", address: "Koridor Jl. Pandanaran, Kel. Pekunden, Kec. Semarang Tengah" },
    { label: "Tembalang", lat: -7.0548, lng: 110.4392, district: "Kec. Tembalang", kelurahan: "Tembalang", address: "Kawasan Kampus & Permukiman, Kel. Tembalang, Kec. Tembalang" },
    { label: "Pedurungan", lat: -6.9938, lng: 110.4615, district: "Kec. Pedurungan", kelurahan: "Tlogosari Kulon", address: "Tlogosari Kulon, Kec. Pedurungan" }
  ];

  function getKelurahanList(district) {
    if (!district || district === "all") return [];
    return (DATA.SEMARANG_WILAYAH && DATA.SEMARANG_WILAYAH[district]) ? DATA.SEMARANG_WILAYAH[district] : [];
  }

  let activeMaps = [];
  let state = loadState();

  const ui = {
    sheetExpanded: false,
    selectedReportId: null,
    motionPaused: false,
    mapLayer: "standard",
    mapDisplayMode: "pins", // legacy mirror
    mapShowPins: true,
    mapShowHeat: false,
    mapLayersOpen: false,
    directoryMode: "table", // "table" | "gallery"
    mapFilters: { q: "", category: "all", status: "all", urgency: "all", district: "all", kelurahan: "all" },
    serviceFilters: { q: "", type: "all" },
    discussionDistrict: "all",
    akunTab: "default",
    petugasSelectedId: null,
    pendingActionAfterOtp: null
  };

  /* ---------- State & Draft Persistence ---------- */
  function createInitialState() {
    return {
      currentRole: "guest",
      reports: JSON.parse(JSON.stringify(DATA.REPORTS)),
      discussions: JSON.parse(JSON.stringify(DATA.DISCUSSIONS)),
      events: JSON.parse(JSON.stringify(DATA.COMMUNITY_EVENTS)),
      communities: JSON.parse(JSON.stringify(DATA.COMMUNITIES)),
      campaigns: JSON.parse(JSON.stringify(DATA.CAMPAIGNS)),
      serviceTickets: JSON.parse(JSON.stringify(DATA.INITIAL_SERVICE_TICKETS)),
      auditLog: JSON.parse(JSON.stringify(DATA.INITIAL_AUDIT_LOG)),
      rbacMatrix: JSON.parse(JSON.stringify(DATA.RBAC_MATRIX)),
      followedIds: ["CVR-001", "CVR-003"],
      supportedDiscussionIds: ["MSW-01"],
      joinedEventIds: [],
      joinedCommunityIds: ["COM-01"],
      joinedCampaignIds: [],
      notifications: [
        {
          id: "n-1",
          at: "2026-12-09 15:40",
          text: "Laporan CVR-001 ditandai Tuntas disertai foto bukti terbuka.",
          link: "#laporan/CVR-001",
          read: false
        },
        {
          id: "n-2",
          at: "2026-12-08 11:30",
          text: "Laporan CVR-007 digabung ke laporan induk CVR-003.",
          link: "#laporan/CVR-007",
          read: false
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.reports)) return createInitialState();
      if (!Array.isArray(parsed.rbacMatrix) || parsed.rbacMatrix.length !== DATA.RBAC_MATRIX.length || !parsed.rbacMatrix[0]?.key) {
        parsed.rbacMatrix = JSON.parse(JSON.stringify(DATA.RBAC_MATRIX));
      }
      return parsed;
    } catch (_) {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && (parsed.description || parsed.title) ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function saveDraft(draft) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (_) {}
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (_) {}
  }

  function getUser() {
    return DATA.ROLES[state.currentRole] || DATA.ROLES.guest;
  }

  function getRbacMatrix() {
    if (!Array.isArray(state.rbacMatrix) || !state.rbacMatrix.length) {
      state.rbacMatrix = JSON.parse(JSON.stringify(DATA.RBAC_MATRIX));
    }
    return state.rbacMatrix;
  }

  function getRbacValue(role, key) {
    const row = getRbacMatrix().find((r) => r.key === key);
    return row ? (row[role] || "Tidak") : "Tidak";
  }

  function canRoleByRbac(role, key) {
    const val = getRbacValue(role, key);
    return val !== "Tidak" && val !== "OTP";
  }

  function nowLabel() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function addAudit(action) {
    const u = getUser();
    state.auditLog.unshift({ at: nowLabel(), actor: `${u.name} (${u.shortRole})`, action });
  }

  function addNotification(text, link, tab) {
    state.notifications = state.notifications || [];
    state.notifications.unshift({
      id: "n-" + Date.now() + "-" + Math.floor(Math.random() * 100),
      at: nowLabel(),
      text,
      link: link || "#dashboard",
      tab: tab || null,
      read: false
    });
  }

  /* ---------- Formatting & Accessible UI Helpers ---------- */
