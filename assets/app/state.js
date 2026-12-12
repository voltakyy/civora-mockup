"use strict";
/* ==========================================================================
   CIVORA Portal Application — Proportional Civic Ledger & Geospatial Triage
   8-Status Lifecycle, Strict Role SoD, FixMyStreet Spatial UX, WCAG 2.2 AA
   ========================================================================== */


  const DATA = window.CIVORA_DATA;
  const STATE_KEY = "civora_mockup_state_v7";
  const DRAFT_KEY = "civora_report_draft_v7";
  const SEMARANG_CENTER = [-7.0051, 110.4381];

  const RBAC_MATRIX = {
    guest: {
      createReport: false,
      applyService: false,
      voteProposal: false,
      joinVolunteer: false,
      disputeOrAppeal: false,
      verifyReport: false,
      followUpReport: false,
      moderateDiscussion: false
    },
    warga: {
      createReport: true,
      applyService: true,
      voteProposal: true,
      joinVolunteer: true,
      disputeOrAppeal: true,
      verifyReport: false,
      followUpReport: false,
      moderateDiscussion: false
    },
    komunitas: {
      createReport: true,
      applyService: true,
      voteProposal: true,
      joinVolunteer: true,
      disputeOrAppeal: false,
      verifyReport: true,
      followUpReport: false,
      moderateDiscussion: false
    },
    petugas: {
      createReport: false,
      applyService: false,
      voteProposal: false,
      joinVolunteer: false,
      disputeOrAppeal: false,
      verifyReport: false,
      followUpReport: true,
      moderateDiscussion: false
    },
    admin: {
      createReport: false,
      applyService: false,
      voteProposal: false,
      joinVolunteer: false,
      disputeOrAppeal: false,
      verifyReport: true,
      followUpReport: true,
      moderateDiscussion: true
    }
  };

  const LANDMARKS = [
    { label: "Simpang Lima", lat: -6.9904, lng: 110.4229, district: "Kec. Semarang Tengah", address: "Kawasan Simpang Lima, Kec. Semarang Tengah" },
    { label: "Jl. Pandanaran", lat: -6.9862, lng: 110.4158, district: "Kec. Semarang Tengah", address: "Koridor Jl. Pandanaran, Kec. Semarang Tengah" },
    { label: "Tembalang", lat: -7.0548, lng: 110.4392, district: "Kec. Tembalang", address: "Kawasan Kampus & Permukiman, Kec. Tembalang" },
    { label: "Pedurungan", lat: -6.9938, lng: 110.4615, district: "Kec. Pedurungan", address: "Tlogosari Kulon, Kec. Pedurungan" }
  ];

  let activeMaps = [];
  let state = loadState();

  const ui = {
    sheetExpanded: false,
    selectedReportId: null,
    motionPaused: false,
    mapLayer: "standard",
    directoryMode: "table", // "table" | "gallery"
    mapFilters: { q: "", category: "all", status: "all", urgency: "all" },
    serviceFilters: { q: "", type: "all" },
    discussionTab: "topik",
    discussionDistrict: "all",
    akunTab: "default",
    petugasSelectedId: null,
    returnHash: null,
    authNotice: "",
    auth: null
  };

  /* ---------- State & Draft Persistence ---------- */
  function createInitialState() {
    return {
      currentRole: "guest",
      session: null,
      registeredUsers: [],
      reports: JSON.parse(JSON.stringify(DATA.REPORTS)),
      discussions: JSON.parse(JSON.stringify(DATA.DISCUSSIONS)),
      events: JSON.parse(JSON.stringify(DATA.COMMUNITY_EVENTS)),
      communities: JSON.parse(JSON.stringify(DATA.COMMUNITIES)),
      campaigns: JSON.parse(JSON.stringify(DATA.CAMPAIGNS)),
      serviceTickets: JSON.parse(JSON.stringify(DATA.INITIAL_SERVICE_TICKETS)),
      auditLog: JSON.parse(JSON.stringify(DATA.INITIAL_AUDIT_LOG)),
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
          link: "#laporan/CVR-001"
        },
        {
          id: "n-2",
          at: "2026-12-08 11:30",
          text: "Laporan CVR-007 digabung ke laporan induk CVR-003.",
          link: "#laporan/CVR-007"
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

  function isAuthenticated() {
    return Boolean(state.session && state.currentRole && state.currentRole !== "guest");
  }

  function canRole(role, cap) {
    const perms = RBAC_MATRIX[role] || RBAC_MATRIX.guest;
    return Boolean(perms[cap]);
  }

  function maskPhoneDisplay(raw) {
    const d = String(raw || "").replace(/\D/g, "").replace(/^62/, "0");
    if (d.length < 7) return d || "0812-****-0000";
    return `${d.slice(0, 4)}-****-${d.slice(-4)}`;
  }

  function getUser() {
    const base = DATA.ROLES[state.currentRole] || DATA.ROLES.guest;
    if (!isAuthenticated()) return DATA.ROLES.guest;
    return {
      ...base,
      id: state.session.userId || base.id,
      name: state.session.name || base.name,
      email: state.session.email || base.email || "",
      phoneMasked: state.session.phoneMasked || base.phoneMasked || "",
      avatar: state.session.avatar || base.avatar,
      verifiedAt: state.session.verifiedAt || "",
      authMethod: state.session.authMethod || "Email + Kata Sandi + OTP"
    };
  }

  function getAllAccounts() {
    const custom = Array.isArray(state.registeredUsers) ? state.registeredUsers : [];
    return [...(DATA.DEMO_ACCOUNTS || []), ...custom];
  }

  function authenticateCredentials(email, password) {
    const normEmail = String(email || "").trim().toLowerCase();
    const pass = String(password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)) {
      return { ok: false, error: "Format email belum valid. Contoh: warga@civora.id" };
    }
    if (pass.length < 6) {
      return { ok: false, error: "Kata sandi minimal 6 karakter." };
    }
    const found = getAllAccounts().find((acc) => {
      if (acc.email.toLowerCase() === normEmail) return true;
      return Array.isArray(acc.aliases) && acc.aliases.some((al) => al.toLowerCase() === normEmail);
    });
    if (!found) {
      return { ok: false, error: "Email belum terdaftar. Gunakan akun pilot di bawah atau daftar akun baru." };
    }
    if (found.password !== pass) {
      return { ok: false, error: "Kata sandi salah. Periksa kembali kata sandi akun Anda." };
    }
    return { ok: true, account: found };
  }

  function registerCitizenAccount({ name, email, phone, password }) {
    const cleanName = String(name || "").trim();
    const normEmail = String(email || "").trim().toLowerCase();
    const digits = String(phone || "").replace(/\D/g, "").replace(/^62/, "0");
    if (cleanName.length < 2) {
      return { ok: false, error: "Nama lengkap minimal 2 karakter." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)) {
      return { ok: false, error: "Format email belum valid." };
    }
    if (digits.length < 10 || digits.length > 14 || !digits.startsWith("08")) {
      return { ok: false, error: "Nomor ponsel aktif harus diawali 08 (10–14 digit)." };
    }
    if (String(password || "").length < 8) {
      return { ok: false, error: "Kata sandi minimal 8 karakter." };
    }
    const exists = getAllAccounts().some(
      (acc) => acc.email.toLowerCase() === normEmail || (Array.isArray(acc.aliases) && acc.aliases.includes(normEmail))
    );
    if (exists) {
      return { ok: false, error: "Email tersebut sudah terdaftar. Silakan masuk di tab Masuk." };
    }
    const newAcc = {
      id: "warga-" + Date.now(),
      role: "warga",
      roleTag: "Warga Terdaftar",
      name: cleanName,
      email: normEmail,
      password: String(password),
      phone: digits,
      phoneMasked: maskPhoneDisplay(digits),
      wilayah: "Kec. Semarang Tengah",
      avatar: cleanName.charAt(0).toUpperCase() || "W",
      desc: "Akun warga terdaftar CIVORA."
    };
    return { ok: true, account: newAcc };
  }

  function persistRegisteredAccount(account) {
    state.registeredUsers = Array.isArray(state.registeredUsers) ? state.registeredUsers : [];
    if (!state.registeredUsers.some((u) => u.email.toLowerCase() === account.email.toLowerCase())) {
      state.registeredUsers.push(account);
    }
  }

  function generateOtpCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function completeLoginSession(account, authMethod = "Email + Kata Sandi + OTP") {
    const roleMeta = DATA.ROLES[account.role] || DATA.ROLES.warga;
    state.currentRole = account.role;
    state.session = {
      userId: account.id || roleMeta.id,
      role: account.role,
      name: account.name || roleMeta.name,
      email: account.email || roleMeta.email || "",
      phoneMasked: account.phoneMasked || roleMeta.phoneMasked || "",
      avatar: account.avatar || roleMeta.avatar,
      verifiedAt: nowLabel(),
      authMethod
    };
    ui.akunTab = "default";
    addAudit(`Masuk ke portal via ${authMethod} (${state.session.email || roleMeta.shortRole}).`);
    saveState();
  }

  function logoutSession() {
    if (isAuthenticated()) {
      addAudit(`Keluar dari sesi portal (${getUser().email || getUser().shortRole}).`);
    }
    state.currentRole = "guest";
    state.session = null;
    ui.akunTab = "default";
    ui.auth = null;
    saveState();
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

  function addNotification(text, link) {
    state.notifications.unshift({ id: "n-" + Date.now(), at: nowLabel(), text, link });
  }

  /* ---------- Formatting & Accessible UI Helpers ---------- */
