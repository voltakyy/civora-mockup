/* ==========================================================================
   CIVORA Portal Application — Proportional Civic Ledger & Geospatial Triage
   8-Status Lifecycle, Strict Role SoD, FixMyStreet Spatial UX, WCAG 2.2 AA
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.CIVORA_DATA;
  const STATE_KEY = "civora_mockup_state_v6";
  const DRAFT_KEY = "civora_report_draft_v6";
  const SEMARANG_CENTER = [-7.0051, 110.4381];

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

  function getUser() {
    return DATA.ROLES[state.currentRole] || DATA.ROLES.guest;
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
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCategory(catId) {
    return DATA.CATEGORIES.find((c) => c.id === catId) || DATA.CATEGORIES[0];
  }

  function getCategoryLabel(catId) {
    return getCategory(catId).label;
  }

  function getCategoryColor(catId) {
    return getCategory(catId).color || "#12355B";
  }

  function getCategoryIcon(catId, size = 16) {
    const s = Number(size) || 16;
    const base = `width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"`;
    if (catId === "jalan") return `<svg ${base}><path d="M5 20 8 4M19 20l-3-16M12 6v3M12 13v4"/></svg>`;
    if (catId === "drainase") return `<svg ${base}><path d="M12 3.5C12 3.5 6 10.2 6 14.5a6 6 0 0 0 12 0C18 10.2 12 3.5 12 3.5Z"/></svg>`;
    if (catId === "pju") return `<svg ${base}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11.2V16h6v-1.8A6 6 0 0 0 12 3Z"/></svg>`;
    if (catId === "lingkungan") return `<svg ${base}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    return `<svg ${base}><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>`;
  }

  function renderCategoryTag(catId) {
    const c = getCategory(catId);
    return `<span class="cat-tag"><span class="cat-dot" style="background:${c.color};" aria-hidden="true"></span><span>${esc(c.label)}</span></span>`;
  }

  function haversineMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function statusIconSvg(key) {
    const common = 'width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    switch (key) {
      case "diterima":
        return `<svg ${common}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`;
      case "diverifikasi":
        return `<svg ${common}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
      case "ditindaklanjuti":
        return `<svg ${common}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`;
      case "tuntas":
        return `<svg ${common}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
      case "digabung":
        return `<svg ${common}><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/></svg>`;
      case "dialihkan":
        return `<svg ${common}><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>`;
      case "ditolak":
        return `<svg ${common}><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
      case "dibuka_kembali":
        return `<svg ${common}><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`;
      default:
        return `<svg ${common}><circle cx="12" cy="12" r="8"/></svg>`;
    }
  }

  function renderStatusBadge(statusKey) {
    const meta = DATA.STATUS_META[statusKey] || DATA.STATUS_META.diterima;
    return `<span class="badge ${meta.badgeClass}">${statusIconSvg(meta.key)}<span>${esc(meta.label)}</span></span>`;
  }

  function renderDraftRecoveryStrip() {
    const draft = loadDraft();
    if (!draft) return "";
    return `
      <div class="banner banner-warning" style="margin-bottom:16px;">
        <div>
          <strong>Anda memiliki draf laporan yang belum dikirim:</strong>
          "${esc((draft.title || draft.description || "Laporan baru").slice(0, 64))}" (${esc(draft.district || "Kota Semarang")})
        </div>
        <div style="display:flex; gap:8px;">
          <a href="#lapor" class="btn btn-primary btn-sm">Lanjutkan Draf</a>
        </div>
      </div>
    `;
  }

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  /* ---------- Accessible Native Modal (<dialog closedby="any"> + Fallback) ---------- */
  const modalEl = document.getElementById("civora-modal");
  const modalTitleEl = document.getElementById("modal-title");
  const modalSubtitleEl = document.getElementById("modal-subtitle");
  const modalBodyEl = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  function openModal(title, subtitle, htmlContent, onBind) {
    modalTitleEl.textContent = title;
    modalSubtitleEl.textContent = subtitle || "";
    modalBodyEl.innerHTML = htmlContent;
    if (!modalEl.open) modalEl.showModal();
    if (typeof onBind === "function") onBind(modalBodyEl);
  }

  function closeModal() {
    if (modalEl && modalEl.open) {
      modalEl.returnValue = "";
      modalEl.close();
    }
    if (modalBodyEl) modalBodyEl.innerHTML = "";
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalEl && !("closedBy" in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = modalEl.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    modalEl.addEventListener("pointerdown", (e) => { pressedOutside = isOutside(e); });
    modalEl.addEventListener("pointerup", (e) => { if (pressedOutside && isOutside(e)) closeModal(); });
  }

  /* ---------- EXIF Strip & Client-Side Photo Compression ---------- */
  function stripExifAndCompress(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca file gambar. Pilih file JPG atau PNG lain."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Format file tidak didukung. Gunakan foto JPG atau PNG."));
        img.onload = () => {
          const maxDim = 960;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Lightweight OTP Login ---------- */
  function requireLoginOrRun(actionLabel, callback) {
    if (state.currentRole !== "guest") {
      callback();
      return;
    }
    ui.pendingActionAfterOtp = callback;
    openModal(
      "Verifikasi Nomor HP (OTP)",
      `Diperlukan akun warga ringan untuk ${actionLabel}. Nama dan nomor HP tidak ditampilkan ke publik.`,
      `
        <form id="otp-form" class="field" style="gap: 14px;" novalidate>
          <div class="field">
            <label class="field-label" for="otp-phone">Nomor HP Aktif (SMS / WhatsApp)</label>
            <input class="input" id="otp-phone" type="tel" value="0812-3456-4410" autocomplete="tel" autofocus required />
            <span class="field-hint">Dipakai untuk pemberitahuan status laporan dan mencegah laporan spam.</span>
          </div>
          <div class="field">
            <label class="field-label" for="otp-code">Kode OTP 6 Digit (Simulasi: 123456)</label>
            <input class="input tabular" id="otp-code" type="text" inputmode="numeric" value="123456" maxlength="6" required />
            <span class="field-error" id="otp-err" hidden></span>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="otp-cancel">Batal</button>
            <button type="submit" class="btn btn-primary">Verifikasi &amp; Lanjutkan</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#otp-cancel").addEventListener("click", () => {
          ui.pendingActionAfterOtp = null;
          closeModal();
        });
        root.querySelector("#otp-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const code = root.querySelector("#otp-code").value.trim();
          const errEl = root.querySelector("#otp-err");
          if (code.length < 4) {
            errEl.textContent = "Masukkan minimal 4 digit kode OTP untuk melanjutkan.";
            errEl.hidden = false;
            return;
          }
          state.currentRole = "warga";
          saveState();
          updateChrome();
          closeModal();
          showToast("Verifikasi berhasil. Sesi aktif sebagai Warga Semarang.");
          const cb = ui.pendingActionAfterOtp;
          ui.pendingActionAfterOtp = null;
          if (typeof cb === "function") cb();
        });
      }
    );
  }

  /* ---------- 8-Status Workflow & Role SoD Engine ---------- */
  function findReport(id) {
    return state.reports.find((r) => r.id === id);
  }

  function actionVerifyReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || (u.role !== "komunitas" && u.role !== "admin")) return;
    openModal(
      `Verifikasi Laporan ${r.id}`,
      "Pastikan titik lokasi dan foto sesuai kondisi lapangan sebelum meneruskan ke antrean pihak berwenang.",
      `
        <form id="verify-form" class="field" style="gap: 14px;" novalidate>
          <div class="field">
            <label class="field-label" for="verify-agency">Tugaskan ke Pihak Berwenang</label>
            <select class="select" id="verify-agency">
              ${DATA.AGENCIES.map((ag) => `<option value="${esc(ag)}" ${r.assignedTo === ag ? "selected" : ""}>${esc(ag)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="verify-note">Catatan Pemeriksaan Lapangan (Wajib)</label>
            <textarea class="textarea" id="verify-note" autofocus required placeholder="Contoh: Lokasi dan kondisi sesuai foto pelapor."></textarea>
            <span class="field-error" id="verify-err" hidden></span>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Verifikasi</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#verify-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const agency = root.querySelector("#verify-agency").value;
          const note = root.querySelector("#verify-note").value.trim();
          const err = root.querySelector("#verify-err");
          if (!note) {
            err.textContent = "Tuliskan catatan pemeriksaan lapangan sebelum menyimpan.";
            err.hidden = false;
            return;
          }
          r.status = "diverifikasi";
          r.assignedTo = agency;
          r.verifierId = u.id;
          r.isOverdue = false;
          r.updatedAt = nowLabel();
          r.timeline.push({
            at: r.updatedAt,
            status: "diverifikasi",
            actor: `${u.name} (${u.shortRole})`,
            note: `${note} Ditugaskan ke ${agency}.`
          });
          addAudit(`Memverifikasi ${r.id} dan meneruskan ke ${agency}.`);
          addNotification(`Laporan ${r.id} telah Diverifikasi dan diteruskan ke ${agency}.`, `#laporan/${r.id}`);
          saveState();
          closeModal();
          showToast(`Laporan ${r.id} diverifikasi.`);
          renderRoute();
        });
      }
    );
  }

  function actionCancelVerify(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || u.role !== "admin") return;
    openModal(
      `Batalkan Verifikasi ${r.id}`,
      "Status laporan dikembalikan ke Diterima untuk pemeriksaan ulang.",
      `
        <form id="unverify-form" class="field" style="gap: 14px;" novalidate>
          <div class="field">
            <label class="field-label" for="unverify-note">Alasan Pembatalan (Wajib)</label>
            <textarea class="textarea" id="unverify-note" autofocus required placeholder="Jelaskan alasan pembatalan verifikasi."></textarea>
            <span class="field-error" id="unv-err" hidden></span>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-danger-outline">Batalkan Verifikasi</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#unverify-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const note = root.querySelector("#unverify-note").value.trim();
          if (!note) {
            const err = root.querySelector("#unv-err");
            err.textContent = "Alasan pembatalan wajib diisi.";
            err.hidden = false;
            return;
          }
          r.status = "diterima";
          r.verifierId = null;
          r.updatedAt = nowLabel();
          r.timeline.push({
            at: r.updatedAt,
            status: "diterima",
            actor: u.name,
            note: `Verifikasi dibatalkan Admin: ${note}`
          });
          addAudit(`Membatalkan verifikasi ${r.id}.`);
          saveState();
          closeModal();
          showToast(`Verifikasi ${r.id} dibatalkan.`);
          renderRoute();
        });
      }
    );
  }

  function actionStartFollowUp(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || (u.role !== "petugas" && u.role !== "admin")) return;
    r.status = "ditindaklanjuti";
    r.isOverdue = false;
    r.updatedAt = nowLabel();
    r.timeline.push({
      at: r.updatedAt,
      status: "ditindaklanjuti",
      actor: u.name,
      note: `Tugas diterima oleh ${r.assignedTo} untuk penanganan di lapangan.`
    });
    addAudit(`Memulai tindak lanjut ${r.id}.`);
    addNotification(`Laporan ${r.id} sedang Ditindaklanjuti oleh ${r.assignedTo}.`, `#laporan/${r.id}`);
    saveState();
    showToast(`Laporan ${r.id} berstatus Ditindaklanjuti.`);
    renderRoute();
  }

  function actionTransferReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || (u.role !== "petugas" && u.role !== "admin")) return;
    const otherAgencies = DATA.AGENCIES.filter((a) => a !== r.assignedTo);
    const nextCount = (r.transferCount || 0) + 1;
    const willEscalate = nextCount > 2;

    openModal(
      `Alihkan Kewenangan ${r.id}`,
      willEscalate
        ? "Batas pengalihan (maks. 2 kali) tercapai. Permintaan ke-3 otomatis dieskalasi ke Admin."
        : `Pengalihan ke-${nextCount} dari maksimal 2 kali. Laporan kembali ke status Diverifikasi di antrean tujuan.`,
      `
        <form id="transfer-form" class="field" style="gap: 14px;" novalidate>
          ${willEscalate ? `<div class="banner banner-warning"><span>Laporan sudah dialihkan ${r.transferCount} kali. Pengiriman ini mengeskalasi laporan ke antrean Admin.</span></div>` : ""}
          <div class="field">
            <label class="field-label" for="tr-agency">Dinas Tujuan</label>
            <select class="select" id="tr-agency">
              ${otherAgencies.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="tr-reason">Alasan Pengalihan (Wajib)</label>
            <textarea class="textarea" id="tr-reason" autofocus required placeholder="Jelaskan dasar kewenangan dinas tujuan."></textarea>
            <span class="field-error" id="tr-err" hidden></span>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-primary">${willEscalate ? "Eskalasi ke Admin" : "Alihkan Laporan"}</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#transfer-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const target = root.querySelector("#tr-agency").value;
          const reason = root.querySelector("#tr-reason").value.trim();
          if (!reason) {
            const err = root.querySelector("#tr-err");
            err.textContent = "Tuliskan alasan pengalihan terlebih dahulu.";
            err.hidden = false;
            return;
          }
          r.updatedAt = nowLabel();
          if (willEscalate) {
            r.escalatedToAdmin = true;
            r.status = "diverifikasi";
            r.timeline.push({
              at: r.updatedAt,
              status: "dialihkan",
              actor: u.name,
              note: `Batas pengalihan (2x) terlewati saat mengusulkan ${target}. Otomatis dieskalasi ke Admin. Alasan: ${reason}`
            });
            addAudit(`Eskalasi otomatis ${r.id} ke Admin (batas pengalihan 2x terlewati).`);
            showToast(`Batas 2x pengalihan tercapai. ${r.id} dieskalasi ke Admin.`);
          } else {
            r.transferCount = nextCount;
            r.assignedTo = target;
            r.status = "diverifikasi";
            r.timeline.push({
              at: r.updatedAt,
              status: "dialihkan",
              actor: u.name,
              note: `Dialihkan ke ${target} (ke-${nextCount}/2). Kembali ke status Diverifikasi di antrean tujuan. Alasan: ${reason}`
            });
            addAudit(`Mengalihkan ${r.id} ke ${target} (ke-${nextCount}).`);
            showToast(`${r.id} dialihkan ke ${target}.`);
          }
          saveState();
          closeModal();
          renderRoute();
        });
      }
    );
  }

  function canCloseReport(r, u) {
    if (r.status !== "diverifikasi" && r.status !== "ditindaklanjuti") {
      return { ok: false, reason: "Status laporan saat ini tidak dapat ditutup Tuntas." };
    }
    if (u.role === "petugas") {
      if (r.assignedTo !== u.agency) {
        return { ok: false, reason: `Laporan ini ditugaskan ke ${r.assignedTo}, bukan ${u.agency}.` };
      }
      return { ok: true };
    }
    if (u.role === "komunitas") {
      if (r.assignedTo !== "Komunitas Lapangan") {
        return { ok: false, reason: "Komunitas hanya menutup Tuntas laporan yang ditugaskan ke Komunitas Lapangan." };
      }
      if (r.verifierId === u.id) {
        return { ok: false, reason: "Aturan Pemisahan Peran: Anda memverifikasi laporan ini sehingga tidak diperbolehkan menutupnya sendiri." };
      }
      return { ok: true };
    }
    return { ok: false, reason: "Hanya pihak berwenang yang ditugaskan yang dapat menutup Tuntas." };
  }

  function actionCloseTuntas(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    const check = canCloseReport(r, u);
    if (!check.ok) {
      showToast(check.reason);
      return;
    }
    let uploadedDataUrl = "";
    openModal(
      `Unggah Bukti Tuntas ${r.id}`,
      "Wajib melampirkan minimal 1 foto kondisi sesudah penanganan dan catatan penyelesaian.",
      `
        <form id="close-form" class="field" style="gap: 14px;" novalidate>
          <div class="field">
            <label class="field-label" for="close-photo">Foto Bukti Sesudah Penanganan (EXIF dibersihkan otomatis)</label>
            <input class="input" id="close-photo" type="file" accept="image/*" />
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="use-sample-after">Gunakan Foto Bukti Contoh</button>
              <span class="field-hint" id="close-photo-status">Belum ada foto dipilih.</span>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="close-note">Catatan Penyelesaian (Wajib)</label>
            <textarea class="textarea" id="close-note" required placeholder="Jelaskan tindakan yang telah diselesaikan di lokasi."></textarea>
            <span class="field-error" id="close-err" hidden></span>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-teal">Tandai Tuntas</button>
          </div>
        </form>
      `,
      (root) => {
        const statusEl = root.querySelector("#close-photo-status");
        const errEl = root.querySelector("#close-err");
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#use-sample-after").addEventListener("click", () => {
          uploadedDataUrl = "assets/img/impact-after.jpg";
          statusEl.textContent = "Foto bukti contoh siap digunakan.";
          errEl.hidden = true;
        });
        root.querySelector("#close-photo").addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            uploadedDataUrl = await stripExifAndCompress(file);
            statusEl.textContent = "Foto dikompresi dan metadata EXIF dihapus.";
            errEl.hidden = true;
          } catch (err) {
            statusEl.textContent = err.message;
          }
        });
        root.querySelector("#close-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const note = root.querySelector("#close-note").value.trim();
          if (!uploadedDataUrl) {
            errEl.textContent = "Lampirkan minimal 1 foto bukti kondisi sesudah penanganan.";
            errEl.hidden = false;
            return;
          }
          if (!note) {
            errEl.textContent = "Catatan penyelesaian wajib diisi.";
            errEl.hidden = false;
            return;
          }
          r.status = "tuntas";
          r.closerId = u.id;
          r.afterPhoto = uploadedDataUrl;
          r.isOverdue = false;
          r.escalatedToAdmin = false;
          r.disputeWindowLabel = "[BATAS SANGGAH]";
          r.updatedAt = nowLabel();
          r.timeline.push({
            at: r.updatedAt,
            status: "tuntas",
            actor: u.name,
            note: `${note} (Foto bukti terbuka telah diunggah.)`
          });
          addAudit(`Menutup ${r.id} sebagai Tuntas disertai foto bukti.`);
          addNotification(`Laporan ${r.id} ditandai Tuntas. Periksa bukti foto di detail laporan.`, `#laporan/${r.id}`);
          saveState();
          closeModal();
          showToast(`Laporan ${r.id} ditandai Tuntas.`);
          renderRoute();
        });
      }
    );
  }

  function actionDisputeTuntas(reportId) {
    const r = findReport(reportId);
    if (!r || r.status !== "tuntas") return;
    requireLoginOrRun("mengajukan sanggahan bukti tuntas", () => {
      let disputePhoto = "";
      openModal(
        `Sanggah Status Tuntas (${r.id})`,
        "Lampirkan foto terbaru dan alasan. Laporan akan Dibuka Kembali lalu masuk antrean Diverifikasi tanpa menghapus riwayat sebelumnya.",
        `
          <form id="dispute-form" class="field" style="gap: 14px;" novalidate>
            <div class="field">
              <label class="field-label" for="disp-photo">Foto Kondisi Terbaru (Wajib)</label>
              <input class="input" id="disp-photo" type="file" accept="image/*" />
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" id="use-sample-disp">Gunakan Foto Kondisi Contoh</button>
                <span class="field-hint" id="disp-photo-status">Belum ada foto dipilih.</span>
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="disp-reason">Alasan Sanggahan (Wajib)</label>
              <textarea class="textarea" id="disp-reason" required placeholder="Contoh: Saluran sisi utara masih tergenang setelah hujan."></textarea>
              <span class="field-error" id="disp-err" hidden></span>
            </div>
            <div style="display:flex; gap:8px; justify-content:flex-end;">
              <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
              <button type="submit" class="btn btn-action">Kirim Sanggahan</button>
            </div>
          </form>
        `,
        (root) => {
          const statusEl = root.querySelector("#disp-photo-status");
          const errEl = root.querySelector("#disp-err");
          root.querySelector("#m-cancel").addEventListener("click", closeModal);
          root.querySelector("#use-sample-disp").addEventListener("click", () => {
            disputePhoto = "assets/img/impact-before.jpg";
            statusEl.textContent = "Foto kondisi terbaru siap dilampirkan.";
            errEl.hidden = true;
          });
          root.querySelector("#disp-photo").addEventListener("change", async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            try {
              disputePhoto = await stripExifAndCompress(file);
              statusEl.textContent = "Foto dikompresi dan EXIF dibersihkan.";
              errEl.hidden = true;
            } catch (err) {
              statusEl.textContent = err.message;
            }
          });
          root.querySelector("#dispute-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const reason = root.querySelector("#disp-reason").value.trim();
            if (!disputePhoto || !reason) {
              errEl.textContent = "Foto kondisi terbaru dan alasan sanggahan wajib diisi.";
              errEl.hidden = false;
              return;
            }
            const t = nowLabel();
            r.updatedAt = t;
            r.timeline.push({
              at: t,
              status: "dibuka_kembali",
              actor: "Pelapor Terverifikasi",
              note: `Sanggahan warga dalam ${r.disputeWindowLabel || "[BATAS SANGGAH]"}: ${reason}`
            });
            r.timeline.push({
              at: t,
              status: "diverifikasi",
              actor: "Sistem CIVORA",
              note: `Otomatis kembali ke status Diverifikasi pada antrean ${r.assignedTo} untuk tindak lanjut ulang.`
            });
            r.status = "diverifikasi";
            addAudit(`Sanggahan warga membuka kembali ${r.id} ke status Diverifikasi.`);
            saveState();
            closeModal();
            showToast(`${r.id} Dibuka Kembali dan kembali ke antrean Diverifikasi.`);
            renderRoute();
          });
        }
      );
    });
  }

  function actionRejectReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || u.role !== "admin") return;
    openModal(
      `Tolak Laporan ${r.id}`,
      "Wajib menuliskan alasan penolakan. Pelapor memiliki hak pengajuan banding 1 kali.",
      `
        <form id="reject-form" class="field" style="gap: 14px;" novalidate>
          <div class="field">
            <label class="field-label" for="rej-reason">Alasan Penolakan Tertulis (Wajib)</label>
            <textarea class="textarea" id="rej-reason" autofocus required placeholder="Contoh: Objek berada di area properti privat, di luar fasilitas umum."></textarea>
            <span class="field-error" id="rej-err" hidden></span>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-danger-outline">Tolak Laporan</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#reject-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const reason = root.querySelector("#rej-reason").value.trim();
          if (!reason) {
            const err = root.querySelector("#rej-err");
            err.textContent = "Alasan penolakan wajib ditulis.";
            err.hidden = false;
            return;
          }
          r.status = "ditolak";
          r.rejectReason = reason;
          r.appealStatus = "none";
          r.isOverdue = false;
          r.escalatedToAdmin = false;
          r.updatedAt = nowLabel();
          r.timeline.push({
            at: r.updatedAt,
            status: "ditolak",
            actor: u.name,
            note: `Ditolak: ${reason} (Pelapor dapat mengajukan banding 1x.)`
          });
          addAudit(`Menolak ${r.id} dengan alasan tertulis.`);
          saveState();
          closeModal();
          showToast(`${r.id} ditandai Ditolak.`);
          renderRoute();
        });
      }
    );
  }

  function actionSubmitAppeal(reportId) {
    const r = findReport(reportId);
    if (!r || r.status !== "ditolak" || r.appealStatus !== "none") return;
    requireLoginOrRun("mengajukan banding penolakan", () => {
      openModal(
        `Ajukan Banding (1x) untuk ${r.id}`,
        "Permohonan peninjauan ulang satu kali kepada Admin / Moderator.",
        `
          <form id="appeal-form" class="field" style="gap: 14px;" novalidate>
            <div class="field">
              <label class="field-label" for="app-reason">Alasan Banding (Wajib)</label>
              <textarea class="textarea" id="app-reason" autofocus required placeholder="Jelaskan alasan objek laporan merupakan fasilitas publik."></textarea>
              <span class="field-error" id="app-err" hidden></span>
            </div>
            <div style="display:flex; gap:8px; justify-content:flex-end;">
              <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
              <button type="submit" class="btn btn-primary">Kirim Banding</button>
            </div>
          </form>
        `,
        (root) => {
          root.querySelector("#m-cancel").addEventListener("click", closeModal);
          root.querySelector("#appeal-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const reason = root.querySelector("#app-reason").value.trim();
            if (!reason) {
              const err = root.querySelector("#app-err");
              err.textContent = "Alasan banding wajib diisi.";
              err.hidden = false;
              return;
            }
            r.appealStatus = "pending";
            r.appealReason = reason;
            r.updatedAt = nowLabel();
            r.timeline.push({
              at: r.updatedAt,
              status: "ditolak",
              actor: "Pelapor Terverifikasi",
              note: `Mengajukan banding 1x ke Admin: ${reason}`
            });
            addAudit(`Pelapor mengajukan banding 1x untuk ${r.id}.`);
            saveState();
            closeModal();
            showToast(`Banding ${r.id} masuk antrean Admin.`);
            renderRoute();
          });
        }
      );
    });
  }

  function actionReviewAppeal(reportId, approve) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || u.role !== "admin") return;
    r.updatedAt = nowLabel();
    if (approve) {
      r.status = "diterima";
      r.appealStatus = "approved";
      r.rejectReason = null;
      r.timeline.push({
        at: r.updatedAt,
        status: "diterima",
        actor: u.name,
        note: "Banding diterima Admin. Laporan dikembalikan ke status Diterima."
      });
      addAudit(`Menerima banding ${r.id}; status kembali ke Diterima.`);
      showToast(`Banding ${r.id} diterima.`);
    } else {
      r.appealStatus = "rejected";
      r.timeline.push({
        at: r.updatedAt,
        status: "ditolak",
        actor: u.name,
        note: "Banding ditolak Admin (keputusan final)."
      });
      addAudit(`Menolak banding ${r.id} (final).`);
      showToast(`Banding ${r.id} ditolak.`);
    }
    saveState();
    renderRoute();
  }

  function actionMergeReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || (u.role !== "komunitas" && u.role !== "admin")) return;
    const candidates = state.reports.filter((x) => x.id !== r.id && x.status !== "digabung" && x.status !== "ditolak");
    openModal(
      `Gabungkan Laporan Duplikat (${r.id})`,
      "Pilih laporan induk pada lokasi dan masalah yang sama. Admin dapat memisahkan kembali bila keliru.",
      `
        <form id="merge-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="merge-parent">Laporan Induk</label>
            <select class="select" id="merge-parent" autofocus>
              ${candidates.map((c) => `<option value="${esc(c.id)}">${esc(c.id)} - ${esc(c.title.slice(0, 60))}</option>`).join("")}
            </select>
          </div>
          <div style="display:flex; gap:8px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-primary">Gabungkan</button>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#merge-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const parentId = root.querySelector("#merge-parent").value;
          r.previousStatus = r.status;
          r.status = "digabung";
          r.mergedInto = parentId;
          r.updatedAt = nowLabel();
          r.timeline.push({
            at: r.updatedAt,
            status: "digabung",
            actor: `${u.name} (${u.shortRole})`,
            note: `Digabung ke laporan induk ${parentId}.`
          });
          addAudit(`Menggabungkan ${r.id} ke laporan induk ${parentId}.`);
          saveState();
          closeModal();
          showToast(`${r.id} digabung ke ${parentId}.`);
          renderRoute();
        });
      }
    );
  }

  function actionUnmergeReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || u.role !== "admin" || r.status !== "digabung") return;
    const restored = r.previousStatus || "diterima";
    const oldParent = r.mergedInto;
    r.status = restored;
    r.mergedInto = null;
    r.previousStatus = null;
    r.updatedAt = nowLabel();
    r.timeline.push({
      at: r.updatedAt,
      status: restored,
      actor: u.name,
      note: `Dipisahkan dari ${oldParent || "-"} oleh Admin. Status kembali ke ${DATA.STATUS_META[restored].label}.`
    });
    addAudit(`Memisahkan ${r.id} dari ${oldParent} (kembali ke ${restored}).`);
    saveState();
    showToast(`${r.id} dipisahkan dan kembali ke ${DATA.STATUS_META[restored].label}.`);
    renderRoute();
  }

  /* ---------- Leaflet Map & Category Pin Factory ---------- */
  function destroyMaps() {
    activeMaps.forEach((m) => {
      try { m.remove(); } catch (_) {}
    });
    activeMaps = [];
  }

  function createLeafletMap(containerId, center, zoom, layerMode) {
    if (typeof window.L === "undefined") return null;
    const el = document.getElementById(containerId);
    if (!el) return null;
    const map = window.L.map(el, { zoomControl: true }).setView(center, zoom);
    const tileUrl =
      layerMode === "satellite"
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    const tileAttr = layerMode === "satellite" ? "&copy; Esri" : "&copy; OpenStreetMap";
    window.L.tileLayer(tileUrl, { attribution: tileAttr, maxZoom: 19 }).addTo(map);
    activeMaps.push(map);
    setTimeout(() => {
      try { map.invalidateSize(); } catch (_) {}
    }, 100);
    return map;
  }

  function categoryPinIconSvg(catId) {
    const c = 'width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    switch (catId) {
      case "jalan":
        return `<svg ${c}><path d="M4 19 8 5"/><path d="M20 19 16 5"/><path d="M12 6v3"/><path d="M12 13v4"/></svg>`;
      case "drainase":
        return `<svg ${c}><path d="M12 2.7 6.3 10.6a7 7 0 1 0 11.4 0L12 2.7z"/></svg>`;
      case "lampu":
        return `<svg ${c}><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`;
      case "lingkungan":
        return `<svg ${c}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
      default:
        return `<svg ${c}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 21v-5h6v5"/></svg>`;
    }
  }

  function createPinIcon(reportOrOpts, isReferenceOnly) {
    const opts = typeof reportOrOpts === "string"
      ? { category: "fasilitas", status: reportOrOpts, urgency: "normal" }
      : (reportOrOpts || { category: "fasilitas", status: "diterima", urgency: "normal" });

    const catObj = getCategory(opts.category);
    const isInactive = opts.status === "ditolak" || opts.status === "digabung";
    const isTuntas = opts.status === "tuntas";
    const isCriticalActive = !isReferenceOnly && opts.urgency === "kritis" && !isTuntas && !isInactive;
    const pinClass = isInactive ? "civ-pin-muted" : catObj.pinClass;
    const refClass = isReferenceOnly ? " civ-pin-ref" : "";

    const doneHtml = isTuntas
      ? `<span class="civ-pin-done-mark" aria-hidden="true"><svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>`
      : "";
    const pulseHtml = isCriticalActive ? `<span class="civ-pin-pulse" aria-hidden="true"></span>` : "";

    return window.L.divIcon({
      className: "",
      html: `<div class="civ-pin-wrap">${pulseHtml}<div class="civ-pin ${pinClass}${refClass}"><span class="civ-pin-inner">${categoryPinIconSvg(opts.category)}</span></div>${doneHtml}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 30],
      popupAnchor: [0, -30]
    });
  }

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
    const sideRoleName = document.getElementById("sidebar-role-name");
    const sideAkunLabel = document.getElementById("sidebar-akun-label");
    const notifCount = document.getElementById("topbar-notif-count");

    if (avatar) avatar.textContent = u.avatar;
    if (nameEl) nameEl.textContent = u.name;
    if (roleEl) roleEl.textContent = u.shortRole;
    if (sideRoleName) sideRoleName.textContent = `${u.name} (${u.shortRole})`;
    if (notifCount) notifCount.textContent = String((state.notifications || []).length);

    const isStaff = u.role === "komunitas" || u.role === "petugas" || u.role === "admin";
    if (mobAkun) mobAkun.textContent = isStaff ? "Tugas" : "Akun";
    if (sideAkunLabel) sideAkunLabel.textContent = isStaff ? `Ruang Tugas (${u.shortRole})` : "Akun & Peran";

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

  function renderRoute() {
    closeMobileSidebar();
    destroyMaps();
    const route = parseHash();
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
  function renderDashboardView(main) {
    const u = getUser();
    if (!ui.dashFilters) {
      ui.dashFilters = { q: "", category: "all", status: "all", onlyCritical: false, onlyMine: false };
    }
    const f = ui.dashFilters;

    const total = state.reports.length;
    const tuntas = state.reports.filter((r) => r.status === "tuntas");
    const active = state.reports.filter((r) => ["diterima", "diverifikasi", "ditindaklanjuti", "dialihkan", "dibuka_kembali"].includes(r.status));
    const myReportsCount = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id)).length;
    const pctDone = total > 0 ? Math.round((tuntas.length / total) * 100) : 0;

    const filtered = state.reports.filter((r) => {
      if (f.category !== "all" && r.category !== f.category) return false;
      if (f.status !== "all" && r.status !== f.status) return false;
      if (f.onlyCritical && r.urgency !== "kritis") return false;
      if (f.onlyMine && !(r.reporterId === "warga-1" || state.followedIds.includes(r.id))) return false;
      const q = f.q.trim().toLowerCase();
      if (q && !`${r.id} ${r.title} ${r.address} ${r.district} ${getCategoryLabel(r.category)}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const getCoverImg = (r) => {
      if (r.afterPhoto) return r.afterPhoto;
      if (r.beforePhoto) return r.beforePhoto;
      const byId = {
        "CVR-001": "assets/img/impact-after.jpg",
        "CVR-002": "assets/img/report-pju.jpg",
        "CVR-003": "assets/img/prop-mobility.jpg",
        "CVR-004": "assets/img/impact-before.jpg",
        "CVR-005": "assets/img/prop-community.jpg",
        "CVR-006": "assets/img/prop-green.jpg",
        "CVR-007": "assets/img/prop-mobility.jpg",
        "CVR-008": "assets/img/svc-admin.jpg",
      };
      if (byId[r.id]) return byId[r.id];
      const byCat = {
        jalan: "assets/img/prop-mobility.jpg",
        drainase: "assets/img/impact-before.jpg",
        pju: "assets/img/report-pju.jpg",
        lingkungan: "assets/img/prop-green.jpg",
        fasum: "assets/img/prop-community.jpg",
      };
      return byCat[r.category] || "assets/img/prop-community.jpg";
    };

    const statusChoices = [
      { id: "all", label: "Semua" },
      { id: "diterima", label: "Diterima" },
      { id: "diverifikasi", label: "Diverifikasi" },
      { id: "ditindaklanjuti", label: "Ditindaklanjuti" },
      { id: "tuntas", label: "Tuntas" },
    ];

    main.innerHTML = `
      <div class="container">
        ${renderDraftRecoveryStrip()}

        <div class="page-head">
          <div>
            <span class="sd-kicker">Kota Semarang &middot; ${esc(u.shortRole)}</span>
            <h1>Pusat Aksi &amp; Pantauan Wilayah</h1>
            <p>Laporan berpeta dan layanan warga Kota Semarang yang siap Anda pantau atau tindak lanjuti.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Buka Peta Penuh</a>
        </div>

        <!-- Row 1: Asymmetric Action Hero (7fr) + Progress/KPI Stack (5fr) -->
        <section class="dash-bento" aria-label="Ringkasan aksi dan progres">
          <div class="dash-hero-card">
            <div>
              <span class="dash-hero-kicker">Akses Cepat Tindak Lanjut</span>
              <h2>Pilih satu laporan aktif untuk diperiksa atau ditindaklanjuti</h2>
              <p>Sistem menyaring dari ${active.length} laporan aktif Kota Semarang sesuai filter Anda. Seluruh jejak status tercatat terbuka.</p>
            </div>
            <div class="dash-hero-btns">
              <button type="button" class="btn btn-action" id="btn-pick-active">Pilihkan 1 Laporan Aktif &rarr;</button>
              <a href="#lapor" class="btn btn-outline-light">+ Buat Laporan Baru</a>
            </div>
          </div>

          <div class="dash-kpi-stack">
            <div class="dash-kpi-box">
              <div class="dash-kpi-head">
                <span class="dash-kpi-lbl">Tuntas Terverifikasi</span>
                <span class="tag-subtle tabular">${pctDone}%</span>
              </div>
              <div class="dash-kpi-val">${tuntas.length}<small> / ${total}</small></div>
              <div class="dash-progress-track" role="progressbar" aria-valuenow="${pctDone}" aria-valuemin="0" aria-valuemax="100" aria-label="Persentase laporan tuntas">
                <div class="dash-progress-fill" style="width:${pctDone}%;"></div>
              </div>
            </div>

            <div class="dash-kpi-pair">
              <div class="dash-kpi-box">
                <span class="dash-kpi-lbl">Laporan Dipantau</span>
                <div class="dash-kpi-val" style="margin-top:var(--s-2);">${myReportsCount}</div>
              </div>
              <div class="dash-kpi-box">
                <span class="dash-kpi-lbl">Tiket Layanan</span>
                <div class="dash-kpi-val" style="margin-top:var(--s-2);">${state.serviceTickets.length}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Row 2: Full-Width Search + Live Result Count -->
        <div class="dash-search-row">
          <label for="dash-search-input" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari laporan wilayah</label>
          <input type="search" id="dash-search-input" class="input" placeholder="Cari judul laporan, kecamatan, kode CVR, atau kategori..." value="${esc(f.q)}" />
          <span class="dash-result-count">${filtered.length} Hasil</span>
        </div>

        <!-- Row 3: Interactive Category Tile Strip -->
        <div class="dash-cat-strip" role="group" aria-label="Filter kategori laporan">
          <button type="button" class="dash-cat-tile ${f.category === "all" ? "is-active" : ""}" data-dash-cat="all">
            <span class="dash-cat-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            </span>
            <span class="dash-cat-name">Semua</span>
            <span class="dash-cat-cnt">${total} Isu</span>
          </button>
          ${DATA.CATEGORIES.map((c) => {
            const cnt = state.reports.filter((r) => r.category === c.id).length;
            return `
              <button type="button" class="dash-cat-tile ${f.category === c.id ? "is-active" : ""}" data-dash-cat="${esc(c.id)}">
                <span class="dash-cat-icon" style="color:${f.category === c.id ? "#FFFFFF" : c.color};" aria-hidden="true">${getCategoryIcon(c.id, 16)}</span>
                <span class="dash-cat-name">${esc(c.label)}</span>
                <span class="dash-cat-cnt">${cnt} Isu</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- Row 4: Status Segmented Filter + Quick Toggles -->
        <div class="dash-filter-bar">
          <div class="dash-seg-group" role="group" aria-label="Filter status">
            ${statusChoices
              .map(
                (st) => `
                <button type="button" class="dash-seg-btn ${f.status === st.id ? "is-active" : ""}" data-dash-status="${st.id}">${st.label}</button>
              `
              )
              .join("")}
          </div>
          <div class="dash-seg-group" role="group" aria-label="Filter cepat">
            <button type="button" class="dash-seg-btn ${f.onlyCritical ? "is-active" : ""}" id="dash-toggle-critical" aria-pressed="${f.onlyCritical}">Urgensi Kritis</button>
            <button type="button" class="dash-seg-btn ${f.onlyMine ? "is-active" : ""}" id="dash-toggle-mine" aria-pressed="${f.onlyMine}">Laporan Saya</button>
          </div>
        </div>

        <!-- Row 5: Structured 4-Column Architectural Report Deck -->
        <div class="dash-deck-head">
          <div>
            <h2>Laporan &amp; Isu Wilayah</h2>
            <span class="tag-subtle tabular">${filtered.length} laporan ditampilkan &middot; ${tuntas.length} tuntas</span>
          </div>
          <a href="#laporan" class="btn btn-outline btn-sm">Lihat Buku Laporan (${total})</a>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state"><h2>Tidak ada laporan yang cocok</h2><p>Ubah kata kunci pencarian atau reset filter kategori dan status.</p><button type="button" class="btn btn-primary btn-sm" id="dash-reset-filters">Reset Filter</button></div>`
            : `<div class="dash-deck-grid">
                ${filtered
                  .map((r, i) => {
                    const num = String(i + 1).padStart(2, "0");
                    const urgLabel = r.urgency === "kritis" ? "Kritis" : r.urgency === "tinggi" ? "Tinggi" : "Normal";
                    return `
                      <a href="#laporan/${esc(r.id)}" class="dash-card">
                        <div class="dash-card-media">
                          <img src="${esc(getCoverImg(r))}" alt="Dokumentasi ${esc(r.title)}" width="360" height="202" loading="lazy" />
                          <div class="dash-card-overlay-top">
                            <span class="dash-card-chip">${num}</span>
                            <span class="dash-card-chip ${r.urgency === "kritis" ? "is-kritis" : "is-light"}">${urgLabel}</span>
                          </div>
                          <div class="dash-card-overlay-bot">
                            <span class="dash-card-chip is-light">${esc(r.id)}</span>
                            <span class="dash-card-chip is-light" style="color:${getCategoryColor(r.category)};" aria-hidden="true">${getCategoryIcon(r.category, 14)}</span>
                          </div>
                        </div>
                        <div class="dash-card-body">
                          <h3 class="dash-card-title">${esc(r.title)}</h3>
                          <div class="dash-card-loc">${esc(r.district)} &middot; ${esc(r.assignedTo)}</div>
                          <div class="dash-card-foot">
                            ${renderStatusBadge(r.status)}
                            <span class="tag-subtle tabular">${esc(r.updatedAt.split(" ")[0])}</span>
                          </div>
                        </div>
                      </a>
                    `;
                  })
                  .join("")}
              </div>`
        }
      </div>
    `;

    const searchInput = document.getElementById("dash-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        ui.dashFilters.q = searchInput.value;
        renderDashboardView(main);
        const again = document.getElementById("dash-search-input");
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }

    main.querySelectorAll("[data-dash-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.dashFilters.category = btn.getAttribute("data-dash-cat");
        renderDashboardView(main);
      });
    });

    main.querySelectorAll("[data-dash-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.dashFilters.status = btn.getAttribute("data-dash-status");
        renderDashboardView(main);
      });
    });

    const critBtn = document.getElementById("dash-toggle-critical");
    if (critBtn) {
      critBtn.addEventListener("click", () => {
        ui.dashFilters.onlyCritical = !ui.dashFilters.onlyCritical;
        renderDashboardView(main);
      });
    }

    const mineBtn = document.getElementById("dash-toggle-mine");
    if (mineBtn) {
      mineBtn.addEventListener("click", () => {
        ui.dashFilters.onlyMine = !ui.dashFilters.onlyMine;
        renderDashboardView(main);
      });
    }

    const resetBtn = document.getElementById("dash-reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ui.dashFilters = { q: "", category: "all", status: "all", onlyCritical: false, onlyMine: false };
        renderDashboardView(main);
      });
    }

    const pickBtn = document.getElementById("btn-pick-active");
    if (pickBtn) {
      pickBtn.addEventListener("click", () => {
        const pool = filtered.filter((r) => r.status !== "tuntas" && r.status !== "ditolak" && r.status !== "digabung");
        const target = pool[0] || active[0] || state.reports[0];
        if (target) navigate(`#laporan/${target.id}`);
      });
    }
  }

  /* ========================================================================
     VIEW 1: PETA LAPORAN PUBLIK (#peta)
     ======================================================================== */
  function getFilteredReports() {
    const { q, category, status, urgency } = ui.mapFilters;
    const query = q.trim().toLowerCase();
    return state.reports.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (status !== "all" && r.status !== status) return false;
      if (urgency !== "all" && (r.urgency || "normal") !== urgency) return false;
      if (query && !`${r.id} ${r.title} ${r.address} ${r.district}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }

  function renderMapView(main) {
    const filtered = getFilteredReports();
    const hasFilter = ui.mapFilters.q || ui.mapFilters.category !== "all" || ui.mapFilters.status !== "all" || ui.mapFilters.urgency !== "all";

    main.innerHTML = `
      <section class="map-workspace" aria-label="Peta Laporan Publik Kota Semarang">
        <h1 style="position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0);">Peta Laporan Publik Kota Semarang</h1>
        <div class="filter-strip" role="search">
          <label for="map-search" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari laporan</label>
          <input type="search" class="input" id="map-search" placeholder="Cari jalan, kelurahan, kode CVR..." value="${esc(ui.mapFilters.q)}" />
          <select class="select" id="map-cat" aria-label="Filter kategori">
            <option value="all">Semua Kategori</option>
            ${DATA.CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${ui.mapFilters.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
          <select class="select" id="map-status" aria-label="Filter status">
            <option value="all">Semua Status</option>
            <optgroup label="4 Status Utama">
              ${["diterima", "diverifikasi", "ditindaklanjuti", "tuntas"].map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
            </optgroup>
            <optgroup label="4 Status Pengecualian">
              ${["digabung", "dialihkan", "ditolak", "dibuka_kembali"].map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
            </optgroup>
          </select>
          <select class="select" id="map-urgency" aria-label="Filter urgensi">
            <option value="all">Semua Urgensi</option>
            <option value="kritis" ${ui.mapFilters.urgency === "kritis" ? "selected" : ""}>Urgensi Kritis</option>
            <option value="tinggi" ${ui.mapFilters.urgency === "tinggi" ? "selected" : ""}>Urgensi Tinggi</option>
            <option value="normal" ${ui.mapFilters.urgency === "normal" ? "selected" : ""}>Urgensi Normal</option>
          </select>
          ${hasFilter ? `<button type="button" class="btn btn-outline btn-sm" id="map-reset-filter">Reset Filter</button>` : ""}
        </div>

        <div class="map-legend" aria-label="Legenda kategori pin peta">
          <div class="map-legend-items">
            ${DATA.CATEGORIES.map((c) => `<span class="legend-item"><span class="legend-swatch" style="background:${c.color};"></span>${esc(c.label)}</span>`).join("")}
            <span class="legend-item"><span class="legend-swatch-critical"></span>Urgensi Kritis</span>
          </div>
          <button type="button" class="pulse-pause-btn" data-toggle-pulse aria-pressed="${ui.motionPaused}">${ui.motionPaused ? "Aktifkan Kedipan Kritis" : "Jeda Kedipan"}</button>
        </div>

        <div class="map-body">
          <div class="map-stage">
            <div class="map-layer-toggle" role="group" aria-label="Mode peta dasar">
              <button type="button" class="map-layer-btn ${ui.mapLayer === "standard" ? "is-active" : ""}" data-map-layer="standard" aria-pressed="${ui.mapLayer === "standard"}">Peta Jalan</button>
              <button type="button" class="map-layer-btn ${ui.mapLayer === "satellite" ? "is-active" : ""}" data-map-layer="satellite" aria-pressed="${ui.mapLayer === "satellite"}">Citra Satelit</button>
            </div>
            <div id="main-map"></div>
          </div>

          <aside class="map-sheet ${ui.sheetExpanded ? "is-expanded" : ""}" id="map-sheet" aria-label="Daftar laporan pada peta">
            <button type="button" class="sheet-handle-btn" id="sheet-toggle" aria-expanded="${ui.sheetExpanded}">
              <span class="sheet-pill" aria-hidden="true"></span>
              <span class="sheet-summary">
                <span class="tabular">${filtered.length} titik laporan</span>
                <span style="color:var(--navy-700);">${ui.sheetExpanded ? "Tutup Daftar" : "Buka Daftar"}</span>
              </span>
            </button>
            <div class="sheet-list" id="map-report-list">
              ${
                filtered.length === 0
                  ? `<div style="padding:24px 16px; text-align:center;">
                       <h2 style="font-size:var(--text-base); margin-bottom:6px;">Tidak ada titik yang cocok</h2>
                       <p class="field-hint" style="margin:0 auto 12px;">Ubah kata kunci atau reset filter untuk menampilkan seluruh laporan Kota Semarang.</p>
                       <button type="button" class="btn btn-outline btn-sm" id="empty-reset-btn">Tampilkan Semua</button>
                     </div>`
                  : filtered
                      .map(
                        (r) => `
                        <div class="ledger-row is-interactive ${ui.selectedReportId === r.id ? "is-selected" : ""}" data-report-id="${esc(r.id)}" tabindex="0" role="button" aria-label="Fokus peta ke ${esc(r.id)} ${esc(r.title)}">
                          <div class="ledger-main">
                            <div class="ledger-top">
                              <span class="dossier-code">${esc(r.id)}</span>
                              ${renderStatusBadge(r.status)}
                              ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                            </div>
                            <h2 class="ledger-title" style="font-size:var(--text-sm);">${esc(r.title)}</h2>
                            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:2px;">
                              ${renderCategoryTag(r.category)}
                              <a href="#laporan/${esc(r.id)}" class="prose-link" style="font-size:var(--text-xs);">Buka Detail</a>
                            </div>
                          </div>
                          ${r.beforePhoto ? `<div class="thumb-sm"><img src="${esc(r.afterPhoto || r.beforePhoto)}" alt="" width="52" height="52" loading="lazy" /></div>` : ""}
                        </div>`
                      )
                      .join("")
              }
            </div>
          </aside>
        </div>
      </section>
    `;

    main.querySelectorAll("[data-toggle-pulse]").forEach((b) => b.addEventListener("click", toggleMotionPause));
    document.getElementById("map-search").addEventListener("input", (e) => { ui.mapFilters.q = e.target.value; renderRoute(); });
    document.getElementById("map-cat").addEventListener("change", (e) => { ui.mapFilters.category = e.target.value; renderRoute(); });
    document.getElementById("map-status").addEventListener("change", (e) => { ui.mapFilters.status = e.target.value; renderRoute(); });
    document.getElementById("map-urgency").addEventListener("change", (e) => { ui.mapFilters.urgency = e.target.value; renderRoute(); });
    document.querySelectorAll("[data-map-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapLayer = btn.getAttribute("data-map-layer");
        renderRoute();
      });
    });

    const resetBtn = document.getElementById("map-reset-filter") || document.getElementById("empty-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all" };
        renderRoute();
      });
    }

    document.getElementById("sheet-toggle").addEventListener("click", () => {
      if (window.innerWidth >= 1024) return;
      ui.sheetExpanded = !ui.sheetExpanded;
      const sheet = document.getElementById("map-sheet");
      if (sheet) sheet.classList.toggle("is-expanded", ui.sheetExpanded);
    });

    const map = createLeafletMap("main-map", SEMARANG_CENTER, 12, ui.mapLayer);
    const markers = {};
    if (map) {
      filtered.forEach((r) => {
        const marker = window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) }).addTo(map);
        marker.bindPopup(
          `<div style="max-width:220px; font-family:var(--font-sans);">
            <div style="font-size:11px; font-weight:700; color:#4E6072; margin-bottom:3px;">${esc(r.id)} &middot; ${esc(getCategoryLabel(r.category))}${r.urgency === "kritis" && r.status !== "tuntas" ? " &middot; <span style='color:#A61E14;'>KRITIS</span>" : ""}</div>
            <div style="font-size:13px; font-weight:700; color:#0F1E2E; margin-bottom:5px; line-height:1.35;">${esc(r.title)}</div>
            <div style="font-size:12px; color:#4E6072; margin-bottom:8px;">${esc(r.address)}</div>
            <a href="#laporan/${esc(r.id)}" style="display:inline-block; padding:6px 10px; border-radius:6px; background:#12355B; color:#fff; font-size:12px; font-weight:600;">Buka Detail &amp; Bukti</a>
          </div>`,
          { maxWidth: 235, autoPanPaddingTopLeft: [16, 52], autoPanPaddingBottomRight: [52, 16] }
        );
        marker.on("click", () => {
          ui.selectedReportId = r.id;
          document.querySelectorAll("[data-report-id]").forEach((row) => {
            row.classList.toggle("is-selected", row.getAttribute("data-report-id") === r.id);
          });
        });
        markers[r.id] = marker;
      });
    }

    document.querySelectorAll("[data-report-id]").forEach((row) => {
      const focusPin = () => {
        const id = row.getAttribute("data-report-id");
        const r = findReport(id);
        if (!r) return;
        ui.selectedReportId = id;
        document.querySelectorAll("[data-report-id]").forEach((c) => c.classList.toggle("is-selected", c === row));
        if (map && markers[id]) {
          map.setView([r.lat, r.lng], 15, { animate: true });
          markers[id].openPopup();
        }
      };
      row.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        focusPin();
      });
      row.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.target.closest("a")) {
          e.preventDefault();
          focusPin();
        }
      });
    });
  }

  /* ========================================================================
     VIEW 1B: BUKU LAPORAN / TRIAGE DIRECTORY (#laporan)
     Research Basis: Scannable @container civic table + photo gallery toggle
     ======================================================================== */
  function renderReportsDirectoryView(main) {
    const filtered = getFilteredReports();

    const shortCatLabel = (catId) => {
      const map = { jalan: "Jalan", drainase: "Drainase", pju: "PJU", lingkungan: "Lingkungan", fasum: "Fasum" };
      return map[catId] || "Umum";
    };

    const stageStep = (status) => {
      if (status === "diterima") return 1;
      if (status === "diverifikasi" || status === "dialihkan" || status === "dibuka_kembali") return 2;
      if (status === "ditindaklanjuti") return 3;
      if (status === "tuntas") return 4;
      return 1;
    };

    const renderUrgMeter = (urg) => {
      const lvl = urg === "kritis" ? 3 : urg === "tinggi" ? 2 : 1;
      const lbl = urg === "kritis" ? "Kritis" : urg === "tinggi" ? "Tinggi" : "Normal";
      const cls = urg === "kritis" ? "is-kritis" : urg === "tinggi" ? "is-tinggi" : "";
      return `
        <span class="urg-meter ${cls}" aria-label="Urgensi ${lbl}">
          <span>${lbl}</span>
          <span class="urg-bars" aria-hidden="true">
            <i class="${lvl >= 1 ? "is-on" : ""}"></i>
            <i class="${lvl >= 2 ? "is-on" : ""}"></i>
            <i class="${lvl >= 3 ? "is-on" : ""}"></i>
          </span>
        </span>
      `;
    };

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Daftar Laporan Warga</h1>
            <p>8 status penanganan terbuka Kota Semarang untuk pemantauan publik dan triage petugas.</p>
          </div>
          <div class="chip-group" role="group" aria-label="Tampilan daftar">
            <button type="button" class="chip-btn ${ui.directoryMode === "table" ? "is-active" : ""}" data-dir-mode="table" aria-pressed="${ui.directoryMode === "table"}">Kartu Terstruktur</button>
            <button type="button" class="chip-btn ${ui.directoryMode === "gallery" ? "is-active" : ""}" data-dir-mode="gallery" aria-pressed="${ui.directoryMode === "gallery"}">Galeri Foto</button>
          </div>
        </div>

        <div class="panel panel-pad" style="padding:var(--s-3) var(--s-4); margin-bottom:var(--s-4); display:flex; flex-wrap:wrap; gap:var(--s-2); align-items:center;">
          <label for="dir-search" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari laporan</label>
          <input type="search" class="input" id="dir-search" style="max-width:250px;" placeholder="Cari jalan, kecamatan, CVR..." value="${esc(ui.mapFilters.q)}" />
          <select class="select" id="dir-cat" style="width:auto;" aria-label="Filter kategori">
            <option value="all">Semua Kategori</option>
            ${DATA.CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${ui.mapFilters.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
          <select class="select" id="dir-status" style="width:auto;" aria-label="Filter status">
            <option value="all">Semua Status</option>
            ${Object.keys(DATA.STATUS_META).map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
          </select>
          <select class="select" id="dir-urg" style="width:auto;" aria-label="Filter urgensi">
            <option value="all">Semua Urgensi</option>
            <option value="kritis" ${ui.mapFilters.urgency === "kritis" ? "selected" : ""}>Kritis</option>
            <option value="tinggi" ${ui.mapFilters.urgency === "tinggi" ? "selected" : ""}>Tinggi</option>
            <option value="normal" ${ui.mapFilters.urgency === "normal" ? "selected" : ""}>Normal</option>
          </select>
          <span class="tag-subtle tabular" style="margin-left:auto;">Menampilkan ${filtered.length} dari ${state.reports.length} laporan</span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state">
                 <h2>Tidak ada laporan sesuai filter</h2>
                 <p>Hapus filter aktif untuk melihat seluruh daftar laporan Kota Semarang.</p>
                 <button type="button" class="btn btn-outline btn-sm" id="dir-reset">Reset Filter</button>
               </div>`
            : ui.directoryMode === "table"
            ? `
              <div class="rep-sketch-grid" role="list" aria-label="Daftar laporan warga">
                ${filtered
                  .map((r) => {
                    const step = stageStep(r.status);
                    const isTuntas = r.status === "tuntas";
                    const isExc = ["ditolak", "digabung", "dialihkan", "dibuka_kembali"].includes(r.status);
                    const steps = ["Diterima", "Verifikasi", "Penanganan", "Tuntas"];
                    return `
                      <article class="rep-sketch-card" role="listitem">
                        <div class="rep-sketch-rail">
                          <span class="rep-sketch-rail-icon" style="color:${getCategoryColor(r.category)};" aria-hidden="true">${getCategoryIcon(r.category, 18)}</span>
                          <span class="rep-sketch-rail-lbl">${esc(shortCatLabel(r.category))}</span>
                        </div>
                        <div class="rep-sketch-body">
                          <div class="rep-sketch-top">
                            <div class="rep-sketch-top-left">
                              <span class="dossier-code">${esc(r.id)}</span>
                              ${renderStatusBadge(r.status)}
                            </div>
                            ${renderUrgMeter(r.urgency || "normal")}
                          </div>

                          <div>
                            <h2 class="ledger-title" style="font-size:var(--text-md);">${esc(r.title)}</h2>
                            <div class="tag-subtle" style="margin-top:var(--s-1);">${esc(r.address)} &middot; <span class="tabular">${esc(r.updatedAt.split(" ")[0])}</span></div>
                          </div>

                          <div class="rep-step-bar" aria-label="Tahap laporan">
                            ${steps
                              .map((lbl, idx) => {
                                const n = idx + 1;
                                const lineCls = n <= step ? (isTuntas ? "is-tuntas" : isExc ? "is-warn" : "is-done") : "";
                                return `
                                  <div class="rep-step-seg">
                                    <span class="rep-step-line ${lineCls}"></span>
                                    <span class="rep-step-lbl ${n === step ? "is-now" : ""}">${lbl}</span>
                                  </div>
                                `;
                              })
                              .join("")}
                          </div>

                          <div class="rep-sketch-foot">
                            <span class="tag-subtle">${esc(r.assignedTo)}</span>
                            <a href="#laporan/${esc(r.id)}" class="btn btn-primary btn-sm">Detail &rarr;</a>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join("")}
              </div>
            `
            : `
              <div class="grid-cards">
                ${filtered
                  .map(
                    (r) => `
                    <article class="panel" style="display:flex; flex-direction:column;">
                      ${
                        r.beforePhoto
                          ? `<div style="aspect-ratio:16/9; background:var(--surface-panel); border-bottom:1px solid var(--border-hairline); overflow:hidden;">
                               <img src="${esc(r.afterPhoto || r.beforePhoto)}" alt="${esc(r.title)}" width="480" height="270" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" />
                             </div>`
                          : ""
                      }
                      <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px; flex:1;">
                        <div class="ledger-top">
                          <span class="dossier-code">${esc(r.id)}</span>
                          ${renderStatusBadge(r.status)}
                          ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                        </div>
                        <h2 style="font-size:var(--text-base); line-height:1.35;">${esc(r.title)}</h2>
                        <p style="font-size:var(--text-xs); color:var(--ink-500);">${esc(r.address)}</p>
                        <div class="svc-foot" style="margin-top:auto;">
                          ${renderCategoryTag(r.category)}
                          <a href="#laporan/${esc(r.id)}" class="btn btn-primary btn-sm">Buka Detail</a>
                        </div>
                      </div>
                    </article>
                  `
                  )
                  .join("")}
              </div>
            `
        }
      </div>
    `;

    main.querySelectorAll("[data-dir-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.directoryMode = btn.getAttribute("data-dir-mode");
        renderRoute();
      });
    });
    document.getElementById("dir-search").addEventListener("input", (e) => { ui.mapFilters.q = e.target.value; renderRoute(); });
    document.getElementById("dir-cat").addEventListener("change", (e) => { ui.mapFilters.category = e.target.value; renderRoute(); });
    document.getElementById("dir-status").addEventListener("change", (e) => { ui.mapFilters.status = e.target.value; renderRoute(); });
    document.getElementById("dir-urg").addEventListener("change", (e) => { ui.mapFilters.urgency = e.target.value; renderRoute(); });
    const rst = document.getElementById("dir-reset");
    if (rst) rst.addEventListener("click", () => { ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all" }; renderRoute(); });
  }

  /* ========================================================================
     VIEW 2: DETAIL LAPORAN & BUKTI TUNTAS (#laporan/:id)
     ======================================================================== */
  function renderReportDetailView(main, reportId) {
    const r = findReport(reportId);
    if (!r) {
      main.innerHTML = `
        <div class="container">
          <div class="empty-state">
            <h1>Laporan tidak ditemukan</h1>
            <p>Kode laporan yang diminta tidak tercatat pada sesi aktif.</p>
            <a href="#peta" class="btn btn-primary">Kembali ke Peta</a>
          </div>
        </div>
      `;
      return;
    }

    const u = getUser();
    const isFollowed = state.followedIds.includes(r.id);
    const relatedTopic = state.discussions.find((d) => d.linkedReportId === r.id && !d.hiddenByModerator);
    const closeCheck = canCloseReport(r, u);

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" style="margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; gap:10px; align-items:center; font-size:var(--text-xs);">
            <a href="#peta" class="prose-link">Peta Laporan</a>
            <span aria-hidden="true">/</span>
            <a href="#laporan" class="prose-link">Buku Laporan</a>
            <span aria-hidden="true">/</span>
            <span class="dossier-code">${esc(r.id)}</span>
          </div>
          <span class="tag-subtle tabular">Pembaruan terakhir: ${esc(r.updatedAt)}</span>
        </nav>

        ${
          r.escalatedToAdmin
            ? `<div class="banner banner-danger" style="margin-bottom:16px;">
                 <div><strong>Eskalasi Admin Aktif:</strong> Laporan melewati <code>[BATAS WAKTU]</code> atau batas pengalihan 2x dan ditandai di antrean Admin.</div>
               </div>`
            : ""
        }

        ${
          r.status === "digabung" && r.mergedInto
            ? `<div class="banner banner-info" style="margin-bottom:16px;">
                 <div>
                   <strong>Laporan Digabung ke Induk ${esc(r.mergedInto)}:</strong>
                   Seluruh pembaruan penanganan dan foto bukti dipusatkan pada laporan induk.
                 </div>
                 <div style="display:flex; gap:8px; flex-wrap:wrap;">
                   <a href="#laporan/${esc(r.mergedInto)}" class="btn btn-primary btn-sm">Buka ${esc(r.mergedInto)}</a>
                   ${u.role === "admin" ? `<button type="button" class="btn btn-outline btn-sm" id="btn-unmerge">Pisahkan</button>` : ""}
                 </div>
               </div>`
            : ""
        }

        ${
          r.status === "ditolak"
            ? `<div class="banner banner-danger" style="margin-bottom:16px;">
                 <div>
                   <strong>Alasan Penolakan:</strong> ${esc(r.rejectReason || "Tidak memenuhi ketentuan layanan.")}
                   ${r.appealStatus === "pending" ? `<div style="margin-top:4px;">Status Banding: Menunggu keputusan Admin.</div>` : ""}
                   ${r.appealStatus === "rejected" ? `<div style="margin-top:4px;">Status Banding: Ditolak (Final).</div>` : ""}
                 </div>
                 ${
                   r.appealStatus === "none" && (u.role === "warga" || u.role === "guest")
                     ? `<button type="button" class="btn btn-outline btn-sm" id="btn-appeal">Ajukan Banding (1x)</button>`
                     : ""
                 }
               </div>`
            : ""
        }

        <div class="grid-12">
          <div class="col-8" style="display:flex; flex-direction:column; gap:18px;">
            <article class="panel panel-pad">
              <div class="ledger-top" style="margin-bottom:10px;">
                ${renderStatusBadge(r.status)}
                ${r.urgency === "kritis" ? `<span class="escalate-flag">Urgensi: Kritis</span>` : r.urgency === "tinggi" ? `<span class="badge badge-ditindaklanjuti">Urgensi: Tinggi</span>` : ""}
                ${renderCategoryTag(r.category)}
                <span class="tag-subtle">&middot; ${esc(r.district)}</span>
              </div>
              <h1 style="margin-bottom:10px;">${esc(r.title)}</h1>
              <p style="margin-bottom:14px;">${esc(r.description)}</p>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; border-top:1px solid var(--border-hairline); padding-top:12px; font-size:var(--text-xs);">
                <div><span class="tag-subtle">Pihak Berwenang</span><br/><strong>${esc(r.assignedTo)}</strong></div>
                <div><span class="tag-subtle">Identitas Pelapor</span><br/><strong>${esc(r.reporterPublicLabel)}</strong></div>
                <div><span class="tag-subtle">Riwayat Pengalihan</span><br/><strong class="tabular">${r.transferCount || 0} dari maks. 2 kali</strong></div>
              </div>
            </article>

            <!-- Evidence Photo / Before-After Slider -->
            <section class="panel" aria-label="Dokumentasi foto bukti">
              <div class="panel-head">
                <h2 class="panel-title">Dokumentasi &amp; Bukti Terbuka</h2>
                <span class="tag-subtle">Metadata EXIF dihapus otomatis</span>
              </div>
              <div class="panel-pad">
                ${
                  r.beforePhoto && r.afterPhoto
                    ? `
                      <div class="compare-box" id="compare-box">
                        <img src="${esc(r.afterPhoto)}" alt="Kondisi sesudah penanganan ${esc(r.id)}" width="760" height="475" fetchpriority="high" />
                        <div class="compare-before" id="compare-before" style="clip-path: inset(0 50% 0 0);">
                          <img src="${esc(r.beforePhoto)}" alt="Kondisi sebelum penanganan ${esc(r.id)}" width="760" height="475" />
                        </div>
                        <div class="compare-divider" id="compare-divider" style="left:50%;">
                          <div class="compare-knob" aria-hidden="true">&harr;</div>
                        </div>
                        <span class="compare-label compare-label-left">Sebelum</span>
                        <span class="compare-label compare-label-right">Sesudah (Tuntas)</span>
                        <input type="range" min="5" max="95" value="50" class="compare-range" id="compare-range" aria-label="Geser perbandingan foto sebelum dan sesudah" />
                      </div>
                      <p class="field-hint" style="margin-top:8px;">Geser pembatas tengah dengan kursor, sentuhan, atau tombol panah keyboard.</p>
                    `
                    : r.beforePhoto
                    ? `
                      <div style="border-radius:var(--r-sm); overflow:hidden; border:1px solid var(--border); aspect-ratio:16/10; background:var(--surface-panel);">
                        <img src="${esc(r.beforePhoto)}" alt="Foto kondisi laporan ${esc(r.id)}" width="760" height="475" fetchpriority="high" style="width:100%; height:100%; object-fit:cover; display:block;" />
                      </div>
                    `
                    : `<p class="field-hint">Laporan ini dikirim tanpa lampiran foto lapangan.</p>`
                }
              </div>
            </section>

            <!-- Chronological 8-Status Timeline -->
            <section class="panel" aria-label="Linimasa penanganan">
              <div class="panel-head">
                <h2 class="panel-title">Jejak Audit &amp; Riwayat Status (${r.timeline.length})</h2>
              </div>
              <div class="panel-pad">
                <ol class="timeline">
                  ${r.timeline
                    .map((ev) => {
                      const meta = DATA.STATUS_META[ev.status] || DATA.STATUS_META.diterima;
                      return `
                        <li class="timeline-item">
                          <span class="timeline-dot ${meta.dotClass}" aria-hidden="true"></span>
                          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:3px;">
                            <strong style="font-size:var(--text-sm);">${esc(meta.label)}</strong>
                            <span class="tag-subtle tabular">${esc(ev.at)}</span>
                          </div>
                          <p style="font-size:var(--text-sm); margin-bottom:2px;">${esc(ev.note)}</p>
                          <span class="tag-subtle">Pelaksana: ${esc(ev.actor)}</span>
                        </li>
                      `;
                    })
                    .join("")}
                </ol>
              </div>
            </section>
          </div>

          <aside class="col-4 sticky-col" style="display:flex; flex-direction:column; gap:16px;">
            <section class="panel">
              <div class="panel-head">
                <h2 class="panel-title">Titik Koordinat</h2>
                <span class="tag-subtle tabular">${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}</span>
              </div>
              <div style="height:200px; border-bottom:1px solid var(--border);">
                <div id="detail-map"></div>
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px;">
                <p style="font-size:var(--text-xs); color:var(--ink-700); margin-bottom:4px;">${esc(r.address)}</p>
                <button type="button" class="btn ${isFollowed ? "btn-teal" : "btn-outline"} btn-block" id="btn-follow">
                  ${isFollowed ? `Dipantau (${r.followers} warga)` : `Ikut Pantau (${r.followers} warga)`}
                </button>
                ${
                  r.status === "tuntas" && (u.role === "warga" || u.role === "guest")
                    ? `<button type="button" class="btn btn-danger-outline btn-block" id="btn-dispute">Belum Selesai? Sanggah</button>
                       <span class="field-hint" style="text-align:center;">Batas waktu sanggah: ${esc(r.disputeWindowLabel || "[BATAS SANGGAH]")}</span>`
                    : ""
                }
                ${
                  relatedTopic
                    ? `<a href="#musyawarah/${esc(relatedTopic.id)}" class="btn btn-outline btn-block">Diskusi Musyawarah (${relatedTopic.comments.length})</a>`
                    : `<a href="#musyawarah" class="btn btn-ghost btn-block">Bahas di Ruang Musyawarah</a>`
                }
              </div>
            </section>

            ${renderContextualRoleActions(r, u, closeCheck)}
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("detail-map", [r.lat, r.lng], 15, "standard");
    if (map) {
      window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) }).addTo(map);
    }

    const range = document.getElementById("compare-range");
    if (range) {
      range.addEventListener("input", () => {
        const val = Number(range.value);
        const before = document.getElementById("compare-before");
        const divider = document.getElementById("compare-divider");
        if (before) before.style.clipPath = `inset(0 ${100 - val}% 0 0)`;
        if (divider) divider.style.left = `${val}%`;
      });
    }

    document.getElementById("btn-follow").addEventListener("click", () => {
      if (state.followedIds.includes(r.id)) {
        state.followedIds = state.followedIds.filter((id) => id !== r.id);
        r.followers = Math.max(0, r.followers - 1);
        showToast(`Berhenti memantau ${r.id}.`);
      } else {
        state.followedIds.push(r.id);
        r.followers += 1;
        showToast(`Memantau pembaruan ${r.id}.`);
      }
      saveState();
      renderRoute();
    });

    const disputeBtn = document.getElementById("btn-dispute");
    if (disputeBtn) disputeBtn.addEventListener("click", () => actionDisputeTuntas(r.id));
    const appealBtn = document.getElementById("btn-appeal");
    if (appealBtn) appealBtn.addEventListener("click", () => actionSubmitAppeal(r.id));
    const unmergeBtn = document.getElementById("btn-unmerge");
    if (unmergeBtn) unmergeBtn.addEventListener("click", () => actionUnmergeReport(r.id));

    bindContextualRoleActionEvents(r.id);
  }

  function renderContextualRoleActions(r, u, closeCheck) {
    if (u.role === "guest" || u.role === "warga") return "";
    const btns = [];
    if ((u.role === "komunitas" || u.role === "admin") && r.status === "diterima") {
      btns.push(`<button type="button" class="btn btn-primary btn-block" data-act="verify">Verifikasi Lapangan</button>`);
      btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="merge">Gabungkan Duplikat</button>`);
    }
    if (u.role === "admin" && r.status === "diverifikasi") {
      btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="unverify">Batalkan Verifikasi</button>`);
    }
    if ((u.role === "petugas" && r.assignedTo === u.agency) || u.role === "admin") {
      if (r.status === "diverifikasi") {
        btns.push(`<button type="button" class="btn btn-primary btn-block" data-act="followup">Mulai Tindaklanjuti</button>`);
      }
      if (r.status === "diverifikasi" || r.status === "ditindaklanjuti") {
        btns.push(`<button type="button" class="btn btn-outline btn-block" data-act="transfer">Alihkan Dinas (${r.transferCount || 0}/2)</button>`);
      }
    }
    if (u.role === "petugas" || u.role === "komunitas") {
      if (r.status === "diverifikasi" || r.status === "ditindaklanjuti") {
        if (closeCheck.ok) {
          btns.push(`<button type="button" class="btn btn-teal btn-block" data-act="close">Unggah Bukti &amp; Tuntas</button>`);
        } else {
          btns.push(`<button type="button" class="btn btn-outline btn-block" disabled>Tutup Tuntas (Terkunci)</button>`);
          btns.push(`<p class="field-hint">${esc(closeCheck.reason)}</p>`);
        }
      }
    }
    if (u.role === "admin" && (r.status === "diterima" || r.status === "diverifikasi")) {
      btns.push(`<button type="button" class="btn btn-danger-outline btn-block" data-act="reject">Tolak Laporan</button>`);
    }
    if (btns.length === 0) return "";
    return `
      <section class="panel">
        <div class="panel-head"><h2 class="panel-title">Tindakan ${esc(u.shortRole)}</h2></div>
        <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px;">${btns.join("")}</div>
      </section>
    `;
  }

  function bindContextualRoleActionEvents(reportId) {
    document.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        if (act === "verify") actionVerifyReport(reportId);
        if (act === "unverify") actionCancelVerify(reportId);
        if (act === "merge") actionMergeReport(reportId);
        if (act === "followup") actionStartFollowUp(reportId);
        if (act === "transfer") actionTransferReport(reportId);
        if (act === "close") actionCloseTuntas(reportId);
        if (act === "reject") actionRejectReport(reportId);
      });
    });
  }

  /* ========================================================================
     VIEW 3: BUAT LAPORAN BARU < 60 DETIK (#lapor)
     Research Basis: FixMyStreet existing-pins overlay + landmark quick jump + inline errors
     ======================================================================== */
  function renderCreateReportView(main) {
    let rawSaved = null;
    try { rawSaved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (_) {}
    const saved = rawSaved || {
      lat: -6.9906,
      lng: 110.4231,
      district: "Kec. Semarang Tengah",
      address: "Kawasan Simpang Lima, Kec. Semarang Tengah",
      category: "jalan",
      urgency: "normal",
      title: "",
      description: "",
      photoDataUrl: ""
    };

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Buat Laporan Baru</h1>
            <p>Geser pin lokasi pada peta, pilih kategori isu, lampirkan foto, dan tulis keterangan singkat. Sistem otomatis mengarahkan ke dinas terkait.</p>
          </div>
          <span class="dossier-code" id="draft-indicator">Draf otomatis aktif</span>
        </div>

        <div class="banner banner-danger" style="margin-bottom:18px;" role="alert">
          <div>
            <strong>Keadaan darurat jiwa (kebakaran, kecelakaan berat, medis)?</strong>
            Jangan menunggu antrean peta. Hubungi langsung <strong>${esc(DATA.EMERGENCY_NUMBER)}</strong>.
          </div>
        </div>

        <form id="create-report-form" class="grid-12" novalidate>
          <div class="col-7" style="display:flex; flex-direction:column; gap:18px;">
            <section class="panel">
              <div class="panel-head">
                <h2 class="panel-title">1. Titik Lokasi &amp; Pemeriksaan Duplikat</h2>
                <button type="button" class="btn btn-outline btn-sm" id="btn-browser-gps">Gunakan Lokasi Saya</button>
              </div>
              <div style="padding:10px var(--s-4); border-bottom:1px solid var(--border-hairline); display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                <span class="tag-subtle">Lompat cepat:</span>
                ${LANDMARKS.map((lm, idx) => `<button type="button" class="pulse-pause-btn" data-lm-idx="${idx}">${esc(lm.label)}</button>`).join("")}
              </div>
              <div style="height:270px; border-bottom:1px solid var(--border);">
                <div id="picker-map"></div>
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:12px;">
                <p class="field-hint">Pin kecil pada peta menunjukkan laporan aktif warga lain. Geser pin utama atau ketuk peta untuk menandai titik tepat masalah.</p>
                <div id="dup-warning-box"></div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px;">
                  <div class="field">
                    <label class="field-label" for="rep-district">Kecamatan</label>
                    <select class="select" id="rep-district">
                      ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${saved.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="field">
                    <label class="field-label" for="rep-coords">Koordinat Terkunci</label>
                    <input class="input tabular" id="rep-coords" readonly value="${saved.lat.toFixed(5)}, ${saved.lng.toFixed(5)}" />
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="rep-address">Patokan Lokasi / Nama Jalan (Wajib)</label>
                  <input class="input" id="rep-address" required value="${esc(saved.address)}" placeholder="Contoh: Depan Halte Jl. Pandanaran KM 2" />
                  <span class="field-error" id="err-address" hidden></span>
                </div>
              </div>
            </section>

            <section class="panel">
              <div class="panel-head"><h2 class="panel-title">2. Kategori &amp; Tingkat Urgensi</h2></div>
              <div class="panel-pad" style="display:flex; flex-direction:column; gap:14px;">
                <div class="field">
                  <span class="field-label" id="cat-group-lbl">Pilih Kategori Masalah</span>
                  <div class="chip-group" role="group" aria-labelledby="cat-group-lbl" id="cat-chips">
                    ${DATA.CATEGORIES.map(
                      (c) => `<button type="button" class="chip-btn ${saved.category === c.id ? "is-active" : ""}" data-cat="${esc(c.id)}" aria-pressed="${saved.category === c.id}">
                        <span class="cat-dot" style="background:${c.color}; display:inline-block; margin-right:6px;"></span>${esc(c.label)}
                      </button>`
                    ).join("")}
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="rep-urgency">Tingkat Urgensi Lapangan</label>
                  <select class="select" id="rep-urgency">
                    <option value="normal" ${saved.urgency === "normal" ? "selected" : ""}>Normal (keluhan rutin fasilitas atau kebersihan)</option>
                    <option value="tinggi" ${saved.urgency === "tinggi" ? "selected" : ""}>Tinggi (mengganggu kelancaran akses harian warga)</option>
                    <option value="kritis" ${saved.urgency === "kritis" ? "selected" : ""}>Kritis (membahayakan keselamatan langsung, pin berkedip di peta)</option>
                  </select>
                </div>
              </div>
            </section>
          </div>

          <div class="col-5 sticky-col">
            <section class="panel">
              <div class="panel-head"><h2 class="panel-title">3. Bukti Foto &amp; Keterangan</h2></div>
              <div class="panel-pad" style="display:flex; flex-direction:column; gap:14px;">
                <div class="field">
                  <label class="field-label" for="rep-photo">Foto Kondisi Lapangan</label>
                  <input class="input" id="rep-photo" type="file" accept="image/*" />
                  <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:4px;">
                    <button type="button" class="btn btn-outline btn-sm" id="btn-sample-photo">Gunakan Foto Contoh</button>
                    <span class="field-hint" id="rep-photo-status">${saved.photoDataUrl ? "Foto siap dikirim (EXIF dihapus)." : "Belum ada foto dipilih."}</span>
                  </div>
                  <p class="field-hint" style="margin-top:4px;">Metadata GPS dan kamera dihapus otomatis sebelum unggah. Hindari memotret wajah warga atau pelat nomor dari dekat.</p>
                </div>

                <div class="field">
                  <label class="field-label" for="rep-title">Judul Singkat (Opsional)</label>
                  <input class="input" id="rep-title" maxlength="90" value="${esc(saved.title)}" placeholder="Kosongkan bila ingin dibuat otomatis dari kategori" />
                </div>

                <div class="field">
                  <label class="field-label" for="rep-desc">Deskripsi Kondisi (Wajib, maks. 280 karakter)</label>
                  <textarea class="textarea" id="rep-desc" maxlength="280" required placeholder="Jelaskan kondisi dan ukuran masalah agar petugas membawa peralatan yang tepat.">${esc(saved.description)}</textarea>
                  <div style="display:flex; justify-content:space-between; gap:8px;">
                    <span class="field-error" id="err-desc" hidden></span>
                    <span class="field-hint tabular" style="margin-left:auto;" id="desc-count">${(saved.description || "").length}/280</span>
                  </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:8px; padding-top:4px;">
                  <button type="submit" class="btn btn-action btn-block">Kirim Laporan</button>
                  <button type="button" class="btn btn-outline btn-block" id="btn-save-draft">Simpan ke Draf Offline</button>
                </div>
              </div>
            </section>
          </div>
        </form>
      </div>
    `;

    let draftState = { ...saved };
    let marker = null;

    function syncDraft() {
      draftState.district = document.getElementById("rep-district").value;
      draftState.address = document.getElementById("rep-address").value;
      draftState.urgency = document.getElementById("rep-urgency").value;
      draftState.title = document.getElementById("rep-title").value;
      draftState.description = document.getElementById("rep-desc").value;
      saveDraft(draftState);
      if (marker) {
        marker.setIcon(createPinIcon({ category: draftState.category, status: "diterima", urgency: draftState.urgency }));
      }
      const ind = document.getElementById("draft-indicator");
      if (ind) ind.textContent = `Tersimpan ${nowLabel().slice(11)}`;
    }

    function checkNearbyDuplicates() {
      const box = document.getElementById("dup-warning-box");
      if (!box) return;
      const nearby = state.reports.filter(
        (r) =>
          r.status !== "tuntas" &&
          r.status !== "ditolak" &&
          r.status !== "digabung" &&
          haversineMeters(draftState.lat, draftState.lng, r.lat, r.lng) <= 350
      );
      if (nearby.length === 0) {
        box.innerHTML = "";
        return;
      }
      const first = nearby[0];
      const distM = Math.round(haversineMeters(draftState.lat, draftState.lng, first.lat, first.lng));
      box.innerHTML = `
        <div class="banner banner-warning">
          <div>
            <strong>Ditemukan laporan aktif berjarak ~${distM} m (${esc(first.id)}):</strong>
            "${esc(first.title)}" (${esc(DATA.STATUS_META[first.status].label)}). Ikut pantau laporan tersebut bila merujuk titik yang sama.
          </div>
          <a href="#laporan/${esc(first.id)}" class="btn btn-outline btn-sm">Ikut Pantau ${esc(first.id)}</a>
        </div>
      `;
    }

    const map = createLeafletMap("picker-map", [draftState.lat, draftState.lng], 15, "standard");
    if (map) {
      // FixMyStreet UX research: render existing active reports as subtle reference pins on the picker map
      state.reports
        .filter((r) => r.status !== "ditolak" && r.status !== "digabung")
        .forEach((r) => {
          window.L.marker([r.lat, r.lng], { icon: createPinIcon(r, true) })
            .addTo(map)
            .bindPopup(
              `<div style="max-width:200px; font-family:var(--font-sans);">
                <div style="font-size:11px; font-weight:700; color:#4E6072;">Laporan Aktif: ${esc(r.id)}</div>
                <div style="font-size:12px; font-weight:700; margin:3px 0 6px;">${esc(r.title)}</div>
                <a href="#laporan/${esc(r.id)}" style="font-size:11.5px; font-weight:700; color:#12355B; text-decoration:underline;">Ikut Pantau Laporan Ini</a>
              </div>`
            );
        });

      marker = window.L.marker([draftState.lat, draftState.lng], {
        draggable: true,
        zIndexOffset: 500,
        icon: createPinIcon({ category: draftState.category, status: "diterima", urgency: draftState.urgency || "normal" })
      }).addTo(map);

      const onMove = (latlng) => {
        draftState.lat = latlng.lat;
        draftState.lng = latlng.lng;
        document.getElementById("rep-coords").value = `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`;
        checkNearbyDuplicates();
        syncDraft();
      };
      marker.on("dragend", () => onMove(marker.getLatLng()));
      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        onMove(e.latlng);
      });
    }
    checkNearbyDuplicates();

    main.querySelectorAll("[data-lm-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lm = LANDMARKS[Number(btn.getAttribute("data-lm-idx"))];
        if (!lm) return;
        draftState.lat = lm.lat;
        draftState.lng = lm.lng;
        document.getElementById("rep-district").value = lm.district;
        document.getElementById("rep-address").value = lm.address;
        document.getElementById("rep-coords").value = `${lm.lat.toFixed(5)}, ${lm.lng.toFixed(5)}`;
        if (map && marker) {
          marker.setLatLng([lm.lat, lm.lng]);
          map.setView([lm.lat, lm.lng], 15);
        }
        checkNearbyDuplicates();
        syncDraft();
      });
    });

    document.getElementById("btn-browser-gps").addEventListener("click", () => {
      const applyLoc = (lat, lng, msg) => {
        draftState.lat = lat;
        draftState.lng = lng;
        if (map && marker) {
          marker.setLatLng([lat, lng]);
          map.setView([lat, lng], 16);
        }
        document.getElementById("rep-coords").value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        checkNearbyDuplicates();
        syncDraft();
        showToast(msg);
      };
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => applyLoc(pos.coords.latitude, pos.coords.longitude, "Titik dipusatkan ke lokasi perangkat Anda."),
          () => applyLoc(-6.9905, 110.4230, "Akses GPS tidak diizinkan; dipusatkan ke Simpang Lima.")
        );
      } else {
        applyLoc(-6.9905, 110.4230, "Dipusatkan ke titik referensi Simpang Lima.");
      }
    });

    document.querySelectorAll("#cat-chips .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftState.category = btn.getAttribute("data-cat");
        document.querySelectorAll("#cat-chips .chip-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        syncDraft();
      });
    });

    ["rep-district", "rep-address", "rep-urgency", "rep-title", "rep-desc"].forEach((id) => {
      document.getElementById(id).addEventListener("input", () => {
        if (id === "rep-address") document.getElementById("err-address").hidden = true;
        if (id === "rep-desc") {
          document.getElementById("err-desc").hidden = true;
          document.getElementById("desc-count").textContent = `${document.getElementById(id).value.length}/280`;
        }
        syncDraft();
      });
    });

    document.getElementById("btn-sample-photo").addEventListener("click", () => {
      draftState.photoDataUrl = "assets/img/report-pju.jpg";
      document.getElementById("rep-photo-status").textContent = "Foto contoh siap digunakan (EXIF dihapus).";
      syncDraft();
    });

    document.getElementById("rep-photo").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        draftState.photoDataUrl = await stripExifAndCompress(file);
        document.getElementById("rep-photo-status").textContent = "Foto dikompresi dan metadata EXIF dihapus.";
        syncDraft();
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById("btn-save-draft").addEventListener("click", () => {
      syncDraft();
      showToast("Draf tersimpan di perangkat untuk dilanjutkan kapan saja.");
    });

    document.getElementById("create-report-form").addEventListener("submit", (e) => {
      e.preventDefault();
      syncDraft();
      let hasErr = false;
      if (!draftState.address.trim()) {
        const el = document.getElementById("err-address");
        el.textContent = "Isi patokan lokasi atau nama jalan agar petugas menemukan titik masalah.";
        el.hidden = false;
        hasErr = true;
      }
      if (!draftState.description.trim()) {
        const el = document.getElementById("err-desc");
        el.textContent = "Tuliskan deskripsi singkat kondisi di lapangan.";
        el.hidden = false;
        hasErr = true;
      }
      if (hasErr) return;

      requireLoginOrRun("mengirim laporan baru", () => {
        const catObj = getCategory(draftState.category);
        const nextNum = String(state.reports.length + 1).padStart(3, "0");
        const newId = `CVR-${nextNum}`;
        const t = nowLabel();
        const newReport = {
          id: newId,
          title: draftState.title.trim() || `${catObj.label} di ${draftState.address.trim().slice(0, 48)}`,
          category: draftState.category,
          urgency: draftState.urgency || "normal",
          status: "diterima",
          district: draftState.district,
          address: draftState.address.trim(),
          lat: draftState.lat,
          lng: draftState.lng,
          createdAt: t,
          updatedAt: t,
          description: draftState.description.trim(),
          reporterId: getUser().id,
          reporterPublicLabel: "Pelapor Terverifikasi (Identitas Dilindungi)",
          assignedTo: catObj.defaultAgency,
          verifierId: null,
          closerId: null,
          followers: 1,
          beforePhoto: draftState.photoDataUrl || "assets/img/prop-mobility.jpg",
          afterPhoto: null,
          transferCount: 0,
          isOverdue: false,
          escalatedToAdmin: false,
          mergedInto: null,
          previousStatus: null,
          rejectReason: null,
          appealStatus: "none",
          appealReason: null,
          timeline: [
            {
              at: t,
              status: "diterima",
              actor: "Sistem CIVORA",
              note: "Laporan masuk dari warga (identitas dilindungi, metadata EXIF dibersihkan otomatis)."
            }
          ]
        };
        state.reports.unshift(newReport);
        state.followedIds.push(newId);
        addAudit(`Warga mengirim laporan baru ${newId} (${draftState.district}).`);
        addNotification(`Laporan ${newId} diterima dan menunggu pemeriksaan awal.`, `#laporan/${newId}`);
        saveState();
        clearDraft();
        showToast(`Laporan ${newId} tercatat.`);
        window.location.hash = `#laporan/${newId}`;
      });
    });
  }

  /* ========================================================================
     VIEW 4: LAYANAN HARIAN SATU PINTU (#layanan & #layanan/:slug)
     Research Basis: Distinct structures for Digital Form vs Directory Ledger
     ======================================================================== */
  function renderServicesView(main) {
    const q = ui.serviceFilters.q.trim().toLowerCase();
    const list = DATA.SERVICES.filter((s) => {
      if (ui.serviceFilters.type !== "all" && s.type !== ui.serviceFilters.type) return false;
      if (q && !`${s.title} ${s.category} ${s.summary} ${s.agency}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const digitalList = list.filter((s) => s.type === "formulir_digital");
    const loketList = list.filter((s) => s.type === "katalog_loket");

    main.innerHTML = `
      <div class="container">
        <section class="svc-intro" aria-label="Pengantar layanan harian">
          <div class="svc-intro-copy">
            <h1>Layanan Harian Warga</h1>
            <p>Pengajuan daring disertai nomor lacak untuk dinas yang telah siap, serta direktori syarat dokumen dan titik loket resmi Kota Semarang.</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:4px;">
              <label for="svc-search" style="position:absolute; width:1px; height:1px; overflow:hidden;">Cari layanan</label>
              <input type="search" class="input" id="svc-search" style="max-width:280px;" placeholder="Cari surat, sampah, loket..." value="${esc(ui.serviceFilters.q)}" />
              <a href="#akun" class="btn btn-outline btn-sm">Lacak Pengajuan (${state.serviceTickets.length})</a>
            </div>
          </div>
          <div class="svc-intro-art">
            <img src="assets/img/svc-hero.jpg" alt="Ilustrasi pelayanan warga terpadu Kota Semarang" width="640" height="360" fetchpriority="high" />
          </div>
        </section>

        <div class="chip-group" style="margin-bottom:20px;" role="group" aria-label="Filter jenis layanan">
          <button type="button" class="chip-btn ${ui.serviceFilters.type === "all" ? "is-active" : ""}" data-stype="all" aria-pressed="${ui.serviceFilters.type === "all"}">Semua (${DATA.SERVICES.length})</button>
          <button type="button" class="chip-btn ${ui.serviceFilters.type === "formulir_digital" ? "is-active" : ""}" data-stype="formulir_digital" aria-pressed="${ui.serviceFilters.type === "formulir_digital"}">Formulir Digital</button>
          <button type="button" class="chip-btn ${ui.serviceFilters.type === "katalog_loket" ? "is-active" : ""}" data-stype="katalog_loket" aria-pressed="${ui.serviceFilters.type === "katalog_loket"}">Katalog &amp; Loket</button>
        </div>

        ${
          list.length === 0
            ? `<div class="empty-state">
                 <h2>Layanan tidak ditemukan</h2>
                 <p>Tidak ada layanan yang cocok dengan kata kunci tersebut.</p>
                 <button type="button" class="btn btn-outline btn-sm" id="svc-reset">Tampilkan Semua Layanan</button>
               </div>`
            : `
              ${
                digitalList.length > 0
                  ? `
                    <section style="margin-bottom:28px;">
                      <div class="section-head">
                        <h2>Pengajuan Daring &amp; Pelacakan</h2>
                        <span class="tag-subtle">Formulir terintegrasi dengan nomor lacak akun</span>
                      </div>
                      <div class="grid-cards">
                        ${digitalList
                          .map(
                            (s) => `
                            <article class="svc-digital-card">
                              <div class="svc-digital-media">
                                <img src="${esc(s.illustration || "assets/img/svc-admin.jpg")}" alt="${esc(s.title)}" width="380" height="240" loading="lazy" />
                              </div>
                              <div class="svc-digital-body">
                                <div>
                                  <div class="ledger-top" style="margin-bottom:6px;">
                                    <span class="badge badge-tuntas">${esc(s.typeLabel)}</span>
                                    <span class="tag-subtle">${esc(s.agency)}</span>
                                  </div>
                                  <h3 style="margin-bottom:6px;">${esc(s.title)}</h3>
                                  <p style="font-size:var(--text-sm);">${esc(s.summary)}</p>
                                </div>
                                <div class="svc-foot">
                                  <span class="tag-subtle">${esc(s.sla)}</span>
                                  <a href="#layanan/${esc(s.slug)}" class="btn btn-primary btn-sm">Isi Formulir</a>
                                </div>
                              </div>
                            </article>
                          `
                          )
                          .join("")}
                      </div>
                    </section>
                  `
                  : ""
              }

              ${
                loketList.length > 0
                  ? `
                    <section>
                      <div class="section-head">
                        <h2>Direktori Syarat &amp; Loket Tatap Muka</h2>
                        <span class="tag-subtle">Panduan dokumen resmi sebelum datang ke loket</span>
                      </div>
                      <div class="ledger">
                        ${loketList
                          .map(
                            (s) => `
                            <div class="ledger-row" style="align-items:center;">
                              <div class="thumb-md"><img src="${esc(s.illustration || "assets/img/svc-health.jpg")}" alt="" width="72" height="72" loading="lazy" /></div>
                              <div class="ledger-main">
                                <div class="ledger-top">
                                  <span class="badge badge-diverifikasi">${esc(s.typeLabel)}</span>
                                  <span class="tag-subtle">${esc(s.agency)} &middot; ${esc(s.sla)}</span>
                                </div>
                                <h3 class="ledger-title">${esc(s.title)}</h3>
                                <div class="ledger-sub">${esc(s.summary)} Lokasi: <strong>${esc(s.loketAddress)}</strong></div>
                              </div>
                              <a href="#layanan/${esc(s.slug)}" class="btn btn-outline btn-sm">Syarat &amp; Peta</a>
                            </div>
                          `
                          )
                          .join("")}
                      </div>
                    </section>
                  `
                  : ""
              }
            `
        }
      </div>
    `;

    document.getElementById("svc-search").addEventListener("input", (e) => { ui.serviceFilters.q = e.target.value; renderRoute(); });
    document.querySelectorAll("[data-stype]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.serviceFilters.type = btn.getAttribute("data-stype");
        renderRoute();
      });
    });
    const rst = document.getElementById("svc-reset");
    if (rst) rst.addEventListener("click", () => { ui.serviceFilters = { q: "", type: "all" }; renderRoute(); });
  }

  function renderServiceDetailView(main, slug) {
    const s = DATA.SERVICES.find((x) => x.slug === slug);
    if (!s) {
      window.location.hash = "#layanan";
      return;
    }

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" style="margin-bottom:14px; font-size:var(--text-xs); display:flex; gap:8px; align-items:center;">
          <a href="#layanan" class="prose-link">Layanan Harian</a>
          <span aria-hidden="true">/</span>
          <span>${esc(s.category)}</span>
        </nav>

        <div class="grid-12">
          <div class="col-7" style="display:flex; flex-direction:column; gap:18px;">
            <article class="panel">
              ${
                s.illustration
                  ? `<div style="aspect-ratio:16/7; background:var(--surface-panel); border-bottom:1px solid var(--border); overflow:hidden;">
                       <img src="${esc(s.illustration)}" alt="${esc(s.title)}" width="720" height="315" fetchpriority="high" style="width:100%; height:100%; object-fit:cover; display:block;" />
                     </div>`
                  : ""
              }
              <div class="panel-pad">
                <div class="ledger-top" style="margin-bottom:8px;">
                  <span class="badge ${s.type === "formulir_digital" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(s.typeLabel)}</span>
                  <span class="tag-subtle">${esc(s.agency)}</span>
                </div>
                <h1 style="margin-bottom:10px;">${esc(s.title)}</h1>
                <p style="margin-bottom:16px;">${esc(s.summary)}</p>

                <h2 style="font-size:var(--text-md); margin-bottom:8px;">Persyaratan Dokumen</h2>
                <ul style="margin:0 0 16px 18px; padding:0; color:var(--ink-700); font-size:var(--text-sm); display:flex; flex-direction:column; gap:6px;">
                  ${s.requirements.map((req) => `<li>${esc(req)}</li>`).join("")}
                </ul>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:10px; border-top:1px solid var(--border-hairline); padding-top:12px; font-size:var(--text-xs);">
                  <div><span class="tag-subtle">Standar Waktu</span><br/><strong>${esc(s.sla)}</strong></div>
                  <div><span class="tag-subtle">Ketentuan Biaya</span><br/><strong>${esc(s.fee)}</strong></div>
                  <div><span class="tag-subtle">Jam Layanan</span><br/><strong>${esc(s.hours)}</strong></div>
                </div>
              </div>
            </article>

            ${
              s.type === "formulir_digital"
                ? `
                  <section class="panel">
                    <div class="panel-head"><h2 class="panel-title">Formulir Pengajuan Daring</h2></div>
                    <div class="panel-pad">
                      <form id="svc-apply-form" class="field" style="gap:12px;" novalidate>
                        <div class="field">
                          <label class="field-label" for="svc-name">Nama Lengkap Pemohon (Tidak ditampilkan publik)</label>
                          <input class="input" id="svc-name" required placeholder="Nama sesuai KTP" />
                          <span class="field-error" id="err-svc-name" hidden></span>
                        </div>
                        <div class="field">
                          <label class="field-label" for="svc-district">Kecamatan Domisili</label>
                          <select class="select" id="svc-district">
                            ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                          </select>
                        </div>
                        <div class="field">
                          <label class="field-label" for="svc-note">Rincian Keperluan Pengajuan</label>
                          <textarea class="textarea" id="svc-note" required placeholder="Jelaskan keperluan permohonan secara ringkas."></textarea>
                          <span class="field-error" id="err-svc-note" hidden></span>
                        </div>
                        <button type="submit" class="btn btn-primary">Kirim Pengajuan &amp; Terbitkan Nomor Lacak</button>
                      </form>
                    </div>
                  </section>
                `
                : `
                  <div class="banner banner-info">
                    <div><strong>Pelayanan Tatap Muka di Loket:</strong> Siapkan dokumen persyaratan di atas dan kunjungi loket resmi ${esc(s.agency)} sesuai titik peta.</div>
                  </div>
                `
            }
          </div>

          <aside class="col-5 sticky-col">
            <section class="panel">
              <div class="panel-head"><h2 class="panel-title">Titik Loket Resmi</h2></div>
              <div style="height:220px; border-bottom:1px solid var(--border);"><div id="service-map"></div></div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:10px;">
                <p style="font-size:var(--text-sm);">${esc(s.loketAddress)}</p>
                <button type="button" class="btn btn-outline btn-block" id="btn-copy-loket">Salin Alamat Loket</button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("service-map", [s.lat, s.lng], 15, "standard");
    if (map) {
      window.L.marker([s.lat, s.lng], { icon: createPinIcon("diverifikasi") }).addTo(map);
    }

    document.getElementById("btn-copy-loket").addEventListener("click", () => {
      if (navigator.clipboard) navigator.clipboard.writeText(s.loketAddress).catch(() => {});
      showToast("Alamat loket disalin ke papan klip.");
    });

    const form = document.getElementById("svc-apply-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("svc-name").value.trim();
        const note = document.getElementById("svc-note").value.trim();
        let bad = false;
        if (!name) {
          const el = document.getElementById("err-svc-name");
          el.textContent = "Nama pemohon wajib diisi untuk verifikasi petugas.";
          el.hidden = false;
          bad = true;
        }
        if (!note) {
          const el = document.getElementById("err-svc-note");
          el.textContent = "Rincian keperluan wajib diisi.";
          el.hidden = false;
          bad = true;
        }
        if (bad) return;

        requireLoginOrRun("mengajukan permohonan layanan", () => {
          const id = `LYN-2026-${String(state.serviceTickets.length + 1).padStart(2, "0")}`;
          state.serviceTickets.unshift({
            id,
            serviceSlug: s.slug,
            serviceTitle: s.title,
            agency: s.agency,
            applicantId: getUser().id,
            status: "Diterima",
            createdAt: nowLabel(),
            note
          });
          addAudit(`Pengajuan layanan ${id} (${s.slug}) dikirim.`);
          addNotification(`Nomor lacak layanan ${id} diterbitkan.`, "#akun");
          saveState();
          showToast(`Pengajuan ${id} berhasil dikirim.`);
          ui.akunTab = "layanan";
          window.location.hash = "#akun";
        });
      });
    }
  }

  /* ========================================================================
     VIEW 5: MUSYAWARAH WARGA (#musyawarah & #musyawarah/:id)
     ======================================================================== */
  function renderDiscussionsView(main) {
    const u = getUser();
    const visible = state.discussions.filter((d) => {
      if (d.hiddenByModerator) return false;
      if (ui.discussionDistrict !== "all" && d.district !== ui.discussionDistrict) return false;
      return true;
    });
    const visibleEvents = (state.events || []).filter(
      (ev) => ui.discussionDistrict === "all" || ev.district === ui.discussionDistrict
    );
    const isStaffOnly = u.role === "petugas" || u.role === "admin";

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Musyawarah Warga</h1>
            <p>Pembahasan terbuka tingkat kecamatan dan tindak lanjut isu bersama. Topik warga langsung tayang dengan moderasi pasca-tayang.</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-new-topic">Buat Topik Musyawarah</button>
        </div>

        <div class="tabs-wrap">
          <div class="tabs" role="tablist" aria-label="Kategori ruang musyawarah">
            <button type="button" role="tab" class="tab-btn" aria-selected="${ui.discussionTab === "topik"}" data-mtab="topik">Topik (${visible.length})</button>
            <button type="button" role="tab" class="tab-btn" aria-selected="${ui.discussionTab === "aksi"}" data-mtab="aksi">Kerja Bakti (${visibleEvents.length})</button>
          </div>
        </div>

        <div class="chip-group" style="margin-bottom:18px;" role="group" aria-label="Filter kecamatan">
          <button type="button" class="chip-btn ${ui.discussionDistrict === "all" ? "is-active" : ""}" data-dist="all" aria-pressed="${ui.discussionDistrict === "all"}">Semua Wilayah</button>
          ${DATA.DISTRICTS.map(
            (d) => `<button type="button" class="chip-btn ${ui.discussionDistrict === d ? "is-active" : ""}" data-dist="${esc(d)}" aria-pressed="${ui.discussionDistrict === d}">${esc(d)}</button>`
          ).join("")}
        </div>

        ${
          ui.discussionTab === "aksi"
            ? (visibleEvents.length === 0
                ? `<div class="empty-state"><h2>Belum ada jadwal kerja bakti di kecamatan ini</h2><p>Pilih wilayah lain atau buka halaman Komunitas untuk melihat agenda kota.</p></div>`
                : `<div class="ledger">
                    ${visibleEvents
                      .map((ev) => {
                        const joined = (state.joinedEventIds || []).includes(ev.id);
                        return `
                          <div class="ledger-row" style="align-items:center;">
                            <div class="date-stamp">
                              <span class="date-stamp-month">${esc(ev.month)}</span>
                              <span class="date-stamp-day tabular">${esc(ev.day)}</span>
                              <span class="date-stamp-time tabular">${esc(ev.time.replace(" WIB", ""))}</span>
                            </div>
                            <div class="ledger-main">
                              <div class="ledger-top">
                                <span class="badge badge-tuntas">${esc(ev.district)}</span>
                                ${ev.linkedReportId ? `<a href="#laporan/${esc(ev.linkedReportId)}" class="dossier-code">Terkait ${esc(ev.linkedReportId)}</a>` : ""}
                              </div>
                              <h2 class="ledger-title">${esc(ev.title)}</h2>
                              <div class="ledger-sub">${esc(ev.location)} &middot; Penyelenggara: ${esc(ev.organizer)} &middot; <strong class="tabular">${ev.participants}/${ev.quota}</strong> peserta</div>
                            </div>
                            ${
                              isStaffOnly
                                ? `<span class="tag-subtle">Khusus Warga</span>`
                                : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-outline"} btn-sm" data-join-evt="${esc(ev.id)}">${joined ? "Terdaftar" : "Daftar Ikut"}</button>`
                            }
                          </div>
                        `;
                      })
                      .join("")}
                  </div>`)
            : (visible.length === 0
                ? `<div class="empty-state"><h2>Belum ada topik musyawarah</h2><p>Mulai pembahasan baru untuk menyampaikan usulan lingkungan di wilayah ini.</p></div>`
                : `<div class="ledger">
                    ${visible
                      .map((d) => {
                        const linked = d.linkedReportId ? findReport(d.linkedReportId) : null;
                        const thumb = linked ? (linked.afterPhoto || linked.beforePhoto) : null;
                        const supported = (state.supportedDiscussionIds || []).includes(d.id);
                        return `
                          <article class="ledger-row" style="flex-direction:column; gap:var(--s-3);">
                            <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:var(--s-4); width:100%;">
                              <div class="ledger-main">
                                <div class="ledger-top">
                                  <span class="dossier-code">${esc(d.id)}</span>
                                  <span class="badge badge-diverifikasi">${esc(d.district)}</span>
                                  ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="prose-link" style="font-size:var(--text-xs);">Terkait ${esc(d.linkedReportId)}</a>` : ""}
                                  <span class="tag-subtle tabular">&middot; ${esc(d.createdAt)}</span>
                                </div>
                                <h2 class="ledger-title" style="font-size:var(--text-md);">
                                  <a href="#musyawarah/${esc(d.id)}">${esc(d.title)}</a>
                                </h2>
                                <p style="font-size:var(--text-sm);">${esc(d.body)}</p>
                              </div>
                              ${thumb ? `<div class="thumb-md" style="flex-shrink:0;"><img src="${esc(thumb)}" alt="" width="72" height="72" loading="lazy" /></div>` : ""}
                            </div>
                            <div style="display:flex; align-items:center; justify-content:space-between; gap:var(--s-3); flex-wrap:wrap; width:100%; padding-top:var(--s-3); border-top:1px solid var(--border-hairline);">
                              <span class="tag-subtle">${esc(d.authorLabel)} &middot; <strong class="tabular">${d.comments.length}</strong> tanggapan</span>
                              <div style="display:flex; align-items:center; gap:var(--s-2); flex-wrap:wrap;">
                                <button type="button" class="btn ${supported ? "btn-teal" : "btn-outline"} btn-sm" data-support-topic="${esc(d.id)}" aria-pressed="${supported}">
                                  <span class="tabular">${supported ? `Didukung (${d.supportCount || 0})` : `Dukung Usulan (${d.supportCount || 0})`}</span>
                                </button>
                                <button type="button" class="btn btn-outline btn-sm" data-flag-topic="${esc(d.id)}">${d.flagged ? "Dilaporkan" : "Laporkan"}</button>
                                <a href="#musyawarah/${esc(d.id)}" class="btn btn-primary btn-sm">Buka Diskusi</a>
                              </div>
                            </div>
                          </article>
                        `;
                      })
                      .join("")}
                  </div>`)
        }
      </div>
    `;

    document.querySelectorAll("[data-mtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.discussionTab = btn.getAttribute("data-mtab");
        renderRoute();
      });
    });
    document.querySelectorAll("[data-dist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.discussionDistrict = btn.getAttribute("data-dist");
        renderRoute();
      });
    });

    document.querySelectorAll("[data-support-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-support-topic");
        const topic = state.discussions.find((x) => x.id === id);
        if (!topic) return;
        state.supportedDiscussionIds = state.supportedDiscussionIds || [];
        if (state.supportedDiscussionIds.includes(id)) {
          state.supportedDiscussionIds = state.supportedDiscussionIds.filter((x) => x !== id);
          topic.supportCount = Math.max(0, (topic.supportCount || 1) - 1);
        } else {
          state.supportedDiscussionIds.push(id);
          topic.supportCount = (topic.supportCount || 0) + 1;
        }
        saveState();
        renderRoute();
      });
    });

    document.querySelectorAll("[data-join-evt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-join-evt");
        const ev = (state.events || []).find((x) => x.id === id);
        if (!ev) return;
        requireLoginOrRun("mendaftar kegiatan kerja bakti", () => {
          state.joinedEventIds = state.joinedEventIds || [];
          if (state.joinedEventIds.includes(id)) {
            state.joinedEventIds = state.joinedEventIds.filter((x) => x !== id);
            ev.participants = Math.max(0, ev.participants - 1);
            showToast(`Pendaftaran ${ev.title} dibatalkan.`);
          } else {
            state.joinedEventIds.push(id);
            ev.participants += 1;
            addNotification(`Terdaftar pada kerja bakti: ${ev.title} (${ev.day} ${ev.month}).`, "#akun");
            showToast(`Terdaftar pada ${ev.title}.`);
          }
          saveState();
          renderRoute();
        });
      });
    });

    document.querySelectorAll("[data-flag-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-flag-topic");
        const topic = state.discussions.find((x) => x.id === id);
        if (!topic || topic.flagged) return;
        topic.flagged = true;
        addAudit(`Topik musyawarah ${id} dilaporkan ke antrean moderator.`);
        saveState();
        showToast("Topik dikirim ke antrean Moderasi Admin.");
        renderRoute();
      });
    });

    document.getElementById("btn-new-topic").addEventListener("click", () => {
      requireLoginOrRun("membuat topik musyawarah", () => {
        openModal(
          "Buat Topik Musyawarah Baru",
          "Topik langsung tayang secara terbuka dan dimoderasi setelah tayang.",
          `
            <form id="topic-form" class="field" style="gap:12px;" novalidate>
              <div class="field">
                <label class="field-label" for="top-title">Judul Pembahasan (Wajib)</label>
                <input class="input" id="top-title" autofocus required maxlength="110" placeholder="Contoh: Usulan jadwal pembersihan saluran RW 02" />
              </div>
              <div class="field">
                <label class="field-label" for="top-dist">Kecamatan</label>
                <select class="select" id="top-dist">
                  ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="top-body">Pokok Bahasan (Wajib)</label>
                <textarea class="textarea" id="top-body" required placeholder="Uraikan masalah bersama dan usulan tindakan warga."></textarea>
                <span class="field-error" id="top-err" hidden></span>
              </div>
              <div style="display:flex; gap:8px; justify-content:flex-end;">
                <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
                <button type="submit" class="btn btn-primary">Terbitkan Topik</button>
              </div>
            </form>
          `,
          (root) => {
            root.querySelector("#m-cancel").addEventListener("click", closeModal);
            root.querySelector("#topic-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const title = root.querySelector("#top-title").value.trim();
              const district = root.querySelector("#top-dist").value;
              const body = root.querySelector("#top-body").value.trim();
              if (!title || !body) {
                const err = root.querySelector("#top-err");
                err.textContent = "Judul dan pokok bahasan wajib diisi.";
                err.hidden = false;
                return;
              }
              const id = `MSW-${String(state.discussions.length + 1).padStart(2, "0")}`;
              state.discussions.unshift({
                id,
                title,
                district,
                linkedReportId: null,
                authorLabel: `${getUser().name} (${getUser().shortRole})`,
                createdAt: nowLabel(),
                body,
                supportCount: 1,
                flagged: false,
                hiddenByModerator: false,
                comments: []
              });
              addAudit(`Topik musyawarah baru ${id} diterbitkan.`);
              saveState();
              closeModal();
              showToast("Topik musyawarah diterbitkan.");
              window.location.hash = `#musyawarah/${id}`;
            });
          }
        );
      });
    });
  }

  function renderDiscussionDetailView(main, topicId) {
    const d = state.discussions.find((x) => x.id === topicId);
    if (!d || d.hiddenByModerator) {
      window.location.hash = "#musyawarah";
      return;
    }

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" style="margin-bottom:14px; font-size:var(--text-xs); display:flex; gap:8px; align-items:center;">
          <a href="#musyawarah" class="prose-link">Musyawarah Warga</a>
          <span aria-hidden="true">/</span>
          <span class="dossier-code">${esc(d.id)}</span>
        </nav>

        <article class="panel panel-pad" style="margin-bottom:18px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
            <div class="ledger-top">
              <span class="badge badge-diverifikasi">${esc(d.district)}</span>
              ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="dossier-code">Laporan Terkait: ${esc(d.linkedReportId)}</a>` : ""}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-flag-detail">${d.flagged ? "Telah Dilaporkan ke Moderator" : "Laporkan Konten"}</button>
          </div>
          <h1 style="margin-bottom:10px;">${esc(d.title)}</h1>
          <p style="margin-bottom:12px;">${esc(d.body)}</p>
          <span class="tag-subtle">${esc(d.authorLabel)} &middot; ${esc(d.createdAt)}</span>
        </article>

        <section class="panel">
          <div class="panel-head"><h2 class="panel-title">Tanggapan Warga &amp; Pihak Terkait (${d.comments.length})</h2></div>
          <div class="ledger ledger-inside">
            ${
              d.comments.length === 0
                ? `<div style="padding:18px var(--s-4); font-size:var(--text-sm); color:var(--ink-500);">Belum ada tanggapan pada topik ini.</div>`
                : d.comments
                    .map(
                      (c) => `
                      <div class="ledger-row">
                        <div class="ledger-main">
                          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                            <div class="ledger-top">
                              <strong style="font-size:var(--text-sm);">${esc(c.authorLabel)}</strong>
                              <span class="badge ${c.roleBadge === "Tanggapan Resmi" ? "badge-tuntas" : "badge-diterima"}">${esc(c.roleBadge)}</span>
                            </div>
                            <span class="tag-subtle tabular">${esc(c.at)}</span>
                          </div>
                          <p style="font-size:var(--text-sm);">${esc(c.text)}</p>
                        </div>
                      </div>
                    `
                    )
                    .join("")
            }
          </div>
          <div class="panel-pad" style="border-top:1px solid var(--border);">
            <form id="comment-form" class="field" style="gap:10px;" novalidate>
              <label class="field-label" for="comment-text">Tambahkan Tanggapan</label>
              <textarea class="textarea" id="comment-text" required placeholder="Tuliskan usulan konkret atau informasi lapangan..."></textarea>
              <span class="field-error" id="err-comment" hidden></span>
              <div style="display:flex; justify-content:flex-end;">
                <button type="submit" class="btn btn-primary">Kirim Tanggapan</button>
              </div>
            </form>
          </div>
        </section>
      </div>
    `;

    document.getElementById("btn-flag-detail").addEventListener("click", () => {
      if (d.flagged) return;
      d.flagged = true;
      addAudit(`Topik ${d.id} dilaporkan untuk tinjauan moderator.`);
      saveState();
      showToast("Konten dikirim ke antrean Moderasi Admin.");
      renderRoute();
    });

    document.getElementById("comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = document.getElementById("comment-text").value.trim();
      if (!text) {
        const err = document.getElementById("err-comment");
        err.textContent = "Isi tanggapan sebelum mengirim.";
        err.hidden = false;
        return;
      }
      requireLoginOrRun("mengirim tanggapan musyawarah", () => {
        const u = getUser();
        d.comments.push({
          id: "c-" + Date.now(),
          authorLabel: u.role === "warga" ? "Warga Terverifikasi" : u.name,
          roleBadge: u.role === "petugas" ? "Tanggapan Resmi" : u.shortRole,
          at: nowLabel(),
          text
        });
        saveState();
        showToast("Tanggapan ditambahkan.");
        renderRoute();
      });
    });
  }

  /* ========================================================================
     VIEW 5C: KOMUNITAS & KERJA BAKTI (#komunitas)
     ======================================================================== */
  function renderCommunitiesView(main) {
    const u = getUser();
    const isStaffOnly = u.role === "petugas" || u.role === "admin";
    const list = state.communities || DATA.COMMUNITIES;
    const events = state.events || DATA.COMMUNITY_EVENTS;

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Komunitas Lapangan &amp; Kerja Bakti</h1>
            <p>Pengurus RT/RW dan relawan wilayah yang menjadi penghubung verifikasi lapangan serta penyelenggara kerja bakti.</p>
          </div>
          ${u.role === "komunitas" ? `<button type="button" class="btn btn-primary" id="btn-create-event">Buat Jadwal Kerja Bakti</button>` : ""}
        </div>

        <div class="section-head"><h2>Komunitas Wilayah Terdaftar (${list.length})</h2></div>
        <div class="grid-cards grid-cards-3" style="margin-bottom:28px;">
          ${list
            .map((c) => {
              const joined = (state.joinedCommunityIds || []).includes(c.id);
              return `
                <article class="panel" style="display:flex; flex-direction:column;">
                  <div style="aspect-ratio:16/9; background:var(--surface-panel); border-bottom:1px solid var(--border-hairline); overflow:hidden;">
                    <img src="${esc(c.photo)}" alt="${esc(c.name)}" width="400" height="225" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" />
                  </div>
                  <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px; flex:1;">
                    <div class="ledger-top">
                      <span class="badge badge-tuntas">${esc(c.district)}</span>
                      <span class="tag-subtle">${esc(c.focus)}</span>
                    </div>
                    <h3 style="font-size:var(--text-base);">${esc(c.name)}</h3>
                    <p style="font-size:var(--text-xs); color:var(--ink-700);">${esc(c.description)}</p>
                    <div class="svc-foot" style="margin-top:auto;">
                      <span class="tag-subtle tabular"><strong>${c.members}</strong> anggota &middot; ${c.verifiedReports} verifikasi</span>
                      ${
                        isStaffOnly
                          ? `<span class="tag-subtle">Mode Pantau</span>`
                          : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-outline"} btn-sm" data-join-com="${esc(c.id)}">${joined ? "Bergabung" : "Gabung"}</button>`
                      }
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>

        <div class="section-head"><h2>Agenda Kerja Bakti (${events.length})</h2></div>
        <div class="ledger">
          ${events
            .map((ev) => {
              const joined = (state.joinedEventIds || []).includes(ev.id);
              return `
                <div class="ledger-row" style="align-items:center;">
                  <div class="date-stamp">
                    <span class="date-stamp-month">${esc(ev.month)}</span>
                    <span class="date-stamp-day tabular">${esc(ev.day)}</span>
                    <span class="date-stamp-time tabular">${esc(ev.time.replace(" WIB", ""))}</span>
                  </div>
                  <div class="ledger-main">
                    <div class="ledger-top">
                      <span class="badge badge-diverifikasi">${esc(ev.district)}</span>
                      ${ev.linkedReportId ? `<a href="#laporan/${esc(ev.linkedReportId)}" class="dossier-code">Terkait ${esc(ev.linkedReportId)}</a>` : ""}
                    </div>
                    <h3 class="ledger-title">${esc(ev.title)}</h3>
                    <div class="ledger-sub">${esc(ev.location)} &middot; ${esc(ev.organizer)} &middot; <strong class="tabular">${ev.participants}/${ev.quota}</strong> peserta</div>
                  </div>
                  ${
                    isStaffOnly
                      ? `<span class="tag-subtle">Khusus Warga</span>`
                      : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-primary"} btn-sm" data-com-evt="${esc(ev.id)}">${joined ? "Terdaftar" : "Daftar Ikut"}</button>`
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    document.querySelectorAll("[data-join-com]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-join-com");
        const c = (state.communities || []).find((x) => x.id === id);
        if (!c) return;
        requireLoginOrRun("bergabung ke komunitas", () => {
          state.joinedCommunityIds = state.joinedCommunityIds || [];
          if (state.joinedCommunityIds.includes(id)) {
            state.joinedCommunityIds = state.joinedCommunityIds.filter((x) => x !== id);
            c.members = Math.max(0, c.members - 1);
            showToast(`Keluar dari ${c.name}.`);
          } else {
            state.joinedCommunityIds.push(id);
            c.members += 1;
            showToast(`Bergabung ke ${c.name}.`);
          }
          saveState();
          renderRoute();
        });
      });
    });

    document.querySelectorAll("[data-com-evt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-com-evt");
        const ev = (state.events || []).find((x) => x.id === id);
        if (!ev) return;
        requireLoginOrRun("mendaftar kerja bakti", () => {
          state.joinedEventIds = state.joinedEventIds || [];
          if (state.joinedEventIds.includes(id)) {
            state.joinedEventIds = state.joinedEventIds.filter((x) => x !== id);
            ev.participants = Math.max(0, ev.participants - 1);
            showToast("Pendaftaran dibatalkan.");
          } else {
            state.joinedEventIds.push(id);
            ev.participants += 1;
            addNotification(`Terdaftar pada kerja bakti: ${ev.title}.`, "#akun");
            showToast(`Terdaftar pada ${ev.title}.`);
          }
          saveState();
          renderRoute();
        });
      });
    });

    const createEvtBtn = document.getElementById("btn-create-event");
    if (createEvtBtn) {
      createEvtBtn.addEventListener("click", () => {
        openModal(
          "Buat Jadwal Kerja Bakti",
          "Agenda baru otomatis tampil di halaman Komunitas dan Musyawarah Warga.",
          `
            <form id="evt-form" class="field" style="gap:12px;" novalidate>
              <div class="field"><label class="field-label" for="ev-title">Nama Kegiatan (Wajib)</label><input class="input" id="ev-title" autofocus required placeholder="Contoh: Pembersihan Saluran RW 02" /></div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="field"><label class="field-label" for="ev-day">Tanggal (Des)</label><input class="input tabular" id="ev-day" value="22" required /></div>
                <div class="field"><label class="field-label" for="ev-time">Jam Mulai</label><input class="input tabular" id="ev-time" value="07.30 WIB" required /></div>
              </div>
              <div class="field"><label class="field-label" for="ev-loc">Titik Kumpul (Wajib)</label><input class="input" id="ev-loc" required placeholder="Balai RW 04 Tembalang" /><span class="field-error" id="ev-err" hidden></span></div>
              <div style="display:flex; gap:8px; justify-content:flex-end;">
                <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
                <button type="submit" class="btn btn-primary">Terbitkan Jadwal</button>
              </div>
            </form>
          `,
          (root) => {
            root.querySelector("#m-cancel").addEventListener("click", closeModal);
            root.querySelector("#evt-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const title = root.querySelector("#ev-title").value.trim();
              const loc = root.querySelector("#ev-loc").value.trim();
              if (!title || !loc) {
                const err = root.querySelector("#ev-err");
                err.textContent = "Nama kegiatan dan titik kumpul wajib diisi.";
                err.hidden = false;
                return;
              }
              state.events.unshift({
                id: "EVT-" + String(state.events.length + 1).padStart(2, "0"),
                month: "Des",
                day: root.querySelector("#ev-day").value.trim() || "22",
                time: root.querySelector("#ev-time").value.trim() || "07.30 WIB",
                title,
                district: u.wilayah || "Kec. Tembalang",
                location: loc,
                organizer: u.name,
                linkedReportId: null,
                participants: 1,
                quota: 25,
                photo: "assets/img/prop-green.jpg"
              });
              addAudit(`Komunitas menerbitkan jadwal kerja bakti: ${title}.`);
              saveState();
              closeModal();
              showToast("Jadwal kerja bakti diterbitkan.");
              renderRoute();
            });
          }
        );
      });
    }
  }

  /* ========================================================================
     VIEW 5D: KAMPANYE & BUKTI TUNTAS (#aksi)
     ======================================================================== */
  function renderActionCampaignsView(main) {
    const u = getUser();
    const isStaffOnly = u.role === "petugas" || u.role === "admin";
    const campaigns = state.campaigns || DATA.CAMPAIGNS;
    const tuntasList = state.reports.filter((r) => r.status === "tuntas");

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Kampanye Warga &amp; Arsip Bukti Tuntas</h1>
            <p>Gerakan kolaboratif berbasis data laporan lapangan serta dokumentasi penyelesaian terbuka yang dapat diverifikasi publik.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Buka Peta Laporan</a>
        </div>

        <div class="section-head"><h2>Kampanye Kolaboratif (${campaigns.length})</h2></div>
        <div class="grid-cards" style="margin-bottom:28px;">
          ${campaigns
            .map((cmp) => {
              const joined = (state.joinedCampaignIds || []).includes(cmp.id);
              return `
                <article class="svc-digital-card">
                  <div class="svc-digital-media">
                    <img src="${esc(cmp.photo)}" alt="${esc(cmp.title)}" width="380" height="240" loading="lazy" />
                  </div>
                  <div class="svc-digital-body">
                    <div>
                      <div class="ledger-top" style="margin-bottom:6px;">
                        <span class="badge badge-tuntas">${esc(cmp.status)}</span>
                        <span class="tag-subtle">${esc(cmp.district)}</span>
                      </div>
                      <h3 style="margin-bottom:6px;">${esc(cmp.title)}</h3>
                      <p style="font-size:var(--text-xs); margin-bottom:10px;">${esc(cmp.summary)}</p>
                      <div class="bar-row">
                        <div class="bar-row-head"><span>Cakupan: ${esc(cmp.targetLabel)}</span><span class="tabular">${cmp.progress}%</span></div>
                        <div class="bar-track"><div class="bar-fill" style="width:${cmp.progress}%; background:var(--teal-700);"></div></div>
                      </div>
                    </div>
                    <div class="svc-foot">
                      <span class="tag-subtle tabular"><strong>${cmp.volunteers}</strong>/${cmp.quota} relawan warga</span>
                      ${
                        isStaffOnly
                          ? `<span class="tag-subtle">Relawan khusus Warga</span>`
                          : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-primary"} btn-sm" data-join-cmp="${esc(cmp.id)}">${joined ? "Terdaftar Relawan" : "Daftar Relawan"}</button>`
                      }
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>

        <div class="section-head">
          <h2>Arsip Bukti Tuntas Terbuka (${tuntasList.length})</h2>
          <span class="tag-subtle">Dapat disanggah warga dalam [BATAS SANGGAH] bila belum sesuai</span>
        </div>
        <div class="grid-cards">
          ${tuntasList
            .map(
              (r) => `
              <article class="panel">
                ${
                  r.beforePhoto && r.afterPhoto
                    ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); aspect-ratio:16/8;">
                         <div style="position:relative; overflow:hidden;"><img src="${esc(r.beforePhoto)}" alt="Kondisi sebelum ${esc(r.id)}" width="360" height="180" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" /><span class="compare-label compare-label-left">Sebelum</span></div>
                         <div style="position:relative; overflow:hidden;"><img src="${esc(r.afterPhoto)}" alt="Kondisi sesudah ${esc(r.id)}" width="360" height="180" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" /><span class="compare-label compare-label-right">Sesudah</span></div>
                       </div>`
                    : ""
                }
                <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px;">
                  <div class="ledger-top">
                    <span class="dossier-code">${esc(r.id)}</span>
                    ${renderStatusBadge(r.status)}
                    <span class="tag-subtle">&middot; ${esc(r.assignedTo)}</span>
                  </div>
                  <h3 style="font-size:var(--text-base);">${esc(r.title)}</h3>
                  <div class="svc-foot">
                    <span class="tag-subtle">${esc(r.district)}</span>
                    <a href="#laporan/${esc(r.id)}" class="btn btn-outline btn-sm">Periksa Slider &amp; Jejak Audit</a>
                  </div>
                </div>
              </article>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    document.querySelectorAll("[data-join-cmp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-join-cmp");
        const cmp = (state.campaigns || []).find((x) => x.id === id);
        if (!cmp) return;
        requireLoginOrRun("mendaftar sebagai relawan kampanye", () => {
          state.joinedCampaignIds = state.joinedCampaignIds || [];
          if (state.joinedCampaignIds.includes(id)) {
            state.joinedCampaignIds = state.joinedCampaignIds.filter((x) => x !== id);
            cmp.volunteers = Math.max(0, cmp.volunteers - 1);
            showToast("Pendaftaran relawan dibatalkan.");
          } else {
            state.joinedCampaignIds.push(id);
            cmp.volunteers += 1;
            addNotification(`Terdaftar sebagai relawan: ${cmp.title}.`, "#aksi");
            showToast(`Terdaftar relawan: ${cmp.title}.`);
          }
          saveState();
          renderRoute();
        });
      });
    });
  }

  /* ========================================================================
     VIEW 5E: SEBARAN & ANALITIK WILAYAH (#analitik)
     Research Basis: Every chart/table answers a concrete operational question
     ======================================================================== */
  function renderAnalyticsView(main) {
    const total = state.reports.length;
    const byDistrict = DATA.DISTRICTS.map((d) => {
      const items = state.reports.filter((r) => r.district === d);
      return {
        district: d,
        total: items.length,
        active: items.filter((r) => !["tuntas", "ditolak", "digabung"].includes(r.status)).length,
        tuntas: items.filter((r) => r.status === "tuntas").length,
        kritis: items.filter((r) => r.urgency === "kritis" && r.status !== "tuntas").length
      };
    });
    const statusCounts = Object.keys(DATA.STATUS_META).map((k) => ({
      meta: DATA.STATUS_META[k],
      count: state.reports.filter((r) => r.status === k).length
    }));
    const byCat = DATA.CATEGORIES.map((c) => ({
      cat: c,
      count: state.reports.filter((r) => r.category === c.id).length
    }));

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Sebaran Wilayah &amp; Beban Penanganan</h1>
            <p>Data dihitung langsung dari ${total} laporan tercatat pada sesi ini. Pilih baris status atau kategori untuk memfilter peta secara langsung.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Buka Peta</a>
        </div>

        <div class="table-region" tabindex="0" role="region" aria-label="Kecamatan mana yang memiliki laporan kritis tertinggi" style="margin-bottom:24px;">
          <table class="civic-table is-stackable">
            <thead>
              <tr>
                <th>Kecamatan</th>
                <th>Total Laporan</th>
                <th>Masih Diproses</th>
                <th>Urgensi Kritis Aktif</th>
                <th>Tuntas</th>
              </tr>
            </thead>
            <tbody>
              ${byDistrict
                .map(
                  (row) => `
                  <tr>
                    <td data-label="Kecamatan"><strong>${esc(row.district)}</strong></td>
                    <td data-label="Total" class="tabular">${row.total}</td>
                    <td data-label="Diproses" class="tabular">${row.active}</td>
                    <td data-label="Kritis" class="tabular">${row.kritis > 0 ? `<span class="escalate-flag">${row.kritis} titik</span>` : "0"}</td>
                    <td data-label="Tuntas" class="tabular">${row.tuntas}</td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="grid-12">
          <section class="panel col-7">
            <div class="panel-head"><h2 class="panel-title">Sebaran Tahap Penanganan Laporan</h2></div>
            <div class="panel-pad bar-list">
              ${statusCounts
                .map(({ meta, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-ana-status="${esc(meta.key)}" style="background:none; border:0; padding:3px 0; text-align:left; width:100%;">
                      <div class="bar-row-head">
                        <span>${esc(meta.label)} <span class="tag-subtle">(${meta.group === "utama" ? "Utama" : "Pengecualian"})</span></span>
                        <span class="tabular">${count} laporan (${pct}%)</span>
                      </div>
                      <div class="bar-track"><div class="bar-fill" style="width:${pct}%; background:${meta.key === "tuntas" ? "var(--teal-700)" : meta.key === "ditolak" ? "var(--danger)" : "var(--navy-700)"};"></div></div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </section>

          <section class="panel col-5">
            <div class="panel-head"><h2 class="panel-title">Jenis masalah apa yang paling banyak dilaporkan?</h2></div>
            <div class="panel-pad bar-list">
              ${byCat
                .map(({ cat, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-ana-cat="${esc(cat.id)}" style="background:none; border:0; padding:3px 0; text-align:left; width:100%;">
                      <div class="bar-row-head">
                        ${renderCategoryTag(cat.id)}
                        <span class="tabular">${count} (${pct}%)</span>
                      </div>
                      <div class="bar-track"><div class="bar-fill" style="width:${pct}%; background:${cat.color};"></div></div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </section>
        </div>
      </div>
    `;

    main.querySelectorAll("[data-ana-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: btn.getAttribute("data-ana-status"), urgency: "all" };
        window.location.hash = "#peta";
      });
    });
    main.querySelectorAll("[data-ana-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: btn.getAttribute("data-ana-cat"), status: "all", urgency: "all" };
        window.location.hash = "#peta";
      });
    });
  }

  /* ========================================================================
     VIEW 5B: TRANSPARANSI PROYEK WILAYAH (#transparansi)
     ======================================================================== */
  function renderTransparencyView(main) {
    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Transparansi Proyek &amp; Program Wilayah</h1>
            <p>Pemantauan pekerjaan lapangan yang berkaitan langsung dengan laporan warga. Nama instansi dan anggaran memakai placeholder resmi hingga verifikasi Pemkot.</p>
          </div>
          <a href="#analitik" class="btn btn-outline btn-sm">Lihat Sebaran Wilayah</a>
        </div>

        <div class="grid-cards grid-cards-3">
          ${DATA.PUBLIC_PROJECTS.map(
            (p) => `
            <article class="panel" style="display:flex; flex-direction:column;">
              <div style="aspect-ratio:16/9; background:var(--surface-panel); border-bottom:1px solid var(--border-hairline); overflow:hidden;">
                <img src="${esc(p.photo)}" alt="${esc(p.title)}" width="400" height="225" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" />
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:10px; flex:1;">
                <div class="ledger-top">
                  <span class="dossier-code">${esc(p.id)}</span>
                  <span class="badge badge-diverifikasi">${esc(p.district)}</span>
                </div>
                <h2 style="font-size:var(--text-base); line-height:1.35;">${esc(p.title)}</h2>
                <p style="font-size:var(--text-xs);">${esc(p.summary)}</p>
                <div class="bar-row">
                  <div class="bar-row-head"><span>${esc(p.scheduleLabel)}</span><span class="tabular">${p.progress}%</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${p.progress}%; background:var(--teal-700);"></div></div>
                </div>
                <div style="font-size:var(--text-xs); color:var(--ink-500);">
                  <div>Pelaksana: <strong>${esc(p.agency)}</strong></div>
                  <div>Pagu: <strong>${esc(p.budgetLabel)}</strong></div>
                </div>
                <div class="svc-foot" style="margin-top:auto;">
                  <span class="tag-subtle">Terkait ${esc(p.linkedReportId)}</span>
                  <a href="#laporan/${esc(p.linkedReportId)}" class="btn btn-outline btn-sm">Buka ${esc(p.linkedReportId)}</a>
                </div>
              </div>
            </article>
          `
          ).join("")}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     VIEW 5F: PUSAT NOTIFIKASI (#notifikasi)
     ======================================================================== */
  function renderNotificationsView(main) {
    const list = state.notifications || [];
    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Pusat Notifikasi</h1>
            <p>Riwayat pembaruan status laporan, sanggahan warga, layanan harian, dan agenda kerja bakti.</p>
          </div>
          <a href="#dashboard" class="btn btn-outline btn-sm">Kembali ke Ringkasan</a>
        </div>
        ${
          list.length === 0
            ? `<div class="empty-state"><h2>Belum ada notifikasi baru</h2><p>Setiap perubahan status pada laporan yang Anda pantau akan muncul di halaman ini.</p><a href="#peta" class="btn btn-primary btn-sm">Pantau Laporan di Peta</a></div>`
            : `<div class="ledger">
                ${list
                  .map(
                    (n) => `
                    <a href="${esc(n.link)}" class="ledger-row" style="align-items:center;">
                      <span class="ledger-title" style="font-size:var(--text-sm); font-weight:600;">${esc(n.text)}</span>
                      <span class="tag-subtle tabular">${esc(n.at)}</span>
                    </a>
                  `
                  )
                  .join("")}
              </div>`
        }
      </div>
    `;
  }

  /* ---------- Mode Demo Dialog (Hidden by Default, ?demo=1 or Footer Trigger) ---------- */
  function openDemoModeModal() {
    const roleOrder = ["guest", "warga", "komunitas", "petugas", "admin"];
    openModal(
      "Mode Demo: Simulasi Peran",
      "Alat penguji & demo terpisah dari tampilan warga. Pilih peran untuk menguji kewenangan RBAC atau reset data awal.",
      `
        <form id="demo-role-form" class="field">
          <div class="demo-radio-list" role="radiogroup" aria-label="Pilih peran simulasi Mode Demo">
            ${roleOrder
              .map((rk) => {
                const r = DATA.ROLES[rk];
                const checked = state.currentRole === rk;
                return `
                  <label class="demo-radio-row ${checked ? "is-checked" : ""}" for="demo-role-${rk}">
                    <input type="radio" name="demoRole" id="demo-role-${rk}" value="${rk}" ${checked ? "checked" : ""} />
                    <span>
                      <span class="demo-radio-title">${esc(r.shortRole)} (${esc(r.name)})</span>
                      <span class="demo-radio-desc">${esc(r.description)}</span>
                    </span>
                  </label>
                `;
              })
              .join("")}
          </div>
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:var(--s-2); padding-top:var(--s-3); border-top:1px solid var(--border-hairline);">
            <button type="button" class="btn btn-danger-outline" id="demo-reset-btn">Reset Data Awal</button>
            <div style="display:flex; gap:var(--s-2);">
              <button type="button" class="btn btn-outline" id="demo-cancel-btn">Tutup</button>
              <button type="submit" class="btn btn-primary">Terapkan Peran</button>
            </div>
          </div>
        </form>
      `,
      (root) => {
        root.querySelector("#demo-cancel-btn").addEventListener("click", closeModal);
        root.querySelectorAll('input[name="demoRole"]').forEach((inp) => {
          inp.addEventListener("change", () => {
            root.querySelectorAll(".demo-radio-row").forEach((row) => {
              row.classList.toggle("is-checked", row.contains(inp));
            });
          });
        });
        root.querySelector("#demo-reset-btn").addEventListener("click", () => {
          state = createInitialState();
          clearDraft();
          saveState();
          closeModal();
          showToast("Data demo dikembalikan ke kondisi awal.");
          renderRoute();
        });
        root.querySelector("#demo-role-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const sel = root.querySelector('input[name="demoRole"]:checked');
          if (!sel) return;
          state.currentRole = sel.value;
          ui.akunTab = "default";
          saveState();
          closeModal();
          showToast(`Mode Demo aktif sebagai ${DATA.ROLES[state.currentRole].shortRole}.`);
          renderRoute();
        });
      }
    );
  }

  function ensureActiveTabVisible(container) {
    const active = container && container.querySelector('.tab-btn[aria-selected="true"]');
    if (active && typeof active.scrollIntoView === "function") {
      active.scrollIntoView({ inline: "nearest", block: "nearest" });
    }
  }

  /* ========================================================================
     VIEW 6: AKUN & RUANG TUGAS (#akun) — Clean Citizen View, No Demo Clutter
     ======================================================================== */
  /* ========================================================================
     VIEW 10A: HALAMAN MASUK (#masuk) - Layar penuh, gaya tirai Navy CIVORA
     ======================================================================== */
  let authResendTimer = null;

  function renderLoginView(main) {
    if (authResendTimer) {
      clearInterval(authResendTimer);
      authResendTimer = null;
    }
    if (!ui.auth) {
      ui.auth = { tab: "warga", step: 1, phone: "", consent: false, staffRole: "petugas", resendAt: 0, error: "" };
    }
    const a = ui.auth;
    const u = getUser();
    const totalReports = state.reports.length;
    const tuntasCount = state.reports.filter((r) => r.status === "tuntas").length;
    const svcCount = DATA.SERVICES.length;

    const logoSvg = (ring) => `
      <svg viewBox="0 0 100 100" width="40" height="40" aria-hidden="true">
        <path d="M76.05 28.14 A34 34 0 1 0 76.05 71.86" fill="none" stroke="${ring}" stroke-width="12" stroke-linecap="round" />
        <path fill-rule="evenodd" fill="#F2994A" d="M50 70 C50 70 37 56 37 46 A13 13 0 0 1 63 46 C63 56 50 70 50 70Z M50 41 a5 5 0 1 0 0.01 0Z" />
        <circle cx="84" cy="50" r="6" fill="#3CC7BC" />
      </svg>`;

    const maskPhone = (p) => {
      const d = p.replace(/\D/g, "").replace(/^0/, "");
      if (d.length < 6) return `+62 ${d}`;
      return `+62 ${d.slice(0, 3)}-****-${d.slice(-4)}`;
    };

    const staffRoles = [
      { id: "komunitas", title: "Komunitas Lapangan", desc: "RT/RW, relawan, pengurus kampung" },
      { id: "petugas", title: "Petugas Dinas Teknis", desc: "Menindaklanjuti dan unggah bukti tuntas" },
      { id: "admin", title: "Admin / Moderator", desc: "Kualitas data, duplikat, banding" },
    ];

    const errorBox = a.error
      ? `<div class="auth-error" role="alert">${esc(a.error)}</div>`
      : "";

    let formHtml = "";
    if (u.role !== "guest") {
      formHtml = `
        <div class="auth-signed">
          <div class="auth-signed-avatar" aria-hidden="true">${esc(u.avatar)}</div>
          <div>
            <h2 class="auth-title">Anda sudah masuk</h2>
            <p class="auth-sub">Sesi aktif sebagai <strong>${esc(u.name)}</strong> (${esc(u.shortRole)}).</p>
          </div>
          <div class="auth-actions-col">
            <a href="#akun" class="btn btn-primary btn-block">Buka Akun Saya</a>
            <button type="button" class="btn btn-outline btn-block" id="auth-switch">Keluar &amp; Ganti Akun</button>
          </div>
        </div>`;
    } else if (a.tab === "warga" && a.step === 1) {
      formHtml = `
        <form class="auth-form" id="auth-phone-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 1 dari 2">
            <span class="auth-step is-active">1. Nomor ponsel</span>
            <span class="auth-step">2. Kode OTP</span>
          </div>
          ${errorBox}
          <div class="auth-field">
            <label class="label" for="auth-phone">Nomor ponsel aktif</label>
            <div class="auth-phone-wrap">
              <span class="auth-phone-prefix" aria-hidden="true">+62</span>
              <input type="tel" id="auth-phone" class="input" inputmode="numeric" autocomplete="tel-national" placeholder="812 3456 7890" value="${esc(a.phone)}" aria-describedby="auth-phone-help" />
            </div>
            <small id="auth-phone-help" class="auth-help">Kode verifikasi dikirim lewat SMS atau WhatsApp. Nomor tidak ditampilkan ke publik.</small>
          </div>
          <label class="auth-check">
            <input type="checkbox" id="auth-consent" ${a.consent ? "checked" : ""} />
            <span>Saya setuju data saya diproses untuk layanan CIVORA sesuai [KEBIJAKAN PRIVASI: diverifikasi Pemkot].</span>
          </label>
          <button type="submit" class="btn btn-action btn-block">Kirim Kode OTP</button>
        </form>`;
    } else if (a.tab === "warga" && a.step === 2) {
      const left = Math.max(0, Math.ceil((a.resendAt - Date.now()) / 1000));
      formHtml = `
        <form class="auth-form" id="auth-otp-form" novalidate>
          <div class="auth-stepper" aria-label="Langkah 2 dari 2">
            <span class="auth-step is-done">1. Nomor ponsel</span>
            <span class="auth-step is-active">2. Kode OTP</span>
          </div>
          <p class="auth-sub">Kode 6 digit dikirim ke <strong class="tabular">${esc(maskPhone(a.phone))}</strong>.
            <button type="button" class="auth-link-btn" id="auth-change-phone">Ubah nomor</button>
          </p>
          ${errorBox}
          <fieldset class="auth-otp" aria-label="Kode OTP 6 digit">
            ${[0, 1, 2, 3, 4, 5]
              .map((i) => `<input class="auth-otp-box tabular" type="text" inputmode="numeric" maxlength="1" autocomplete="${i === 0 ? "one-time-code" : "off"}" aria-label="Digit ${i + 1}" data-otp="${i}" />`)
              .join("")}
          </fieldset>
          <div class="auth-demo-note">Mode demo: gunakan kode <strong class="tabular">123456</strong>.</div>
          <button type="submit" class="btn btn-action btn-block">Verifikasi &amp; Masuk</button>
          <div class="auth-resend">
            <span id="auth-resend-label">${left > 0 ? `Kirim ulang dalam <strong class="tabular">${left}</strong> detik` : "Tidak menerima kode?"}</span>
            <button type="button" class="auth-link-btn" id="auth-resend" ${left > 0 ? "disabled" : ""}>Kirim ulang</button>
          </div>
        </form>`;
    } else {
      formHtml = `
        <form class="auth-form" id="auth-staff-form" novalidate>
          ${errorBox}
          <fieldset class="auth-role-list">
            <legend class="label">Peran tugas</legend>
            ${staffRoles
              .map(
                (r) => `
                <label class="auth-role ${a.staffRole === r.id ? "is-checked" : ""}">
                  <input type="radio" name="auth-role" value="${r.id}" ${a.staffRole === r.id ? "checked" : ""} />
                  <span>
                    <strong>${esc(r.title)}</strong>
                    <small>${esc(r.desc)}</small>
                  </span>
                </label>`
              )
              .join("")}
          </fieldset>
          <div class="auth-field">
            <label class="label" for="auth-email">Email kedinasan</label>
            <input type="email" id="auth-email" class="input" autocomplete="username" placeholder="nama@[domain-dinas]" value="demo.${esc(a.staffRole)}@civora.id" />
          </div>
          <div class="auth-field">
            <label class="label" for="auth-pass">Kata sandi</label>
            <div class="auth-pass-wrap">
              <input type="password" id="auth-pass" class="input" autocomplete="current-password" value="civora2026" />
              <button type="button" class="auth-pass-toggle" id="auth-pass-toggle" aria-pressed="false" aria-controls="auth-pass">Tampilkan</button>
            </div>
            <small class="auth-help">Lupa kata sandi? Hubungi [ADMIN SISTEM: diverifikasi Pemkot].</small>
          </div>
          <div class="auth-demo-note">Mode demo: kredensial sudah terisi untuk peran yang dipilih.</div>
          <button type="submit" class="btn btn-primary btn-block">Masuk Ruang Tugas</button>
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
            <h1 class="auth-panel-title">Satu akun untuk laporan, layanan, dan musyawarah warga.</h1>
            <ul class="auth-trust">
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span><strong>Identitas terlindungi</strong>Nama dan nomor ponsel tidak tampil di peta publik.</span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/></svg>
                <span><strong>Foto aman</strong>Metadata lokasi EXIF dihapus sebelum foto disimpan.</span>
              </li>
              <li>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                <span><strong>Status jujur</strong>Setiap laporan bisa dilacak sampai bukti tuntas.</span>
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
            <a href="#beranda" class="auth-back">&larr; Beranda</a>
            <a href="#dashboard" class="auth-back">Lihat peta tanpa masuk</a>
          </div>

          <div class="auth-card">
            <div class="auth-card-head">
              <h2 id="auth-heading" class="auth-title">Masuk ke CIVORA</h2>
              <p class="auth-sub">Pilih jenis akun Anda.</p>
            </div>

            ${
              u.role === "guest"
                ? `<div class="auth-seg" role="tablist" aria-label="Jenis akun">
                    <button type="button" role="tab" class="auth-seg-btn" aria-selected="${a.tab === "warga"}" data-auth-tab="warga">Warga</button>
                    <button type="button" role="tab" class="auth-seg-btn" aria-selected="${a.tab === "staff"}" data-auth-tab="staff">Petugas &amp; Komunitas</button>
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

    main.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        a.tab = btn.getAttribute("data-auth-tab");
        a.error = "";
        rerender();
      });
    });

    const switchBtn = document.getElementById("auth-switch");
    if (switchBtn) {
      switchBtn.addEventListener("click", () => {
        state.currentRole = "guest";
        saveState();
        updateChrome();
        ui.auth = null;
        showToast("Anda telah keluar. Silakan masuk dengan akun lain.", "info");
        renderLoginView(main);
      });
    }

    const phoneForm = document.getElementById("auth-phone-form");
    if (phoneForm) {
      const phoneEl = document.getElementById("auth-phone");
      phoneEl.addEventListener("input", () => {
        phoneEl.value = phoneEl.value.replace(/[^\d\s]/g, "");
      });
      phoneForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const digits = phoneEl.value.replace(/\D/g, "").replace(/^0/, "");
        a.phone = phoneEl.value;
        a.consent = document.getElementById("auth-consent").checked;
        if (digits.length < 9 || digits.length > 13 || digits[0] !== "8") {
          a.error = "Nomor ponsel belum valid. Gunakan format 8xx, contoh 812 3456 7890.";
          rerender();
          document.getElementById("auth-phone").focus();
          return;
        }
        if (!a.consent) {
          a.error = "Centang persetujuan pemrosesan data untuk melanjutkan.";
          rerender();
          return;
        }
        a.error = "";
        a.step = 2;
        a.resendAt = Date.now() + 30000;
        rerender();
        showToast("Kode OTP dikirim (mode demo: 123456).", "info");
      });
    }

    const otpForm = document.getElementById("auth-otp-form");
    if (otpForm) {
      const boxes = [...otpForm.querySelectorAll("[data-otp]")];
      boxes[0].focus();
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

      document.getElementById("auth-change-phone").addEventListener("click", () => {
        a.step = 1;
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
          resendLabel.textContent = "Tidak menerima kode?";
          resendBtn.disabled = false;
          clearInterval(authResendTimer);
          authResendTimer = null;
        }
      }, 1000);
      resendBtn.addEventListener("click", () => {
        a.resendAt = Date.now() + 30000;
        a.error = "";
        rerender();
        showToast("Kode OTP baru dikirim (mode demo: 123456).", "info");
      });

      otpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = boxes.map((b) => b.value).join("");
        if (code.length !== 6) {
          a.error = "Masukkan 6 digit kode OTP.";
          rerender();
          return;
        }
        if (code !== "123456") {
          a.error = "Kode OTP salah. Periksa kembali pesan yang Anda terima.";
          rerender();
          return;
        }
        state.currentRole = "warga";
        saveState();
        updateChrome();
        ui.auth = null;
        showToast("Berhasil masuk sebagai Warga terverifikasi.", "success");
        const back = ui.returnHash || "#akun";
        ui.returnHash = null;
        navigate(back);
      });
    }

    const staffForm = document.getElementById("auth-staff-form");
    if (staffForm) {
      staffForm.querySelectorAll('input[name="auth-role"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          a.staffRole = radio.value;
          a.error = "";
          rerender();
        });
      });
      const passEl = document.getElementById("auth-pass");
      const toggle = document.getElementById("auth-pass-toggle");
      toggle.addEventListener("click", () => {
        const show = passEl.type === "password";
        passEl.type = show ? "text" : "password";
        toggle.textContent = show ? "Sembunyikan" : "Tampilkan";
        toggle.setAttribute("aria-pressed", String(show));
      });
      staffForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("auth-email").value.trim();
        const pass = passEl.value;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          a.error = "Format email kedinasan belum benar.";
          rerender();
          return;
        }
        if (pass.length < 8) {
          a.error = "Kata sandi minimal 8 karakter.";
          rerender();
          return;
        }
        state.currentRole = a.staffRole;
        saveState();
        updateChrome();
        ui.auth = null;
        showToast(`Berhasil masuk sebagai ${DATA.ROLES[state.currentRole].shortRole}.`, "success");
        const back = ui.returnHash || "#akun";
        ui.returnHash = null;
        navigate(back);
      });
    }
  }

  /* ========================================================================
     VIEW 10: AKUN, PENGATURAN PRIVASI & RUANG TUGAS (#akun)
     ======================================================================== */
  function renderAccountView(main) {
    const u = getUser();
    if (!state.accountPrefs) {
      state.accountPrefs = {
        district: "Tembalang",
        defaultAnonymous: true,
        statusNotif: true,
      };
    }
    const prefs = state.accountPrefs;
    const shortIntro =
      u.role === "guest"
        ? "Akses baca publik aktif. Masuk lewat OTP untuk melapor dan memantau layanan."
        : u.role === "warga"
        ? "Akun warga terverifikasi OTP. Identitas pribadi disembunyikan dari publik."
        : `Ruang tugas aktif untuk ${u.shortRole} Kota Semarang.`;

    const districts = [
      "Tembalang",
      "Banyumanik",
      "Semarang Tengah",
      "Semarang Selatan",
      "Pedurungan",
      "Gayamsari",
      "Candisari",
      "Gajahmungkur",
      "Semarang Barat",
      "Semarang Timur",
      "Semarang Utara",
    ];

    const roleSpecs = {
      guest: {
        can: [
          "Memantau peta laporan geospasial dan status terbuka Kota Semarang",
          "Memeriksa foto bukti tuntas sebelum dan sesudah penanganan",
          "Membaca katalog layanan harian, syarat dokumen, dan diskusi warga",
        ],
        boundary: "Masuk via OTP diperlukan untuk membuat laporan, mengajukan layanan digital, atau berpartisipasi di musyawarah.",
        shortcuts: [
          { label: "Buka Peta Laporan", href: "#peta" },
          { label: "Katalog Layanan", href: "#layanan" },
          { label: "Arsip Bukti Tuntas", href: "#transparansi" },
          { label: "Musyawarah Warga", href: "#musyawarah" },
        ],
      },
      warga: {
        can: [
          "Membuat laporan isu geospasial berpeta dengan perlindungan privasi & hapus EXIF otomatis",
          "Mengajukan layanan harian digital dan melacak status pengajuan",
          "Ikut musyawarah warga, kerja bakti, menyanggah status Tuntas, dan banding 1x bila Ditolak",
        ],
        boundary: "Tidak dapat mengubah status disposisi petugas dinas atau menggabungkan laporan warga lain.",
        shortcuts: [
          { label: "+ Buat Laporan Baru", href: "#lapor" },
          { label: "Ajukan Layanan", href: "#layanan" },
          { label: "Musyawarah Warga", href: "#musyawarah" },
          { label: "Agenda Kerja Bakti", href: "#komunitas" },
        ],
      },
      komunitas: {
        can: [
          "Memverifikasi kesesuaian laporan lapangan di wilayah Kota Semarang",
          "Mengelola agenda kerja bakti dan aksi kolaborasi warga",
          "Menutup Tuntas khusus laporan yang ditugaskan kepada komunitas",
        ],
        boundary: "Aturan pemisahan tugas: tidak boleh memverifikasi dan menutup Tuntas pada laporan yang sama.",
        shortcuts: [
          { label: "Daftar Laporan", href: "#laporan" },
          { label: "Kelola Kerja Bakti", href: "#komunitas" },
          { label: "Peta Wilayah", href: "#peta" },
          { label: "Musyawarah Warga", href: "#musyawarah" },
        ],
      },
      petugas: {
        can: [
          "Menerima laporan terverifikasi dan memperbarui status Ditindaklanjuti",
          "Mengalihkan laporan ke dinas berwenang lain (maksimal 2 kali sebelum eskalasi Admin)",
          "Mengunggah foto bukti penanganan untuk menutup status Tuntas",
        ],
        boundary: "Pengalihan ke-3 dan laporan diam melewati [BATAS WAKTU] otomatis naik ke Admin.",
        shortcuts: [
          { label: "Daftar Laporan", href: "#laporan" },
          { label: "Peta Laporan Dinas", href: "#peta" },
          { label: "Layanan Harian", href: "#layanan" },
          { label: "Arsip Bukti Tuntas", href: "#transparansi" },
        ],
      },
      admin: {
        can: [
          "Menggabungkan laporan duplikat dan memisahkan kembali bila keliru",
          "Menangani banding 1x laporan Ditolak serta eskalasi [BATAS WAKTU] & pengalihan >2x",
          "Moderasi topik musyawarah dan menjaga kualitas data lintas wilayah",
        ],
        boundary: "Setiap keputusan moderasi dan pemisahan laporan wajib menyertakan alasan tertulis pada riwayat.",
        shortcuts: [
          { label: "Daftar Laporan", href: "#laporan" },
          { label: "Moderasi Musyawarah", href: "#musyawarah" },
          { label: "Peta Sebaran Wilayah", href: "#peta" },
          { label: "Transparansi Bukti", href: "#transparansi" },
        ],
      },
    };
    const spec = roleSpecs[u.role] || roleSpecs.guest;

    main.innerHTML = `
      <div class="container">
        <section class="profile-header" aria-label="Profil akun">
          <div class="profile-top-row">
            <div class="profile-identity">
              <div class="profile-avatar-lg" aria-hidden="true">${esc(u.avatar)}</div>
              <div>
                <h1>${esc(u.name)}</h1>
                <p class="profile-summary">${esc(shortIntro)}</p>
              </div>
            </div>
            ${
              u.role === "guest"
                ? `<button type="button" class="btn btn-action" id="btn-otp-login">Masuk via OTP</button>`
                : `<button type="button" class="btn btn-outline-light" id="btn-sign-out">Keluar Akun</button>`
            }
          </div>

          <details class="access-disclosure">
            <summary>
              <span class="access-sum-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                <span>Hak Akses &amp; Pintasan Peran (${esc(u.shortRole)})</span>
              </span>
              <span class="access-sum-right">
                <span class="tabular">${spec.can.length} kewenangan &middot; ${spec.shortcuts.length} pintasan</span>
                <svg class="access-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
              </span>
            </summary>
            <div class="access-disclosure-body">
              <div class="access-grid">
                <div>
                  <div class="access-col-title">Kewenangan Aktif</div>
                  <ul class="access-list">
                    ${spec.can
                      .map(
                        (item) => `
                        <li>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3CC7BC" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:2px;" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                          <span>${esc(item)}</span>
                        </li>
                      `
                      )
                      .join("")}
                  </ul>
                  <div class="access-boundary">${esc(spec.boundary)}</div>
                </div>
                <div>
                  <div class="access-col-title">Pintasan Cepat Peran</div>
                  <div class="access-shortcuts">
                    ${spec.shortcuts
                      .map(
                        (sc) => `
                        <a href="${esc(sc.href)}" class="access-shortcut-btn">
                          <span>${esc(sc.label)}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </a>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              </div>
            </div>
          </details>
        </section>

        <div class="grid-12">
          <aside class="col-4" aria-label="Pengaturan akun dan privasi">
            ${
              u.role === "guest"
                ? `
                  <section class="acct-settings-box">
                    <div class="acct-settings-head">
                      <h2>Anda Belum Masuk</h2>
                      <p>Masuk dengan nomor ponsel (OTP) untuk mengatur wilayah domisili, mode anonim, dan notifikasi status.</p>
                    </div>
                    <a href="#masuk" class="btn btn-primary btn-block">Masuk ke Akun CIVORA</a>
                    <div class="tag-subtle" style="border-top:1px solid var(--border-hairline); padding-top:var(--s-3);">
                      Sebagai tamu publik, Anda tetap dapat memantau peta laporan dan memeriksa bukti tuntas terbuka.
                    </div>
                  </section>
                `
                : `
                  <section class="acct-settings-box">
                    <div class="acct-settings-head">
                      <h2>Pengaturan Akun &amp; Privasi</h2>
                      <p>Data identitas, wilayah domisili, dan preferensi pelaporan Anda.</p>
                    </div>

                    <div class="acct-meta-list">
                      <div class="acct-meta-row">
                        <span>Status Sesi</span>
                        <strong>Terverifikasi OTP</strong>
                      </div>
                      <div class="acct-meta-row">
                        <span>Peran Aktif</span>
                        <strong>${esc(u.shortRole)}</strong>
                      </div>
                      <div class="acct-meta-row">
                        <span>Kontak Terdaftar</span>
                        <strong>+62 812-****-4410</strong>
                      </div>
                    </div>

                    <div>
                      <label class="label" for="acct-district-select">Wilayah Domisili (Kota Semarang)</label>
                      <select id="acct-district-select" class="select">
                        ${districts.map((d) => `<option value="${esc(d)}" ${prefs.district === d ? "selected" : ""}>Kec. ${esc(d)}</option>`).join("")}
                      </select>
                    </div>

                    <div style="display:grid; gap:var(--s-2);">
                      <button type="button" role="switch" aria-checked="${prefs.defaultAnonymous}" class="acct-switch-row ${prefs.defaultAnonymous ? "is-on" : ""}" id="pref-anon">
                        <span>
                          <strong>Mode Anonim Default</strong>
                          <small>Nama dan kontak tidak ditampilkan pada halaman laporan publik.</small>
                        </span>
                        <span class="acct-switch-pill" aria-hidden="true">${prefs.defaultAnonymous ? "Aktif" : "Nonaktif"}</span>
                      </button>

                      <button type="button" role="switch" aria-checked="${prefs.statusNotif}" class="acct-switch-row ${prefs.statusNotif ? "is-on" : ""}" id="pref-notif">
                        <span>
                          <strong>Notifikasi Perubahan Status</strong>
                          <small>Terima pemberitahuan saat laporan diverifikasi, ditindaklanjuti, atau tuntas.</small>
                        </span>
                        <span class="acct-switch-pill" aria-hidden="true">${prefs.statusNotif ? "Aktif" : "Nonaktif"}</span>
                      </button>
                    </div>

                    <div class="tag-subtle" style="border-top:1px solid var(--border-hairline); padding-top:var(--s-3);">
                      Penghapusan metadata lokasi EXIF pada foto unggahan selalu aktif demi keamanan pelapor.
                    </div>
                  </section>
                `
            }
          </aside>

          <div class="col-8" id="role-workspace"></div>
        </div>
      </div>
    `;

    const otpBtn = document.getElementById("btn-otp-login");
    if (otpBtn) {
      otpBtn.addEventListener("click", () => {
        ui.returnHash = "#akun";
        navigate("#masuk");
      });
    }

    const signOutBtn = document.getElementById("btn-sign-out");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => {
        state.currentRole = "guest";
        saveState();
        updateChrome();
        showToast("Anda telah keluar dari akun.", "info");
        navigate("#masuk");
      });
    }

    const districtSel = document.getElementById("acct-district-select");
    if (districtSel) {
      districtSel.addEventListener("change", () => {
        state.accountPrefs.district = districtSel.value;
        saveState();
        showToast(`Wilayah domisili disimpan: Kec. ${districtSel.value}.`, "success");
      });
    }

    const anonBtn = document.getElementById("pref-anon");
    if (anonBtn) {
      anonBtn.addEventListener("click", () => {
        state.accountPrefs.defaultAnonymous = !state.accountPrefs.defaultAnonymous;
        saveState();
        renderAccountView(main);
        showToast(state.accountPrefs.defaultAnonymous ? "Mode anonim default diaktifkan." : "Mode anonim default dimatikan.", "info");
      });
    }

    const notifBtn = document.getElementById("pref-notif");
    if (notifBtn) {
      notifBtn.addEventListener("click", () => {
        state.accountPrefs.statusNotif = !state.accountPrefs.statusNotif;
        saveState();
        renderAccountView(main);
        showToast(state.accountPrefs.statusNotif ? "Notifikasi pembaruan status aktif." : "Notifikasi pembaruan status dimatikan.", "info");
      });
    }

    const host = document.getElementById("role-workspace");
    if (u.role === "guest" || u.role === "warga") renderWargaWorkspace(host, u);
    else if (u.role === "komunitas") renderKomunitasWorkspace(host, u);
    else if (u.role === "petugas") renderPetugasWorkspace(host, u);
    else if (u.role === "admin") renderAdminWorkspace(host, u);
  }

  function renderWargaWorkspace(host, u) {
    const activeTab = ["laporan", "layanan", "kegiatan", "draf"].includes(ui.akunTab) ? ui.akunTab : "laporan";
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const myEvents = (state.events || []).filter((ev) => (state.joinedEventIds || []).includes(ev.id));
    const draft = loadDraft();

    host.innerHTML = `
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Aktivitas warga">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "laporan"}" data-tab="laporan">Laporan (${myReports.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "layanan"}" data-tab="layanan">Layanan (${state.serviceTickets.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "kegiatan"}" data-tab="kegiatan">Kerja Bakti (${myEvents.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "draf"}" data-tab="draf">Draf (${draft ? 1 : 0})</button>
        </div>
      </div>
      <div id="warga-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-tab");
        renderWargaWorkspace(host, u);
      });
    });

    const body = host.querySelector("#warga-tab-body");
    if (activeTab === "laporan") {
      body.innerHTML =
        myReports.length === 0
          ? `<div class="empty-state"><h2>Belum ada laporan yang dipantau</h2><p>Buat laporan baru atau tekan Ikut Pantau pada titik laporan di peta.</p><a href="#peta" class="btn btn-primary btn-sm">Buka Peta Laporan</a></div>`
          : `<div class="ledger">
              ${myReports
                .map(
                  (r) => `
                  <a href="#laporan/${esc(r.id)}" class="ledger-row" style="align-items:center;">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        ${renderCategoryTag(r.category)}
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">${esc(r.address)} &middot; Pembaruan: ${esc(r.updatedAt)}</div>
                    </div>
                    <span class="prose-link" style="font-size:var(--text-xs);">Periksa</span>
                  </a>
                `
                )
                .join("")}
            </div>`;
    } else if (activeTab === "layanan") {
      body.innerHTML =
        state.serviceTickets.length === 0
          ? `<div class="empty-state"><h2>Belum ada pengajuan layanan digital</h2><p>Ajukan permohonan surat pengantar atau jadwal layanan melalui halaman Layanan Harian.</p><a href="#layanan" class="btn btn-primary btn-sm">Buka Layanan Harian</a></div>`
          : `<div class="ledger">
              ${state.serviceTickets
                .map(
                  (t) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(t.id)}</span>
                        <span class="badge ${t.status === "Selesai" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(t.status)}</span>
                        <span class="tag-subtle tabular">${esc(t.createdAt)}</span>
                      </div>
                      <h2 class="ledger-title">${esc(t.serviceTitle)}</h2>
                      <div class="ledger-sub">${esc(t.note)} &middot; Pelaksana: <strong>${esc(t.agency)}</strong></div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
    } else if (activeTab === "kegiatan") {
      body.innerHTML =
        myEvents.length === 0
          ? `<div class="empty-state"><h2>Belum terdaftar pada kerja bakti</h2><p>Pilih agenda kerja bakti lingkungan terdekat pada halaman Komunitas.</p><a href="#komunitas" class="btn btn-primary btn-sm">Lihat Agenda Kerja Bakti</a></div>`
          : `<div class="ledger">
              ${myEvents
                .map(
                  (ev) => `
                  <div class="ledger-row" style="align-items:center;">
                    <div class="date-stamp">
                      <span class="date-stamp-month">${esc(ev.month)}</span>
                      <span class="date-stamp-day tabular">${esc(ev.day)}</span>
                    </div>
                    <div class="ledger-main">
                      <span class="badge badge-tuntas" style="width:fit-content;">Terdaftar</span>
                      <h2 class="ledger-title">${esc(ev.title)}</h2>
                      <div class="ledger-sub">${esc(ev.location)} &middot; ${esc(ev.time)}</div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
    } else {
      body.innerHTML = draft
        ? `<div class="panel panel-pad">
             <h2 style="font-size:var(--text-base); margin-bottom:6px;">${esc(draft.title || "Draf Laporan Tersimpan")}</h2>
             <p style="font-size:var(--text-sm); margin-bottom:12px;">${esc(draft.address)} &middot; ${esc(draft.description || "Belum ada deskripsi")}</p>
             <div style="display:flex; gap:8px;">
               <a href="#lapor" class="btn btn-action btn-sm">Lanjutkan Pengisian</a>
               <button type="button" class="btn btn-danger-outline btn-sm" id="btn-clear-draft">Hapus Draf</button>
             </div>
           </div>`
        : `<div class="empty-state"><h2>Tidak ada draf laporan tersimpan</h2><p>Saat Anda mengisi formulir laporan pada koneksi lambat, isian otomatis diamankan di perangkat ini.</p><a href="#lapor" class="btn btn-action btn-sm">Buat Laporan</a></div>`;
      const clr = body.querySelector("#btn-clear-draft");
      if (clr) {
        clr.addEventListener("click", () => {
          clearDraft();
          showToast("Draf offline dihapus.");
          renderWargaWorkspace(host, u);
        });
      }
    }
  }

  function renderKomunitasWorkspace(host, u) {
    const activeTab = ["verifikasi", "tugas"].includes(ui.akunTab) ? ui.akunTab : "verifikasi";
    const needVerify = state.reports.filter((r) => r.status === "diterima");
    const assignedToKomunitas = state.reports.filter(
      (r) => r.assignedTo === "Komunitas Lapangan" && (r.status === "diverifikasi" || r.status === "ditindaklanjuti")
    );

    host.innerHTML = `
      <div class="banner banner-info" style="margin-bottom:16px;">
        <span><strong>Pemisahan Kewenangan Komunitas:</strong> Boleh memverifikasi laporan awal dan menutup Tuntas laporan yang ditugaskan ke Komunitas Lapangan, tetapi <strong>dilarang menutup laporan yang diverifikasi oleh akun yang sama</strong>.</span>
      </div>
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Tugas komunitas lapangan">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "verifikasi"}" data-ktab="verifikasi">Verifikasi (${needVerify.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "tugas"}" data-ktab="tugas">Tugas (${assignedToKomunitas.length})</button>
        </div>
      </div>
      <div id="komunitas-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-ktab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-ktab");
        renderKomunitasWorkspace(host, u);
      });
    });

    const body = host.querySelector("#komunitas-tab-body");
    if (activeTab === "verifikasi") {
      body.innerHTML =
        needVerify.length === 0
          ? `<div class="empty-state"><h2>Antrean verifikasi kosong</h2><p>Seluruh laporan berstatus Diterima telah selesai diperiksa.</p></div>`
          : `<div class="ledger">
              ${needVerify
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        ${renderCategoryTag(r.category)}
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">${esc(r.address)}</div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                        <button type="button" class="btn btn-primary btn-sm" data-k-verify="${esc(r.id)}">Verifikasi</button>
                        <button type="button" class="btn btn-outline btn-sm" data-k-merge="${esc(r.id)}">Gabungkan Duplikat</button>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Buka Detail</a>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-k-verify]").forEach((b) => b.addEventListener("click", () => actionVerifyReport(b.getAttribute("data-k-verify"))));
      body.querySelectorAll("[data-k-merge]").forEach((b) => b.addEventListener("click", () => actionMergeReport(b.getAttribute("data-k-merge"))));
    } else {
      body.innerHTML =
        assignedToKomunitas.length === 0
          ? `<div class="empty-state"><h2>Tidak ada tugas aktif</h2><p>Belum ada laporan berstatus Diverifikasi yang ditugaskan ke Komunitas Lapangan.</p></div>`
          : `<div class="ledger">
              ${assignedToKomunitas
                .map((r) => {
                  const check = canCloseReport(r, u);
                  return `
                    <div class="ledger-row">
                      <div class="ledger-main">
                        <div class="ledger-top">
                          <span class="dossier-code">${esc(r.id)}</span>
                          ${renderStatusBadge(r.status)}
                        </div>
                        <h2 class="ledger-title">${esc(r.title)}</h2>
                        <div class="ledger-sub">${esc(r.address)}</div>
                        <div style="margin-top:8px;">
                          ${
                            check.ok
                              ? `<button type="button" class="btn btn-teal btn-sm" data-k-close="${esc(r.id)}">Unggah Bukti &amp; Tuntas</button>`
                              : `<div class="banner banner-warning" style="font-size:var(--text-xs); padding:8px 10px;"><span>${esc(check.reason)}</span></div>`
                          }
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>`;
      body.querySelectorAll("[data-k-close]").forEach((b) => b.addEventListener("click", () => actionCloseTuntas(b.getAttribute("data-k-close"))));
    }
  }

  function renderPetugasWorkspace(host, u) {
    const activeTab = ["laporan", "layanan"].includes(ui.akunTab) ? ui.akunTab : "laporan";
    const queue = state.reports.filter(
      (r) => r.assignedTo === u.agency && (r.status === "diverifikasi" || r.status === "ditindaklanjuti")
    );
    const agencyTickets = state.serviceTickets.filter((t) => t.agency === u.agency);
    if (!ui.petugasSelectedId || !queue.some((r) => r.id === ui.petugasSelectedId)) {
      ui.petugasSelectedId = queue[0] ? queue[0].id : null;
    }
    const sel = queue.find((r) => r.id === ui.petugasSelectedId);

    host.innerHTML = `
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Ruang tugas petugas dinas">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "laporan"}" data-ptab="laporan">Laporan (${queue.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "layanan"}" data-ptab="layanan">Layanan (${agencyTickets.length})</button>
        </div>
      </div>
      <div id="petugas-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-ptab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-ptab");
        renderPetugasWorkspace(host, u);
      });
    });

    const body = host.querySelector("#petugas-tab-body");
    if (activeTab === "layanan") {
      body.innerHTML =
        agencyTickets.length === 0
          ? `<div class="empty-state"><h2>Belum ada pengajuan layanan masuk</h2><p>Permohonan formulir digital untuk ${esc(u.agency)} akan tampil di sini.</p></div>`
          : `<div class="ledger">
              ${agencyTickets
                .map(
                  (t) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(t.id)}</span>
                        <span class="badge ${t.status === "Selesai" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(t.status)}</span>
                        <span class="tag-subtle tabular">${esc(t.createdAt)}</span>
                      </div>
                      <h2 class="ledger-title">${esc(t.serviceTitle)}</h2>
                      <div class="ledger-sub">${esc(t.note)}</div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                        ${t.status === "Diterima" ? `<button type="button" class="btn btn-primary btn-sm" data-svc-step="${esc(t.id)}" data-next="Diproses">Mulai Proses</button>` : ""}
                        ${t.status !== "Selesai" ? `<button type="button" class="btn btn-teal btn-sm" data-svc-step="${esc(t.id)}" data-next="Selesai">Tandai Selesai</button>` : `<span class="tag-subtle">Telah diselesaikan.</span>`}
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-svc-step]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.getAttribute("data-svc-step");
          const next = b.getAttribute("data-next");
          const tk = state.serviceTickets.find((x) => x.id === id);
          if (!tk) return;
          tk.status = next;
          addAudit(`Petugas memperbarui layanan ${id} menjadi ${next}.`);
          addNotification(`Pengajuan layanan ${id} kini berstatus ${next}.`, "#akun");
          saveState();
          showToast(`Layanan ${id} diperbarui ke ${next}.`);
          renderPetugasWorkspace(host, u);
        });
      });
      return;
    }

    if (queue.length === 0) {
      body.innerHTML = `<div class="empty-state"><h2>Antrean ${esc(u.agency)} kosong</h2><p>Seluruh laporan terverifikasi untuk dinas ini telah diselesaikan.</p></div>`;
      return;
    }

    body.innerHTML = `
      <div class="grid-12">
        <div class="col-5">
          <div class="ledger">
            ${queue
              .map(
                (r) => `
                <div class="ledger-row is-interactive ${sel && sel.id === r.id ? "is-selected" : ""}" data-p-sel="${esc(r.id)}" tabindex="0" role="button">
                  <div class="ledger-main">
                    <div class="ledger-top">
                      <span class="dossier-code">${esc(r.id)}</span>
                      ${renderStatusBadge(r.status)}
                      ${r.isOverdue ? `<span class="escalate-flag">Lewat [BATAS WAKTU]</span>` : ""}
                    </div>
                    <h2 class="ledger-title" style="font-size:var(--text-sm);">${esc(r.title)}</h2>
                    <div class="ledger-sub">${esc(r.district)} &middot; Pengalihan: ${r.transferCount || 0}/2</div>
                  </div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="col-7">
          ${
            sel
              ? `<article class="panel panel-pad">
                   <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                     <div class="ledger-top">
                       <span class="dossier-code">${esc(sel.id)}</span>
                       ${renderStatusBadge(sel.status)}
                     </div>
                     <a href="#laporan/${esc(sel.id)}" class="prose-link" style="font-size:var(--text-xs);">Buka Halaman Detail</a>
                   </div>
                   <h2 style="margin-bottom:8px;">${esc(sel.title)}</h2>
                   <p style="font-size:var(--text-sm); margin-bottom:10px;">${esc(sel.description)}</p>
                   <p class="tag-subtle" style="margin-bottom:16px;">Titik Lokasi: ${esc(sel.address)} &middot; Riwayat alih dinas: ${sel.transferCount || 0}/2</p>

                   <div style="display:flex; flex-wrap:wrap; gap:8px; border-top:1px solid var(--border-hairline); padding-top:14px;">
                     ${sel.status === "diverifikasi" ? `<button type="button" class="btn btn-primary" id="p-followup">Mulai Tindaklanjuti</button>` : ""}
                     <button type="button" class="btn btn-teal" id="p-close">Unggah Bukti &amp; Tuntas</button>
                     <button type="button" class="btn btn-outline" id="p-transfer">Alihkan Dinas (${sel.transferCount || 0}/2)</button>
                   </div>
                 </article>`
              : ""
          }
        </div>
      </div>
    `;

    body.querySelectorAll("[data-p-sel]").forEach((el) => {
      const pick = () => {
        ui.petugasSelectedId = el.getAttribute("data-p-sel");
        renderPetugasWorkspace(host, u);
      };
      el.addEventListener("click", pick);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick();
        }
      });
    });
    const fBtn = body.querySelector("#p-followup");
    if (fBtn && sel) fBtn.addEventListener("click", () => actionStartFollowUp(sel.id));
    const cBtn = body.querySelector("#p-close");
    if (cBtn && sel) cBtn.addEventListener("click", () => actionCloseTuntas(sel.id));
    const tBtn = body.querySelector("#p-transfer");
    if (tBtn && sel) tBtn.addEventListener("click", () => actionTransferReport(sel.id));
  }

  function renderAdminWorkspace(host, u) {
    const activeTab = ["eskalasi", "banding", "duplikat", "musyawarah", "rbac", "audit"].includes(ui.akunTab) ? ui.akunTab : "eskalasi";
    const escalated = state.reports.filter((r) => r.isOverdue || r.escalatedToAdmin);
    const appeals = state.reports.filter((r) => r.status === "ditolak" && r.appealStatus === "pending");
    const merged = state.reports.filter((r) => r.status === "digabung");
    const flaggedTopics = state.discussions.filter((d) => d.flagged && !d.hiddenByModerator);

    host.innerHTML = `
      <div class="tabs-wrap">
        <div class="tabs" role="tablist" aria-label="Moderasi dan tata kelola admin">
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "eskalasi"}" data-atab="eskalasi">Eskalasi (${escalated.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "banding"}" data-atab="banding">Banding (${appeals.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "duplikat"}" data-atab="duplikat">Digabung (${merged.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "musyawarah"}" data-atab="musyawarah">Moderasi (${flaggedTopics.length})</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "rbac"}" data-atab="rbac">RBAC</button>
          <button type="button" role="tab" class="tab-btn" aria-selected="${activeTab === "audit"}" data-atab="audit">Audit (${state.auditLog.length})</button>
        </div>
      </div>
      <div id="admin-tab-body" role="tabpanel"></div>
    `;
    ensureActiveTabVisible(host);

    host.querySelectorAll("[data-atab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-atab");
        renderAdminWorkspace(host, u);
      });
    });

    const body = host.querySelector("#admin-tab-body");
    if (activeTab === "eskalasi") {
      body.innerHTML =
        escalated.length === 0
          ? `<div class="empty-state"><h2>Tidak ada eskalasi aktif</h2><p>Seluruh laporan berjalan dalam batas waktu dan batas pengalihan dinas.</p></div>`
          : `<div class="ledger">
              ${escalated
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        <span class="escalate-flag">Eskalasi Admin</span>
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">Penanggung jawab: ${esc(r.assignedTo)} &middot; Pengalihan: ${r.transferCount || 0}/2</div>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                        ${r.status === "diterima" ? `<button type="button" class="btn btn-primary btn-sm" data-a-verify="${esc(r.id)}">Verifikasi Sekarang</button>` : ""}
                        <button type="button" class="btn btn-outline btn-sm" data-a-resolve-esc="${esc(r.id)}">Tandai Eskalasi Selesai</button>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Buka Detail</a>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-a-verify]").forEach((b) => b.addEventListener("click", () => actionVerifyReport(b.getAttribute("data-a-verify"))));
      body.querySelectorAll("[data-a-resolve-esc]").forEach((b) =>
        b.addEventListener("click", () => {
          const r = findReport(b.getAttribute("data-a-resolve-esc"));
          if (!r) return;
          r.isOverdue = false;
          r.escalatedToAdmin = false;
          addAudit(`Admin menyelesaikan penandaan eskalasi ${r.id}.`);
          saveState();
          showToast(`Eskalasi ${r.id} diselesaikan.`);
          renderAdminWorkspace(host, u);
        })
      );
    } else if (activeTab === "banding") {
      body.innerHTML =
        appeals.length === 0
          ? `<div class="empty-state"><h2>Tidak ada antrean banding</h2><p>Banding 1x dari pelapor atas laporan berstatus Ditolak (contoh: CVR-008) akan masuk ke antrean ini.</p></div>`
          : `<div class="ledger">
              ${appeals
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <span class="dossier-code" style="width:fit-content;">${esc(r.id)}</span>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <p style="font-size:var(--text-xs);"><strong>Alasan Penolakan Awal:</strong> ${esc(r.rejectReason)}</p>
                      <p style="font-size:var(--text-xs);"><strong>Alasan Banding Pelapor:</strong> ${esc(r.appealReason)}</p>
                      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                        <button type="button" class="btn btn-teal btn-sm" data-app-ok="${esc(r.id)}">Terima Banding (Kembali ke Diterima)</button>
                        <button type="button" class="btn btn-danger-outline btn-sm" data-app-no="${esc(r.id)}">Tolak Banding (Final)</button>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-app-ok]").forEach((b) => b.addEventListener("click", () => actionReviewAppeal(b.getAttribute("data-app-ok"), true)));
      body.querySelectorAll("[data-app-no]").forEach((b) => b.addEventListener("click", () => actionReviewAppeal(b.getAttribute("data-app-no"), false)));
    } else if (activeTab === "duplikat") {
      body.innerHTML =
        merged.length === 0
          ? `<div class="empty-state"><h2>Tidak ada laporan berstatus Digabung</h2><p>Laporan duplikat yang digabungkan dapat dipisahkan kembali dari tab ini.</p></div>`
          : `<div class="ledger">
              ${merged
                .map(
                  (r) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-top">
                        <span class="dossier-code">${esc(r.id)}</span>
                        ${renderStatusBadge(r.status)}
                        <span class="tag-subtle">Induk: <strong>${esc(r.mergedInto)}</strong></span>
                      </div>
                      <h2 class="ledger-title">${esc(r.title)}</h2>
                      <div class="ledger-sub">Status sebelum digabung: ${esc(r.previousStatus || "diterima")}</div>
                      <div style="display:flex; gap:8px; margin-top:8px;">
                        <button type="button" class="btn btn-outline btn-sm" data-a-unmerge="${esc(r.id)}">Pisahkan Laporan</button>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Buka Detail</a>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-a-unmerge]").forEach((b) => b.addEventListener("click", () => actionUnmergeReport(b.getAttribute("data-a-unmerge"))));
    } else if (activeTab === "musyawarah") {
      body.innerHTML =
        flaggedTopics.length === 0
          ? `<div class="empty-state"><h2>Tidak ada konten musyawarah yang dilaporkan</h2><p>Topik warga yang ditandai lewat tombol Laporkan akan diperiksa di sini.</p></div>`
          : `<div class="ledger">
              ${flaggedTopics
                .map(
                  (d) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <span class="dossier-code" style="width:fit-content;">${esc(d.id)}</span>
                      <h2 class="ledger-title">${esc(d.title)}</h2>
                      <p style="font-size:var(--text-sm);">${esc(d.body)}</p>
                      <div style="display:flex; gap:8px; margin-top:8px;">
                        <button type="button" class="btn btn-outline btn-sm" data-mod-keep="${esc(d.id)}">Pertahankan Tayang</button>
                        <button type="button" class="btn btn-danger-outline btn-sm" data-mod-hide="${esc(d.id)}">Sembunyikan Topik</button>
                      </div>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>`;
      body.querySelectorAll("[data-mod-keep]").forEach((b) =>
        b.addEventListener("click", () => {
          const t = state.discussions.find((x) => x.id === b.getAttribute("data-mod-keep"));
          if (t) t.flagged = false;
          addAudit(`Moderator mempertahankan topik ${t.id}.`);
          saveState();
          showToast("Topik dipertahankan.");
          renderAdminWorkspace(host, u);
        })
      );
      body.querySelectorAll("[data-mod-hide]").forEach((b) =>
        b.addEventListener("click", () => {
          const t = state.discussions.find((x) => x.id === b.getAttribute("data-mod-hide"));
          if (t) t.hiddenByModerator = true;
          addAudit(`Moderator menyembunyikan topik ${t.id}.`);
          saveState();
          showToast("Topik disembunyikan.");
          renderAdminWorkspace(host, u);
        })
      );
    } else if (activeTab === "rbac") {
      body.innerHTML = `
        <div class="table-region" tabindex="0" role="region" aria-label="Matriks kewenangan peran CIVORA">
          <table class="civic-table">
            <thead>
              <tr>
                <th>Kewenangan Operasi</th>
                <th>Tamu</th>
                <th>Warga</th>
                <th>Komunitas</th>
                <th>Petugas Dinas</th>
                <th>Admin</th>
              </tr>
            </thead>
            <tbody>
              ${DATA.RBAC_MATRIX.map(
                (row) => `
                <tr>
                  <td><strong>${esc(row.capability)}</strong></td>
                  <td>${esc(row.guest)}</td>
                  <td>${esc(row.warga)}</td>
                  <td>${esc(row.komunitas)}</td>
                  <td>${esc(row.petugas)}</td>
                  <td>${esc(row.admin)}</td>
                </tr>
              `
              ).join("")}
            </tbody>
          </table>
        </div>
        <p class="field-hint" style="margin-top:8px;">*Komunitas Lapangan hanya dapat menutup Tuntas laporan yang ditugaskan kepadanya, serta dilarang menutup laporan yang diverifikasi oleh akun yang sama.</p>
      `;
    } else {
      body.innerHTML = `<div class="panel panel-pad"><ol class="timeline">${state.auditLog
        .map(
          (item) => `
          <li class="timeline-item">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div style="font-size:var(--text-xs);"><strong>${esc(item.actor)}</strong> &middot; <span class="tag-subtle tabular">${esc(item.at)}</span></div>
            <p style="font-size:var(--text-sm);">${esc(item.action)}</p>
          </li>
        `
        )
        .join("")}</ol></div>`;
    }
  }

  /* ---------- Global Bindings & Initial Boot ---------- */
  const roleTrigger = document.getElementById("role-trigger-btn");
  if (roleTrigger) roleTrigger.addEventListener("click", () => { window.location.hash = "#akun"; });

  const globalSearchBtn = document.getElementById("global-search-btn");
  const mobileSearchBtn = document.getElementById("mobile-search-btn");
  if (globalSearchBtn) globalSearchBtn.addEventListener("click", openGlobalSearchModal);
  if (mobileSearchBtn) mobileSearchBtn.addEventListener("click", openGlobalSearchModal);

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openGlobalSearchModal();
    }
  });

  const sidebarOpenBtn = document.getElementById("sidebar-open-btn");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  if (sidebarOpenBtn) {
    sidebarOpenBtn.addEventListener("click", () => {
      const sb = document.getElementById("portal-sidebar");
      if (sb) sb.classList.add("is-open");
      if (sidebarBackdrop) sidebarBackdrop.hidden = false;
      sidebarOpenBtn.setAttribute("aria-expanded", "true");
    });
  }
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  /* ---------- Intro Curtain Controller (Once per session + Skippable) ---------- */
  let introTimers = [];
  function finishIntro() {
    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
    const intro = document.getElementById("intro");
    document.documentElement.classList.remove("intro-lock");
    if (intro) {
      intro.classList.remove("is-open");
      intro.hidden = true;
    }
    try { sessionStorage.setItem("civora_intro_seen", "1"); } catch (_) {}
  }

  function playIntroCurtain(force) {
    const intro = document.getElementById("intro");
    if (!intro) return;
    if (!force) {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishIntro();
        return;
      }
      try {
        if (sessionStorage.getItem("civora_intro_seen") === "1") {
          finishIntro();
          return;
        }
      } catch (_) {}
    }
    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
    // Reset animations cleanly on replay
    intro.classList.remove("is-open");
    intro.hidden = false;
    document.documentElement.classList.add("intro-lock");
    const clone = intro.cloneNode(true);
    intro.parentNode.replaceChild(clone, intro);
    const skip = clone.querySelector("#intro-skip-btn");
    if (skip) skip.addEventListener("click", finishIntro);

    introTimers.push(setTimeout(() => {
      clone.classList.add("is-open");
    }, 3400));
    introTimers.push(setTimeout(finishIntro, 4750));
  }

  window.addEventListener("keydown", (e) => {
    const intro = document.getElementById("intro");
    if (e.key === "Escape" && intro && !intro.hidden) {
      finishIntro();
    }
  });

  document.querySelectorAll("[data-scroll-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-sec");
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const demoBtn = document.getElementById("open-demo-mode-btn");
  if (demoBtn) demoBtn.addEventListener("click", openDemoModeModal);

  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("DOMContentLoaded", () => {
    const hasHash = Boolean(window.location.hash && window.location.hash !== "#");
    if (!hasHash) window.location.hash = "#beranda";
    renderRoute();
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") {
      finishIntro();
      openDemoModeModal();
    } else if (parseHash().name === "beranda") {
      playIntroCurtain(false);
    }
  });
})();
