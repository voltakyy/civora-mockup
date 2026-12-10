/* ==========================================================================
   CIVORA Mockup Application (Pure JS + Leaflet OpenStreetMap)
   8-Status Lifecycle, Strict Role SoD, Offline Draft, EXIF Strip, Post-Mod
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.CIVORA_DATA;
  const STATE_KEY = "civora_mockup_state_v5";
  const DRAFT_KEY = "civora_report_draft_v5";
  const SEMARANG_CENTER = [-7.0051, 110.4381];

  let activeMaps = [];
  let state = loadState();

  const ui = {
    orientDismissed: false,
    sheetExpanded: false,
    selectedReportId: null,
    mapLayer: "standard",
    mapFilters: { q: "", category: "all", status: "all", urgency: "all" },
    serviceFilters: { q: "", type: "all" },
    discussionTab: "topik",
    discussionDistrict: "all",
    akunTab: "default",
    petugasSelectedId: null,
    pendingActionAfterOtp: null
  };

  /* ---------- State Persistence ---------- */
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
          text: "Laporan CVR-001 telah ditandai Tuntas disertai foto bukti terbuka.",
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
      return raw ? JSON.parse(raw) : null;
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

  /* ---------- Helpers & Icons ---------- */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCategoryColor(catId) {
    const found = DATA.CATEGORIES.find((c) => c.id === catId);
    return found ? found.color : "#475569";
  }

  function getCategoryLabel(catId) {
    const found = DATA.CATEGORIES.find((c) => c.id === catId);
    return found ? found.label : catId;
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
    const common = 'width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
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

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  /* ---------- Accessible Modal ---------- */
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
    if (modalEl && modalEl.open) modalEl.close();
    modalBodyEl.innerHTML = "";
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalEl) {
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
  }

  /* ---------- EXIF Strip & Client-Side Photo Compression ---------- */
  function stripExifAndCompress(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("File bukan gambar yang valid."));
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
          // Re-encoding via canvas strips EXIF metadata (GPS, camera model, timestamp)
          const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Lightweight OTP Modal ---------- */
  function requireLoginOrRun(actionLabel, callback) {
    if (state.currentRole !== "guest") {
      callback();
      return;
    }
    ui.pendingActionAfterOtp = callback;
    openModal(
      "Verifikasi Nomor HP (OTP)",
      `Masuk akun ringan untuk ${actionLabel}. Nama dan kontak Anda tidak ditampilkan ke publik.`,
      `
        <form id="otp-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="otp-phone">Nomor HP (WhatsApp / SMS)</label>
            <input class="input" id="otp-phone" type="tel" value="0812-3456-4410" required />
            <span class="field-hint">Hanya dipakai untuk notifikasi status dan pencegahan spam.</span>
          </div>
          <div class="field">
            <label class="field-label" for="otp-code">Kode OTP (Mockup: 123456)</label>
            <input class="input tabular" id="otp-code" type="text" value="123456" maxlength="6" required />
          </div>
          <div class="banner banner-info" style="font-size: 0.78rem;">
            <span>Privasi: Identitas pelapor disembunyikan dari publik secara default.</span>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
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
          if (code.length < 4) {
            showToast("Masukkan kode OTP minimal 4 digit.");
            return;
          }
          state.currentRole = "warga";
          saveState();
          updateChrome();
          closeModal();
          showToast("Verifikasi OTP berhasil. Anda masuk sebagai Warga.");
          const cb = ui.pendingActionAfterOtp;
          ui.pendingActionAfterOtp = null;
          if (typeof cb === "function") cb();
        });
      }
    );
  }

  /* ---------- 8-Status Transition Actions ---------- */
  function findReport(id) {
    return state.reports.find((r) => r.id === id);
  }

  function actionVerifyReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || (u.role !== "komunitas" && u.role !== "admin")) return;
    openModal(
      `Verifikasi Laporan ${r.id}`,
      "Pastikan lokasi dan foto sesuai kondisi lapangan sebelum meneruskan ke antrean dinas.",
      `
        <form id="verify-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="verify-agency">Tugaskan ke Pihak Berwenang</label>
            <select class="select" id="verify-agency">
              ${DATA.AGENCIES.map((ag) => `<option value="${esc(ag)}" ${r.assignedTo === ag ? "selected" : ""}>${esc(ag)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="verify-note">Catatan Verifikasi Lapangan</label>
            <textarea class="textarea" id="verify-note" required placeholder="Contoh: Titik lokasi terkonfirmasi sesuai foto warga."></textarea>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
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
          if (!note) return;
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
          showToast(`Laporan ${r.id} berhasil diverifikasi.`);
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
      "Laporan akan dikembalikan ke status Diterima untuk ditinjau ulang.",
      `
        <form id="unverify-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="unverify-note">Alasan Pembatalan (Wajib)</label>
            <textarea class="textarea" id="unverify-note" required placeholder="Jelaskan alasan pembatalan verifikasi."></textarea>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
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
    if (!r) return;
    if (u.role !== "petugas" && u.role !== "admin") return;
    r.status = "ditindaklanjuti";
    r.isOverdue = false;
    r.updatedAt = nowLabel();
    r.timeline.push({
      at: r.updatedAt,
      status: "ditindaklanjuti",
      actor: u.name,
      note: `Tugas diterima oleh ${r.assignedTo} dan dijadwalkan untuk penanganan lapangan.`
    });
    addAudit(`Memulai tindak lanjut ${r.id}.`);
    addNotification(`Laporan ${r.id} sedang Ditindaklanjuti oleh ${r.assignedTo}.`, `#laporan/${r.id}`);
    saveState();
    showToast(`Laporan ${r.id} masuk status Ditindaklanjuti.`);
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
      `Alihkan Laporan ${r.id}`,
      willEscalate
        ? "Batas pengalihan (maks. 2 kali) sudah tercapai. Permintaan pengalihan ke-3 akan otomatis dieskalasi ke Admin."
        : `Pengalihan ke-${nextCount} dari batas maksimal 2 kali. Laporan akan kembali ke status Diverifikasi di antrean dinas tujuan.`,
      `
        <form id="transfer-form" class="field" style="gap: 14px;">
          ${willEscalate ? `<div class="banner banner-warning"><span>Laporan ini sudah dialihkan ${r.transferCount} kali. Mengirim formulir ini akan mengeskalasi laporan ke antrean Admin untuk penentuan kewenangan final.</span></div>` : ""}
          <div class="field">
            <label class="field-label" for="tr-agency">Dinas Tujuan yang Diusulkan</label>
            <select class="select" id="tr-agency">
              ${otherAgencies.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="tr-reason">Alasan Pengalihan (Wajib)</label>
            <textarea class="textarea" id="tr-reason" required placeholder="Jelaskan mengapa laporan menjadi kewenangan dinas tujuan."></textarea>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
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
          if (!reason) return;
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
            addNotification(`Laporan ${r.id} dieskalasi ke Admin untuk penentuan dinas berwenang.`, `#laporan/${r.id}`);
            showToast(`Batas 2x pengalihan tercapai. ${r.id} dieskalasi ke Admin.`);
          } else {
            r.transferCount = nextCount;
            r.assignedTo = target;
            r.status = "diverifikasi";
            r.timeline.push({
              at: r.updatedAt,
              status: "dialihkan",
              actor: u.name,
              note: `Dialihkan ke ${target} (pengalihan ke-${nextCount}/2). Status kembali ke Diverifikasi di antrean tujuan. Alasan: ${reason}`
            });
            addAudit(`Mengalihkan ${r.id} ke ${target} (ke-${nextCount}).`);
            addNotification(`Laporan ${r.id} dialihkan ke ${target} dan masuk antrean Diverifikasi.`, `#laporan/${r.id}`);
            showToast(`${r.id} dialihkan ke ${target} (kembali ke Diverifikasi).`);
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
        return { ok: false, reason: "Komunitas hanya boleh menutup Tuntas laporan yang ditugaskan ke Komunitas Lapangan." };
      }
      if (r.verifierId === u.id) {
        return { ok: false, reason: "Aturan Pemisahan Peran: Anda memverifikasi laporan ini sehingga tidak diperbolehkan menutupnya sendiri." };
      }
      return { ok: true };
    }
    return { ok: false, reason: "Hanya petugas berwenang yang dapat menutup Tuntas." };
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
        <form id="close-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="close-photo">Foto Bukti Penanganan (EXIF dibersihkan otomatis)</label>
            <input class="input" id="close-photo" type="file" accept="image/*" />
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="use-sample-after">Gunakan Foto Bukti Contoh</button>
              <span class="field-hint" id="close-photo-status">Belum ada foto dipilih.</span>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="close-note">Catatan Penyelesaian (Wajib)</label>
            <textarea class="textarea" id="close-note" required placeholder="Jelaskan tindakan yang telah dilakukan di lokasi."></textarea>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-teal">Tandai Tuntas</button>
          </div>
        </form>
      `,
      (root) => {
        const statusEl = root.querySelector("#close-photo-status");
        root.querySelector("#m-cancel").addEventListener("click", closeModal);
        root.querySelector("#use-sample-after").addEventListener("click", () => {
          uploadedDataUrl = "assets/img/impact-after.jpg";
          statusEl.textContent = "Foto bukti contoh siap digunakan.";
        });
        root.querySelector("#close-photo").addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            uploadedDataUrl = await stripExifAndCompress(file);
            statusEl.textContent = "Foto terkompresi dan metadata EXIF dibersihkan.";
          } catch (err) {
            statusEl.textContent = err.message;
          }
        });
        root.querySelector("#close-form").addEventListener("submit", (e) => {
          e.preventDefault();
          const note = root.querySelector("#close-note").value.trim();
          if (!uploadedDataUrl) {
            showToast("Wajib melampirkan minimal 1 foto bukti tuntas.");
            return;
          }
          if (!note) return;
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
            note: `${note} (Bukti foto diunggah dan terbuka untuk publik.)`
          });
          addAudit(`Menutup ${r.id} sebagai Tuntas disertai bukti foto.`);
          addNotification(`Laporan ${r.id} dinyatakan Tuntas. Lihat foto bukti di detail laporan.`, `#laporan/${r.id}`);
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
        "Jika kondisi di lapangan belum selesai, unggah foto terbaru dan alasan. Laporan akan Dibuka Kembali lalu masuk antrean Diverifikasi tanpa menghapus jejak lama.",
        `
          <form id="dispute-form" class="field" style="gap: 14px;">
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
              <textarea class="textarea" id="disp-reason" required placeholder="Contoh: Saluran sisi utara masih tersumbat saat hujan tadi pagi."></textarea>
            </div>
            <div style="display:flex; gap:10px; justify-content:flex-end;">
              <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
              <button type="submit" class="btn btn-action">Kirim Sanggahan</button>
            </div>
          </form>
        `,
        (root) => {
          const statusEl = root.querySelector("#disp-photo-status");
          root.querySelector("#m-cancel").addEventListener("click", closeModal);
          root.querySelector("#use-sample-disp").addEventListener("click", () => {
            disputePhoto = "assets/img/impact-before.jpg";
            statusEl.textContent = "Foto kondisi terbaru contoh siap dikirim.";
          });
          root.querySelector("#disp-photo").addEventListener("change", async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            try {
              disputePhoto = await stripExifAndCompress(file);
              statusEl.textContent = "Foto terkompresi dan EXIF dibersihkan.";
            } catch (err) {
              statusEl.textContent = err.message;
            }
          });
          root.querySelector("#dispute-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const reason = root.querySelector("#disp-reason").value.trim();
            if (!disputePhoto) {
              showToast("Unggah foto kondisi terbaru untuk menyanggah.");
              return;
            }
            const t = nowLabel();
            r.updatedAt = t;
            r.timeline.push({
              at: t,
              status: "dibuka_kembali",
              actor: "Pelapor Terverifikasi",
              note: `Sanggahan warga diterima (${r.disputeWindowLabel || "[BATAS SANGGAH]"}): ${reason}`
            });
            r.timeline.push({
              at: t,
              status: "diverifikasi",
              actor: "Sistem CIVORA",
              note: `Otomatis kembali ke antrean Diverifikasi (${r.assignedTo}) agar petugas memberi catatan baru tanpa menimpa jejak lama.`
            });
            r.status = "diverifikasi";
            addAudit(`Sanggahan warga membuka kembali ${r.id} ke antrean Diverifikasi.`);
            addNotification(`Sanggahan ${r.id} diterima. Laporan kembali ke antrean Diverifikasi.`, `#laporan/${r.id}`);
            saveState();
            closeModal();
            showToast(`${r.id} Dibuka Kembali dan masuk antrean Diverifikasi.`);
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
      "Wajib menuliskan alasan penolakan yang jelas. Pelapor berhak mengajukan peninjauan ulang 1 kali.",
      `
        <form id="reject-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="rej-reason">Alasan Penolakan (Wajib)</label>
            <textarea class="textarea" id="rej-reason" required placeholder="Contoh: Lokasi berada di luar kewenangan layanan publik Kota Semarang."></textarea>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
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
          if (!reason) return;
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
            note: `Ditolak: ${reason} Pelapor dapat mengajukan banding 1x.`
          });
          addAudit(`Menolak ${r.id} dengan alasan tertulis.`);
          addNotification(`Laporan ${r.id} Ditolak. Lihat alasan dan opsi banding 1x.`, `#laporan/${r.id}`);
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
        "Banding dikirim ke Admin / Moderator untuk peninjauan ulang satu kali.",
        `
          <form id="appeal-form" class="field" style="gap: 14px;">
            <div class="field">
              <label class="field-label" for="app-reason">Alasan Banding (Wajib)</label>
              <textarea class="textarea" id="app-reason" required placeholder="Jelaskan mengapa laporan ini seharusnya tetap diproses."></textarea>
            </div>
            <div style="display:flex; gap:10px; justify-content:flex-end;">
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
            if (!reason) return;
            r.appealStatus = "pending";
            r.appealReason = reason;
            r.updatedAt = nowLabel();
            r.timeline.push({
              at: r.updatedAt,
              status: "ditolak",
              actor: "Pelapor Terverifikasi",
              note: `Mengajukan banding (1x) ke Admin: ${reason}`
            });
            addAudit(`Pelapor mengajukan banding 1x untuk ${r.id}.`);
            saveState();
            closeModal();
            showToast(`Banding untuk ${r.id} dikirim ke antrean Admin.`);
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
        note: "Banding diterima Admin. Laporan dikembalikan ke status Diterima untuk diproses."
      });
      addAudit(`Menerima banding ${r.id}; status kembali ke Diterima.`);
      addNotification(`Banding ${r.id} diterima Admin. Laporan kembali diproses.`, `#laporan/${r.id}`);
      showToast(`Banding ${r.id} diterima.`);
    } else {
      r.appealStatus = "rejected";
      r.timeline.push({
        at: r.updatedAt,
        status: "ditolak",
        actor: u.name,
        note: "Banding ditolak Admin. Keputusan penolakan bersifat final."
      });
      addAudit(`Menolak banding ${r.id} (final).`);
      addNotification(`Banding ${r.id} tidak dapat dikabulkan (final).`, `#laporan/${r.id}`);
      showToast(`Banding ${r.id} ditolak.`);
    }
    saveState();
    renderRoute();
  }

  function actionMergeReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || (u.role !== "komunitas" && u.role !== "admin")) return;
    const candidates = state.reports.filter(
      (x) => x.id !== r.id && x.status !== "digabung" && x.status !== "ditolak"
    );
    openModal(
      `Gabungkan Duplikat (${r.id})`,
      "Pilih laporan induk pada titik lokasi yang sama. Admin dapat memisahkan kembali jika keliru.",
      `
        <form id="merge-form" class="field" style="gap: 14px;">
          <div class="field">
            <label class="field-label" for="merge-parent">Laporan Induk</label>
            <select class="select" id="merge-parent">
              ${candidates.map((c) => `<option value="${esc(c.id)}">${esc(c.id)} - ${esc(c.title.slice(0, 62))}</option>`).join("")}
            </select>
          </div>
          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button type="button" class="btn btn-outline" id="m-cancel">Batal</button>
            <button type="submit" class="btn btn-primary">Gabungkan Laporan</button>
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
            note: `Digabung ke laporan induk ${parentId} karena merujuk isu dan lokasi yang sama.`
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
      note: `Dipisahkan dari laporan induk ${oldParent || "-"} oleh Admin. Status dikembalikan ke ${DATA.STATUS_META[restored].label}.`
    });
    addAudit(`Memisahkan ${r.id} dari ${oldParent} (kembali ke ${restored}).`);
    addNotification(`Laporan ${r.id} dipisahkan Admin dan kembali diproses mandiri.`, `#laporan/${r.id}`);
    saveState();
    showToast(`${r.id} berhasil dipisahkan dan kembali ke ${DATA.STATUS_META[restored].label}.`);
    renderRoute();
  }

  /* ---------- Map Cleanup & Helpers ---------- */
  function destroyMaps() {
    activeMaps.forEach((m) => {
      try {
        m.remove();
      } catch (_) {}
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
    const tileAttr = layerMode === "satellite" ? "&copy; Esri World Imagery" : "&copy; OpenStreetMap";
    window.L.tileLayer(tileUrl, { attribution: tileAttr, maxZoom: 19 }).addTo(map);
    activeMaps.push(map);
    setTimeout(() => {
      try {
        map.invalidateSize();
      } catch (_) {}
    }, 120);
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
      case "fasilitas":
      default:
        return `<svg ${c}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 21v-5h6v5"/></svg>`;
    }
  }

  function createPinIcon(reportOrOpts) {
    const opts = typeof reportOrOpts === "string"
      ? { category: "fasilitas", status: reportOrOpts, urgency: "normal" }
      : (reportOrOpts || { category: "fasilitas", status: "diterima", urgency: "normal" });

    const catObj = DATA.CATEGORIES.find((c) => c.id === opts.category);
    const isInactive = opts.status === "ditolak" || opts.status === "digabung";
    const isTuntas = opts.status === "tuntas";
    const isCriticalActive = opts.urgency === "kritis" && !isTuntas && !isInactive;
    const pinClass = isInactive ? "civ-pin-muted" : (catObj ? catObj.pinClass : "civ-pin-fasilitas");

    const doneHtml = isTuntas
      ? `<span class="civ-pin-done-mark" aria-hidden="true"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>`
      : "";

    const pulseHtml = isCriticalActive ? `<span class="civ-pin-pulse" aria-hidden="true"></span>` : "";

    return window.L.divIcon({
      className: "",
      html: `<div class="civ-pin-wrap">${pulseHtml}<div class="civ-pin ${pinClass}"><span class="civ-pin-inner">${categoryPinIconSvg(opts.category)}</span></div>${doneHtml}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  }

  /* ---------- Chrome Sync ---------- */
  function closeMobileSidebar() {
    const sb = document.getElementById("portal-sidebar");
    const bd = document.getElementById("sidebar-backdrop");
    if (sb) sb.classList.remove("is-open");
    if (bd) bd.hidden = true;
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
    if (sideAkunLabel) sideAkunLabel.textContent = isStaff ? `Ruang Tugas (${u.shortRole})` : "Akun & RBAC";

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
      el.classList.toggle("is-active", el.getAttribute("data-nav") === activeNav);
    });
  }

  /* ---------- Router ---------- */
  function parseHash() {
    const raw = (window.location.hash || "#dashboard").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    const head = parts[0] || "dashboard";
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
    if (head === "akun") return { name: "akun" };
    return { name: "dashboard" };
  }

  function renderRoute() {
    closeMobileSidebar();
    destroyMaps();
    updateChrome();
    const main = document.getElementById("main-content");
    const route = parseHash();

    switch (route.name) {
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
      "Cari kode laporan (CVR), layanan harian, topik musyawarah, atau proyek transparansi.",
      `
        <div class="field" style="gap:12px;">
          <input type="search" class="input" id="gs-input" placeholder="Ketik kata kunci: Pandanaran, CVR-003, sampah, loket..." autofocus />
          <div id="gs-results" class="search-result-list"></div>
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
              items.push({ kind: "Laporan", title: `${r.id} - ${r.title}`, sub: `${r.district} · ${DATA.STATUS_META[r.status].label}`, hash: `#laporan/${r.id}` });
            }
          });
          DATA.SERVICES.forEach((s) => {
            if (!q || `${s.title} ${s.summary} ${s.agency}`.toLowerCase().includes(q)) {
              items.push({ kind: "Layanan", title: s.title, sub: `${s.typeLabel} · ${s.agency}`, hash: `#layanan/${s.slug}` });
            }
          });
          state.discussions.filter((d) => !d.hiddenByModerator).forEach((d) => {
            if (!q || `${d.title} ${d.district} ${d.body}`.toLowerCase().includes(q)) {
              items.push({ kind: "Musyawarah", title: d.title, sub: `${d.district} · ${d.comments.length} tanggapan`, hash: `#musyawarah/${d.id}` });
            }
          });
          DATA.PUBLIC_PROJECTS.forEach((p) => {
            if (!q || `${p.title} ${p.district} ${p.agency}`.toLowerCase().includes(q)) {
              items.push({ kind: "Transparansi", title: p.title, sub: `${p.district} · Progres ${p.progress}%`, hash: "#transparansi" });
            }
          });
          const top = items.slice(0, 8);
          box.innerHTML =
            top.length === 0
              ? `<p class="field-hint">Tidak ada hasil yang cocok dengan "${esc(q)}".</p>`
              : top
                  .map(
                    (it) => `
                    <a href="${esc(it.hash)}" class="search-result-item" data-gs-link>
                      <div>
                        <div style="font-size:0.86rem; font-weight:700; color:var(--ink-900);">${esc(it.title)}</div>
                        <div style="font-size:0.75rem; color:var(--ink-500);">${esc(it.sub)}</div>
                      </div>
                      <span class="badge badge-diterima">${esc(it.kind)}</span>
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
     VIEW 0: DASHBOARD OVERVIEW (#dashboard)
     ======================================================================== */
  function renderDashboardView(main) {
    const u = getUser();
    const total = state.reports.length;
    const tuntas = state.reports.filter((r) => r.status === "tuntas");
    const active = state.reports.filter((r) => ["diterima", "diverifikasi", "ditindaklanjuti", "dialihkan", "dibuka_kembali"].includes(r.status));
    const critical = active.filter((r) => r.urgency === "kritis");
    const escalated = state.reports.filter((r) => r.isOverdue || r.escalatedToAdmin);

    main.innerHTML = `
      <div class="container">
        <section class="editorial-banner" aria-label="Ringkasan Portal CIVORA">
          <div>
            <span class="section-kicker">Portal Terpadu Kota Semarang &middot; ${esc(u.shortRole)}</span>
            <h1 style="margin-bottom:8px;">Layanan Publik, Peta Laporan &amp; Musyawarah dalam Satu Pintu</h1>
            <p style="margin-bottom:16px;">Pantau kondisi wilayah Semarang secara terbuka, ajukan layanan harian tanpa pindah situs, dan ikut awasi bukti tuntas penanganan lapangan.</p>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <a href="#lapor" class="btn btn-action">+ Buat Laporan (&lt; 60 dtk)</a>
              <a href="#peta" class="btn btn-primary">Buka Peta Penuh</a>
              <a href="#layanan" class="btn btn-outline">Layanan Harian</a>
            </div>
          </div>
          <div class="editorial-banner-art">
            <img src="assets/img/svc-hero.jpg" alt="Ilustrasi portal layanan publik Kota Semarang" />
          </div>
        </section>

        <section class="stat-grid" aria-label="Statistik langsung dari data aktif">
          <a href="#laporan" class="stat-tile">
            <span class="stat-label">Total Laporan (8 Status)</span>
            <span class="stat-num tabular">${total}</span>
            <span class="stat-sub">Klik untuk daftar lengkap</span>
          </a>
          <a href="#peta" class="stat-tile stat-tile-danger">
            <span class="stat-label">Urgensi Kritis Aktif</span>
            <span class="stat-num tabular">${critical.length}</span>
            <span class="stat-sub">Pin berkedip di peta</span>
          </a>
          <a href="#transparansi" class="stat-tile stat-tile-teal">
            <span class="stat-label">Tuntas dengan Bukti</span>
            <span class="stat-num tabular">${tuntas.length}</span>
            <span class="stat-sub">Foto Sebelum &amp; Sesudah</span>
          </a>
          <a href="#akun" class="stat-tile stat-tile-orange">
            <span class="stat-label">Eskalasi [BATAS WAKTU]</span>
            <span class="stat-num tabular">${escalated.length}</span>
            <span class="stat-sub">Dipantau Admin / Moderator</span>
          </a>
        </section>

        <div class="grid-12" style="margin-bottom:24px;">
          <section class="card col-7" style="padding:0; overflow:hidden;">
            <div style="padding:14px 18px; border-bottom:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <div>
                <h2 style="font-size:1.05rem;">Peta Langsung Kota Semarang</h2>
                <span class="tag-subtle">Warna pin sesuai kategori kasus &middot; Pin kritis berkedip</span>
              </div>
              <a href="#peta" class="btn btn-outline btn-sm">Perbesar Peta &rarr;</a>
            </div>
            <div style="height:310px; position:relative; z-index:1; isolation:isolate;">
              <div id="dash-map" style="width:100%; height:100%;"></div>
            </div>
          </section>

          <section class="card col-5" style="display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <h2 style="font-size:1.05rem;">Prioritas &amp; Laporan Terbaru</h2>
              <a href="#laporan" class="btn btn-ghost btn-sm">Semua &rarr;</a>
            </div>
            ${state.reports
              .slice(0, 4)
              .map(
                (r) => `
                <a href="#laporan/${esc(r.id)}" class="report-card report-card-accent" style="border-left-color:${getCategoryColor(r.category)};">
                  <div class="report-card-top">
                    <div style="display:flex; gap:6px; align-items:center;">
                      ${renderStatusBadge(r.status)}
                      ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                    </div>
                    <span class="tag-subtle tabular">${esc(r.id)}</span>
                  </div>
                  <div class="report-card-title">${esc(r.title)}</div>
                  <div class="report-card-meta">
                    <span>${esc(r.district)} &middot; ${esc(getCategoryLabel(r.category))}</span>
                  </div>
                </a>
              `
              )
              .join("")}
          </section>
        </div>

        <div class="grid-12">
          <section class="col-6 card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <h2 style="font-size:1.05rem;">Aksi &amp; Kerja Bakti Terdekat</h2>
              <a href="#komunitas" class="btn btn-ghost btn-sm">Komunitas &rarr;</a>
            </div>
            <div style="display:flex; flex-direction:column; gap:12px;">
              ${(state.events || [])
                .slice(0, 2)
                .map(
                  (ev) => `
                  <article class="event-card">
                    <div class="event-date-box">
                      <span class="event-month">${esc(ev.month)}</span>
                      <span class="event-day tabular">${esc(ev.day)}</span>
                      <span class="event-time tabular">${esc(ev.time)}</span>
                    </div>
                    <div>
                      <span class="badge badge-tuntas" style="margin-bottom:6px;">${esc(ev.district)}</span>
                      <h3 style="font-size:0.98rem; margin-bottom:4px;">${esc(ev.title)}</h3>
                      <p style="font-size:0.82rem;">${esc(ev.location)} &middot; <strong class="tabular">${ev.participants}/${ev.quota}</strong> warga</p>
                    </div>
                  </article>
                `
                )
                .join("")}
            </div>
          </section>

          <section class="col-6 card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <h2 style="font-size:1.05rem;">Layanan Harian Populer</h2>
              <a href="#layanan" class="btn btn-ghost btn-sm">Semua Layanan &rarr;</a>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${DATA.SERVICES.slice(0, 3)
                .map(
                  (s) => `
                  <a href="#layanan/${esc(s.slug)}" class="card-flat" style="display:flex; align-items:center; gap:12px;">
                    <div class="report-thumb"><img src="${esc(s.illustration || "assets/img/svc-admin.jpg")}" alt="" loading="lazy" /></div>
                    <div style="flex:1; min-width:0;">
                      <div style="display:flex; gap:6px; align-items:center; margin-bottom:3px;">
                        <span class="badge ${s.type === "formulir_digital" ? "badge-tuntas" : "badge-diverifikasi"}" style="font-size:0.68rem;">${esc(s.typeLabel)}</span>
                        <span class="tag-subtle">${esc(s.agency)}</span>
                      </div>
                      <div style="font-size:0.88rem; font-weight:700; color:var(--ink-900); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(s.title)}</div>
                    </div>
                  </a>
                `
                )
                .join("")}
            </div>
          </section>
        </div>
      </div>
    `;

    const dMap = createLeafletMap("dash-map", SEMARANG_CENTER, 12, "standard");
    if (dMap) {
      state.reports.forEach((r) => {
        window.L.marker([r.lat, r.lng], { icon: createPinIcon(r) })
          .addTo(dMap)
          .bindPopup(
            `<div style="max-width:210px; font-family:var(--font-sans);">
              <div style="font-size:11px; font-weight:700; color:#5B6E80;">${esc(r.id)} &middot; ${esc(getCategoryLabel(r.category))}</div>
              <div style="font-size:12.5px; font-weight:700; margin:4px 0 8px;">${esc(r.title)}</div>
              <a href="#laporan/${esc(r.id)}" style="display:inline-block; padding:5px 10px; border-radius:6px; background:#12355B; color:#fff; font-size:11.5px; font-weight:600;">Buka Detail</a>
            </div>`,
            { maxWidth: 225 }
          );
      });
    }
  }

  /* ========================================================================
     VIEW 1B: DAFTAR LAPORAN LENGKAP (#laporan)
     ======================================================================== */
  function renderReportsDirectoryView(main) {
    const filtered = getFilteredReports();

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Daftar Laporan Warga (8 Status)</h1>
            <p>Telusuri seluruh laporan geospasial Kota Semarang berdasarkan kategori, urgensi, dan 8 status penanganan terbuka.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <a href="#peta" class="btn btn-outline btn-sm">Lihat di Peta</a>
            <a href="#lapor" class="btn btn-action btn-sm">+ Buat Laporan</a>
          </div>
        </div>

        <div class="card" style="padding:14px; margin-bottom:20px; display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
          <input type="search" class="input" id="dir-search" style="max-width:260px;" placeholder="Cari jalan, kecamatan, kode CVR..." value="${esc(ui.mapFilters.q)}" />
          <select class="select" id="dir-cat" style="width:auto;">
            <option value="all">Semua Kategori</option>
            ${DATA.CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${ui.mapFilters.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
          <select class="select" id="dir-status" style="width:auto;">
            <option value="all">Semua Status (8)</option>
            ${Object.keys(DATA.STATUS_META).map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`).join("")}
          </select>
          <select class="select" id="dir-urg" style="width:auto;">
            <option value="all">Semua Urgensi</option>
            <option value="kritis" ${ui.mapFilters.urgency === "kritis" ? "selected" : ""}>Kritis</option>
            <option value="tinggi" ${ui.mapFilters.urgency === "tinggi" ? "selected" : ""}>Tinggi</option>
            <option value="normal" ${ui.mapFilters.urgency === "normal" ? "selected" : ""}>Normal</option>
          </select>
        </div>

        <div class="grid-cards">
          ${
            filtered.length === 0
              ? `<div class="empty-state"><h3>Tidak ada laporan yang cocok</h3><button type="button" class="btn btn-outline btn-sm" id="dir-reset">Reset Filter</button></div>`
              : filtered
                  .map(
                    (r) => `
                    <article class="card report-card-accent" style="border-left-color:${getCategoryColor(r.category)}; display:flex; flex-direction:column; gap:10px;">
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                          ${renderStatusBadge(r.status)}
                          ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                        </div>
                        <span class="tag-subtle tabular">${esc(r.id)} &middot; ${esc(r.updatedAt)}</span>
                      </div>
                      <div class="report-card-body">
                        <div>
                          <h2 style="font-size:1.02rem; margin-bottom:4px; line-height:1.35;">${esc(r.title)}</h2>
                          <p style="font-size:0.84rem;">${esc(r.address)}</p>
                        </div>
                        ${r.beforePhoto ? `<div class="report-thumb" style="width:68px; height:68px;"><img src="${esc(r.afterPhoto || r.beforePhoto)}" alt="" loading="lazy" /></div>` : ""}
                      </div>
                      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px; margin-top:auto;">
                        <span class="tag-subtle">${esc(getCategoryLabel(r.category))} &middot; ${esc(r.assignedTo)}</span>
                        <a href="#laporan/${esc(r.id)}" class="btn btn-primary btn-sm">Buka Detail &rarr;</a>
                      </div>
                    </article>
                  `
                  )
                  .join("")
          }
        </div>
      </div>
    `;

    document.getElementById("dir-search").addEventListener("input", (e) => { ui.mapFilters.q = e.target.value; renderRoute(); });
    document.getElementById("dir-cat").addEventListener("change", (e) => { ui.mapFilters.category = e.target.value; renderRoute(); });
    document.getElementById("dir-status").addEventListener("change", (e) => { ui.mapFilters.status = e.target.value; renderRoute(); });
    document.getElementById("dir-urg").addEventListener("change", (e) => { ui.mapFilters.urgency = e.target.value; renderRoute(); });
    const rst = document.getElementById("dir-reset");
    if (rst) rst.addEventListener("click", () => { ui.mapFilters = { q: "", category: "all", status: "all", urgency: "all" }; renderRoute(); });
  }

  /* ========================================================================
     VIEW 1: PETA LAPORAN (#peta)
     ======================================================================== */
  function getFilteredReports() {
    const { q, category, status, urgency } = ui.mapFilters;
    const query = q.trim().toLowerCase();
    return state.reports.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (status !== "all" && r.status !== status) return false;
      if (urgency !== "all" && (r.urgency || "normal") !== urgency) return false;
      if (query) {
        const hay = `${r.id} ${r.title} ${r.address} ${r.district}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function renderMapView(main) {
    const filtered = getFilteredReports();

    main.innerHTML = `
      <section class="map-workspace" aria-label="Peta Laporan Kota Semarang">
        ${
          ui.orientDismissed
            ? ""
            : `<div class="orient-bar" role="region" aria-label="Ringkasan platform">
                 <span><strong>CIVORA Semarang</strong>: Peta laporan geospasial, layanan harian, bukti tuntas terbuka, dan musyawarah warga dalam satu pintu.</span>
                 <button type="button" class="btn btn-ghost btn-sm" id="dismiss-orient" style="min-height:30px;">Tutup</button>
               </div>`
        }
        <div class="filter-strip" role="search">
          <input type="search" class="input" id="map-search" placeholder="Cari jalan, kelurahan, atau kode CVR..." value="${esc(ui.mapFilters.q)}" aria-label="Cari laporan di peta" />
          <select class="select" id="map-cat" aria-label="Filter kategori">
            <option value="all">Semua Kategori</option>
            ${DATA.CATEGORIES.map((c) => `<option value="${esc(c.id)}" ${ui.mapFilters.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
          </select>
          <select class="select" id="map-status" aria-label="Filter status">
            <option value="all">Semua Status (8)</option>
            <optgroup label="4 Status Utama">
              ${["diterima", "diverifikasi", "ditindaklanjuti", "tuntas"]
                .map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`)
                .join("")}
            </optgroup>
            <optgroup label="4 Status Pengecualian">
              ${["digabung", "dialihkan", "ditolak", "dibuka_kembali"]
                .map((k) => `<option value="${k}" ${ui.mapFilters.status === k ? "selected" : ""}>${esc(DATA.STATUS_META[k].label)}</option>`)
                .join("")}
            </optgroup>
          </select>
          <select class="select" id="map-urgency" aria-label="Filter urgensi">
            <option value="all">Semua Urgensi</option>
            <option value="kritis" ${ui.mapFilters.urgency === "kritis" ? "selected" : ""}>Urgensi Kritis</option>
            <option value="tinggi" ${ui.mapFilters.urgency === "tinggi" ? "selected" : ""}>Urgensi Tinggi</option>
            <option value="normal" ${ui.mapFilters.urgency === "normal" ? "selected" : ""}>Urgensi Normal</option>
          </select>
          ${
            ui.mapFilters.q || ui.mapFilters.category !== "all" || ui.mapFilters.status !== "all" || ui.mapFilters.urgency !== "all"
              ? `<button type="button" class="btn btn-outline btn-sm" id="map-reset-filter">Reset Filter</button>`
              : ""
          }
        </div>

        <div class="map-legend" aria-label="Legenda warna kategori peta">
          ${DATA.CATEGORIES.map(
            (c) => `<span class="legend-item"><span class="legend-swatch" style="background:${c.color};"></span>${esc(c.label)}</span>`
          ).join("")}
          <span class="legend-item"><span class="legend-swatch-critical"></span>Urgensi Kritis (berkedip)</span>
        </div>

        <div class="map-body">
          <div class="map-stage">
            <div class="map-layer-toggle" role="group" aria-label="Mode tampilan peta">
              <button type="button" class="map-layer-btn ${ui.mapLayer === "standard" ? "is-active" : ""}" data-map-layer="standard">Peta</button>
              <button type="button" class="map-layer-btn ${ui.mapLayer === "satellite" ? "is-active" : ""}" data-map-layer="satellite">Satelit</button>
            </div>
            <div id="main-map" aria-label="Peta interaktif OpenStreetMap Semarang"></div>
          </div>

          <aside class="map-sheet ${ui.sheetExpanded ? "is-expanded" : ""}" id="map-sheet" aria-label="Daftar laporan pada peta">
            <button type="button" class="sheet-handle-btn" id="sheet-toggle" aria-expanded="${ui.sheetExpanded}">
              <span class="sheet-pill" aria-hidden="true"></span>
              <span class="sheet-summary">
                <span class="tabular">${filtered.length} laporan ditampilkan</span>
                <span style="color:var(--navy-700); font-weight:600;">${ui.sheetExpanded ? "Perkecil" : "Lihat Daftar"}</span>
              </span>
            </button>
            <div class="sheet-list" id="map-report-list">
              ${
                filtered.length === 0
                  ? `<div class="empty-state">
                       <h3>Tidak ada laporan yang cocok</h3>
                       <p>Ubah kata kunci pencarian atau reset filter untuk melihat semua titik laporan.</p>
                       <button type="button" class="btn btn-outline btn-sm" id="empty-reset-btn">Tampilkan Semua</button>
                     </div>`
                  : filtered
                      .map(
                        (r) => `
                        <article class="report-card report-card-accent ${ui.selectedReportId === r.id ? "is-selected" : ""}" style="border-left-color:${getCategoryColor(r.category)};" data-report-id="${esc(r.id)}">
                          <div class="report-card-top">
                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                              ${renderStatusBadge(r.status)}
                              ${r.urgency === "kritis" && r.status !== "tuntas" ? `<span class="escalate-flag">Kritis</span>` : ""}
                            </div>
                            <span class="tag-subtle tabular">${esc(r.id)}</span>
                          </div>
                          <div class="report-card-body">
                            <h3 class="report-card-title">${esc(r.title)}</h3>
                            ${r.beforePhoto ? `<div class="report-thumb"><img src="${esc(r.afterPhoto || r.beforePhoto)}" alt="" loading="lazy" /></div>` : ""}
                          </div>
                          <div class="report-card-meta">
                            <span>${esc(r.district)} &middot; ${esc(getCategoryLabel(r.category))}</span>
                            <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm" style="min-height:30px; padding:0 6px; color:var(--navy-700); font-weight:700;">Detail &rarr;</a>
                          </div>
                        </article>`
                      )
                      .join("")
              }
            </div>
          </aside>
        </div>
      </section>
    `;

    const dismissBtn = document.getElementById("dismiss-orient");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        ui.orientDismissed = true;
        renderRoute();
      });
    }

    document.getElementById("map-search").addEventListener("input", (e) => {
      ui.mapFilters.q = e.target.value;
      renderRoute();
    });
    document.getElementById("map-cat").addEventListener("change", (e) => {
      ui.mapFilters.category = e.target.value;
      renderRoute();
    });
    document.getElementById("map-status").addEventListener("change", (e) => {
      ui.mapFilters.status = e.target.value;
      renderRoute();
    });
    document.getElementById("map-urgency").addEventListener("change", (e) => {
      ui.mapFilters.urgency = e.target.value;
      renderRoute();
    });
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
            <div style="font-size:11px; font-weight:700; color:#5B6E80; margin-bottom:4px;">${esc(r.id)} &middot; ${esc(getCategoryLabel(r.category))}${r.urgency === "kritis" && r.status !== "tuntas" ? " &middot; <span style='color:#B42318;'>KRITIS</span>" : ""}</div>
            <div style="font-size:13px; font-weight:700; color:#102030; margin-bottom:6px; line-height:1.35;">${esc(r.title)}</div>
            <div style="font-size:12px; color:#5B6E80; margin-bottom:8px;">${esc(r.address)}</div>
            <a href="#laporan/${esc(r.id)}" style="display:inline-block; padding:6px 10px; border-radius:6px; background:#12355B; color:#fff; font-size:12px; font-weight:600;">Buka Detail &amp; Bukti</a>
          </div>`,
          { maxWidth: 235, autoPanPaddingTopLeft: [16, 52], autoPanPaddingBottomRight: [52, 16] }
        );
        marker.on("click", () => {
          ui.selectedReportId = r.id;
          document.querySelectorAll(".report-card").forEach((card) => {
            card.classList.toggle("is-selected", card.getAttribute("data-report-id") === r.id);
          });
        });
        markers[r.id] = marker;
      });
    }

    document.querySelectorAll(".report-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const id = card.getAttribute("data-report-id");
        const r = findReport(id);
        if (!r) return;
        ui.selectedReportId = id;
        document.querySelectorAll(".report-card").forEach((c) => c.classList.toggle("is-selected", c === card));
        if (map && markers[id]) {
          map.setView([r.lat, r.lng], 15, { animate: true });
          markers[id].openPopup();
        }
      });
    });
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
            <h2>Laporan tidak ditemukan</h2>
            <p>Kode laporan tidak tersedia atau sudah dihapus dari data mockup.</p>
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
        <div style="margin-bottom: 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <a href="#peta" class="btn btn-ghost btn-sm" style="padding-left:0;">&larr; Kembali ke Peta</a>
          <span class="tag-subtle tabular">Kode Laporan: <strong>${esc(r.id)}</strong></span>
        </div>

        ${
          r.escalatedToAdmin
            ? `<div class="banner banner-danger" style="margin-bottom:16px;">
                 <div><strong>Eskalasi Admin Aktif:</strong> Laporan melewati <code>[BATAS WAKTU]</code> atau batas pengalihan 2x, sehingga ditandai pada antrean Admin / Moderator.</div>
               </div>`
            : ""
        }

        ${
          r.status === "digabung" && r.mergedInto
            ? `<div class="banner banner-info" style="margin-bottom:16px;">
                 <div>
                   <strong>Digabung ke Laporan Induk ${esc(r.mergedInto)}</strong><br/>
                   Seluruh tindak lanjut dan bukti tuntas dipusatkan pada laporan induk agar tidak terjadi penanganan ganda.
                 </div>
                 <div style="display:flex; gap:8px; flex-wrap:wrap;">
                   <a href="#laporan/${esc(r.mergedInto)}" class="btn btn-primary btn-sm">Lihat ${esc(r.mergedInto)}</a>
                   ${u.role === "admin" ? `<button type="button" class="btn btn-outline btn-sm" id="btn-unmerge">Pisahkan</button>` : ""}
                 </div>
               </div>`
            : ""
        }

        ${
          r.status === "ditolak"
            ? `<div class="banner banner-danger" style="margin-bottom:16px;">
                 <div>
                   <strong>Laporan Ditolak</strong><br/>
                   Alasan: ${esc(r.rejectReason || "Tidak memenuhi ketentuan layanan.")}
                   ${r.appealStatus === "pending" ? `<div style="margin-top:6px;"><em>Status Banding: Menunggu peninjauan Admin.</em></div>` : ""}
                   ${r.appealStatus === "rejected" ? `<div style="margin-top:6px;"><em>Status Banding: Ditolak (Keputusan Final).</em></div>` : ""}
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
          <div class="col-8" style="display:flex; flex-direction:column; gap:20px;">
            <article class="card">
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:10px;">
                ${renderStatusBadge(r.status)}
                ${r.urgency === "kritis" ? `<span class="escalate-flag">Urgensi: Kritis</span>` : r.urgency === "tinggi" ? `<span class="badge badge-ditindaklanjuti">Urgensi: Tinggi</span>` : ""}
                <span class="tag-subtle">${esc(getCategoryLabel(r.category))}</span>
                <span class="tag-subtle">&middot;</span>
                <span class="tag-subtle">${esc(r.district)}</span>
              </div>
              <h1 style="font-size:1.45rem; margin-bottom:10px;">${esc(r.title)}</h1>
              <p style="margin-bottom:14px;">${esc(r.description)}</p>
              <div style="display:flex; flex-wrap:wrap; gap:14px; font-size:0.8rem; color:var(--ink-500); border-top:1px solid var(--border-subtle); padding-top:12px;">
                <span><strong>Penanggung Jawab:</strong> ${esc(r.assignedTo)}</span>
                <span><strong>Pelapor:</strong> ${esc(r.reporterPublicLabel)}</span>
                <span class="tabular"><strong>Pembaruan:</strong> ${esc(r.updatedAt)}</span>
              </div>
            </article>

            <!-- Photo Evidence / Before-After Slider -->
            <section class="card" aria-label="Dokumentasi foto bukti">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
                <h2 style="font-size:1.05rem;">Dokumentasi &amp; Bukti Terbuka</h2>
                <span class="tag-subtle">Metadata EXIF dibersihkan otomatis</span>
              </div>
              ${
                r.beforePhoto && r.afterPhoto
                  ? `
                    <div class="compare-box" id="compare-box">
                      <img src="${esc(r.afterPhoto)}" alt="Kondisi sesudah penanganan ${esc(r.id)}" />
                      <div class="compare-before" id="compare-before" style="clip-path: inset(0 50% 0 0);">
                        <img src="${esc(r.beforePhoto)}" alt="Kondisi sebelum penanganan ${esc(r.id)}" />
                      </div>
                      <div class="compare-divider" id="compare-divider" style="left:50%;">
                        <div class="compare-knob" aria-hidden="true">&harr;</div>
                      </div>
                      <span class="compare-label compare-label-left">Sebelum</span>
                      <span class="compare-label compare-label-right">Sesudah (Bukti Tuntas)</span>
                      <input type="range" min="5" max="95" value="50" class="compare-range" id="compare-range" aria-label="Geser perbandingan foto sebelum dan sesudah" />
                    </div>
                    <p class="field-hint" style="margin-top:8px;">Geser tuas di tengah gambar untuk membandingkan kondisi awal dan bukti tuntas.</p>
                  `
                  : r.beforePhoto
                  ? `
                    <div style="border-radius:var(--r-md); overflow:hidden; border:1px solid var(--border-subtle); aspect-ratio:16/10; background:var(--surface-subtle);">
                      <img src="${esc(r.beforePhoto)}" alt="Foto kondisi laporan ${esc(r.id)}" style="width:100%; height:100%; object-fit:cover; display:block;" />
                    </div>
                  `
                  : `<p class="field-hint">Tidak ada lampiran foto pada laporan ini.</p>`
              }
            </section>

            <!-- Chronological Timeline -->
            <section class="card" aria-label="Riwayat status laporan">
              <h2 style="font-size:1.05rem; margin-bottom:14px;">Riwayat Status &amp; Penanganan</h2>
              <ol class="timeline">
                ${r.timeline
                  .map((ev) => {
                    const meta = DATA.STATUS_META[ev.status] || DATA.STATUS_META.diterima;
                    return `
                      <li class="timeline-item">
                        <span class="timeline-dot ${meta.dotClass}" aria-hidden="true"></span>
                        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:4px;">
                          <strong style="font-size:0.875rem;">${esc(meta.label)}</strong>
                          <span class="tag-subtle tabular">${esc(ev.at)}</span>
                        </div>
                        <p style="font-size:0.875rem; margin-bottom:2px;">${esc(ev.note)}</p>
                        <span class="tag-subtle">Oleh: ${esc(ev.actor)}</span>
                      </li>
                    `;
                  })
                  .join("")}
              </ol>
            </section>
          </div>

          <aside class="col-4 sticky-col" style="display:flex; flex-direction:column; gap:16px;">
            <div class="card">
              <h2 style="font-size:1rem; margin-bottom:10px;">Titik Lokasi Laporan</h2>
              <div style="height:210px; border-radius:var(--r-md); overflow:hidden; border:1px solid var(--border-subtle); margin-bottom:10px;">
                <div id="detail-map"></div>
              </div>
              <p style="font-size:0.85rem; margin-bottom:12px;">${esc(r.address)}</p>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <button type="button" class="btn ${isFollowed ? "btn-teal" : "btn-outline"} btn-block" id="btn-follow">
                  ${isFollowed ? `Dipantau (${r.followers})` : `Ikut Pantau (${r.followers})`}
                </button>
                ${
                  r.status === "tuntas" && (u.role === "warga" || u.role === "guest")
                    ? `<button type="button" class="btn btn-danger-outline btn-block" id="btn-dispute">Belum Selesai? Sanggah</button>
                       <span class="field-hint" style="text-align:center;">Jendela sanggah: ${esc(r.disputeWindowLabel || "[BATAS SANGGAH]")}</span>`
                    : ""
                }
                ${
                  relatedTopic
                    ? `<a href="#musyawarah/${esc(relatedTopic.id)}" class="btn btn-outline btn-block">Buka Musyawarah Terkait</a>`
                    : `<a href="#musyawarah" class="btn btn-ghost btn-block">Bahas di Musyawarah</a>`
                }
              </div>
            </div>

            ${renderContextualRoleActions(r, u, closeCheck)}
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("detail-map", [r.lat, r.lng], 15);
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
        showToast(`Anda kini memantau perkembangan ${r.id}.`);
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
      btns.push(`<button type="button" class="btn btn-primary btn-block" data-act="verify">Verifikasi Laporan</button>`);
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
          btns.push(`<button type="button" class="btn btn-outline btn-block" disabled title="${esc(closeCheck.reason)}">Tutup Tuntas (Terkunci)</button>`);
          btns.push(`<p class="field-hint">${esc(closeCheck.reason)}</p>`);
        }
      }
    }
    if (u.role === "admin" && (r.status === "diterima" || r.status === "diverifikasi")) {
      btns.push(`<button type="button" class="btn btn-danger-outline btn-block" data-act="reject">Tolak Laporan</button>`);
    }
    if (btns.length === 0) return "";
    return `
      <div class="card">
        <h2 style="font-size:0.95rem; margin-bottom:10px;">Aksi ${esc(u.shortRole)}</h2>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${btns.join("")}
        </div>
      </div>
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
     VIEW 3: BUAT LAPORAN < 60 DETIK (#lapor)
     ======================================================================== */
  function renderCreateReportView(main) {
    const saved = loadDraft() || {
      lat: -6.9906,
      lng: 110.4231,
      district: "Kec. Semarang Tengah",
      address: "Sekitar Kawasan Simpang Lima, Kota Semarang",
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
            <p>Tentukan titik lokasi, pilih kategori, unggah foto, dan tulis deskripsi singkat. Sistem otomatis mengarahkan ke pihak berwenang.</p>
          </div>
          <span class="tag-subtle" id="draft-indicator">Draf tersimpan otomatis di perangkat</span>
        </div>

        <div class="banner banner-danger" style="margin-bottom:20px;" role="alert">
          <div>
            <strong>Keadaan darurat (kebakaran, kecelakaan, darurat medis)?</strong><br/>
            Jangan menunggu antrean laporan peta. Hubungi langsung <strong>${esc(DATA.EMERGENCY_NUMBER)}</strong>.
          </div>
        </div>

        <form id="create-report-form" class="grid-12" novalidate>
          <div class="col-7" style="display:flex; flex-direction:column; gap:18px;">
            <section class="card">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                <h2 style="font-size:1.05rem;">1. Titik Lokasi Isu</h2>
                <button type="button" class="btn btn-outline btn-sm" id="btn-demo-gps">Pusatkan ke Simpang Lima</button>
              </div>
              <div style="height:260px; border-radius:var(--r-md); overflow:hidden; border:1px solid var(--border-subtle); margin-bottom:12px;">
                <div id="picker-map"></div>
              </div>
              <div id="dup-warning-box" style="margin-bottom:12px;"></div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="field">
                  <label class="field-label" for="rep-district">Kecamatan</label>
                  <select class="select" id="rep-district">
                    ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${saved.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label class="field-label" for="rep-coords">Koordinat Terpilih</label>
                  <input class="input tabular" id="rep-coords" readonly value="${saved.lat.toFixed(5)}, ${saved.lng.toFixed(5)}" />
                </div>
              </div>
              <div class="field" style="margin-top:12px;">
                <label class="field-label" for="rep-address">Patokan Alamat Singkat</label>
                <input class="input" id="rep-address" required value="${esc(saved.address)}" placeholder="Contoh: Depan Halte Jl. Pandanaran KM 2" />
              </div>
            </section>

            <section class="card">
              <h2 style="font-size:1.05rem; margin-bottom:10px;">2. Kategori Isu</h2>
              <div class="chip-group" role="radiogroup" aria-label="Kategori laporan" id="cat-chips">
                ${DATA.CATEGORIES.map(
                  (c) =>
                    `<button type="button" class="chip-btn ${saved.category === c.id ? "is-active" : ""}" data-cat="${esc(c.id)}" aria-pressed="${saved.category === c.id}">${esc(c.label)}</button>`
                ).join("")}
              </div>
              <p class="field-hint" style="margin-top:8px;">Anda tidak perlu mengetahui nama dinas. CIVORA akan mengarahkan laporan sesuai kategori dan verifikasi lapangan.</p>
              <div class="field" style="margin-top:14px;">
                <label class="field-label" for="rep-urgency">Tingkat Urgensi Lapangan</label>
                <select class="select" id="rep-urgency">
                  <option value="normal" ${saved.urgency === "normal" ? "selected" : ""}>Normal (kondisi mengganggu namun tidak membahayakan langsung)</option>
                  <option value="tinggi" ${saved.urgency === "tinggi" ? "selected" : ""}>Tinggi (mengganggu aktivitas harian warga)</option>
                  <option value="kritis" ${saved.urgency === "kritis" ? "selected" : ""}>Kritis (berisiko keselamatan langsung, pin berkedip di peta)</option>
                </select>
              </div>
            </section>
          </div>

          <div class="col-5 sticky-col" style="display:flex; flex-direction:column; gap:18px;">
            <section class="card">
              <h2 style="font-size:1.05rem; margin-bottom:10px;">3. Foto &amp; Deskripsi Singkat</h2>
              <div class="field" style="margin-bottom:12px;">
                <label class="field-label" for="rep-photo">Foto Kondisi Lapangan (Opsional di mockup)</label>
                <input class="input" id="rep-photo" type="file" accept="image/*" />
                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:4px;">
                  <button type="button" class="btn btn-outline btn-sm" id="btn-sample-photo">Pakai Foto Contoh</button>
                  <span class="field-hint" id="rep-photo-status">${saved.photoDataUrl ? "Foto siap diunggah (EXIF dibersihkan)." : "Belum ada foto."}</span>
                </div>
                <div class="banner banner-warning" style="margin-top:8px; font-size:0.78rem;">
                  <span>Privasi: Metadata EXIF dihapus otomatis. Hindari memotret wajah warga atau pelat nomor kendaraan dari jarak dekat.</span>
                </div>
              </div>

              <div class="field" style="margin-bottom:12px;">
                <label class="field-label" for="rep-title">Judul Singkat</label>
                <input class="input" id="rep-title" maxlength="90" value="${esc(saved.title)}" placeholder="Contoh: Lampu jalan mati di depan gang RW 03" />
              </div>

              <div class="field" style="margin-bottom:14px;">
                <label class="field-label" for="rep-desc">Deskripsi Kondisi (Wajib, maks. 280 karakter)</label>
                <textarea class="textarea" id="rep-desc" maxlength="280" required placeholder="Ceritakan singkat kondisi yang terjadi agar petugas cepat memahami.">${esc(saved.description)}</textarea>
                <span class="field-hint tabular" id="desc-count">${(saved.description || "").length}/280 karakter</span>
              </div>

              <div style="display:flex; flex-direction:column; gap:8px;">
                <button type="submit" class="btn btn-action btn-block">Kirim Laporan Sekarang</button>
                <button type="button" class="btn btn-outline btn-block" id="btn-save-draft">Simpan ke Draf Offline</button>
              </div>
            </section>
          </div>
        </form>
      </div>
    `;

    let draftState = { ...saved };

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
      if (ind) ind.textContent = `Draf tersimpan otomatis (${nowLabel().slice(11)})`;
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
      box.innerHTML = `
        <div class="banner banner-warning">
          <div>
            <strong>Ada laporan serupa di dekat titik ini (${esc(first.id)})</strong><br/>
            "${esc(first.title)}" (${esc(DATA.STATUS_META[first.status].label)}). Anda bisa ikut memantau tanpa membuat laporan ganda.
          </div>
          <a href="#laporan/${esc(first.id)}" class="btn btn-outline btn-sm">Ikut Pantau</a>
        </div>
      `;
    }

    const map = createLeafletMap("picker-map", [draftState.lat, draftState.lng], 15);
    let marker = null;
    if (map) {
      marker = window.L.marker([draftState.lat, draftState.lng], {
        draggable: true,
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

    document.getElementById("btn-demo-gps").addEventListener("click", () => {
      draftState.lat = -6.9905;
      draftState.lng = 110.4230;
      if (map && marker) {
        marker.setLatLng([draftState.lat, draftState.lng]);
        map.setView([draftState.lat, draftState.lng], 16);
      }
      document.getElementById("rep-coords").value = `${draftState.lat.toFixed(5)}, ${draftState.lng.toFixed(5)}`;
      checkNearbyDuplicates();
      syncDraft();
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
        if (id === "rep-desc") {
          document.getElementById("desc-count").textContent = `${document.getElementById(id).value.length}/280 karakter`;
        }
        syncDraft();
      });
    });

    document.getElementById("btn-sample-photo").addEventListener("click", () => {
      draftState.photoDataUrl = "assets/img/report-pju.jpg";
      document.getElementById("rep-photo-status").textContent = "Foto contoh siap digunakan (EXIF dibersihkan).";
      syncDraft();
    });

    document.getElementById("rep-photo").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        draftState.photoDataUrl = await stripExifAndCompress(file);
        document.getElementById("rep-photo-status").textContent = "Foto terkompresi dan metadata EXIF dibersihkan.";
        syncDraft();
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById("btn-save-draft").addEventListener("click", () => {
      syncDraft();
      showToast("Draf laporan tersimpan di perangkat. Dapat dilanjutkan dari menu Akun.");
    });

    document.getElementById("create-report-form").addEventListener("submit", (e) => {
      e.preventDefault();
      syncDraft();
      if (!draftState.address.trim() || !draftState.description.trim()) {
        showToast("Lengkapi patokan alamat dan deskripsi singkat terlebih dahulu.");
        return;
      }
      requireLoginOrRun("mengirim laporan baru", () => {
        const catObj = DATA.CATEGORIES.find((c) => c.id === draftState.category) || DATA.CATEGORIES[0];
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
        addAudit(`Warga membuat laporan baru ${newId} (${draftState.district}).`);
        addNotification(`Laporan ${newId} berhasil diterima dan menunggu verifikasi.`, `#laporan/${newId}`);
        saveState();
        clearDraft();
        showToast(`Laporan ${newId} berhasil dikirim.`);
        window.location.hash = `#laporan/${newId}`;
      });
    });
  }

  /* ========================================================================
     VIEW 4: LAYANAN HARIAN (#layanan & #layanan/:slug)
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
        <section class="editorial-banner" aria-label="Pengantar Layanan Harian">
          <div>
            <span class="section-kicker">Portal Satu Pintu &middot; Kota Semarang</span>
            <h1 style="margin-bottom:8px;">Layanan Harian Warga</h1>
            <p style="margin-bottom:16px;">Akses formulir digital dengan nomor lacak untuk dinas yang sudah siap, serta katalog syarat dan lokasi loket resmi tanpa perlu mencari situs terpisah.</p>
            <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
              <input type="search" class="input" id="svc-search" style="max-width:300px;" placeholder="Cari layanan harian..." value="${esc(ui.serviceFilters.q)}" aria-label="Cari layanan harian" />
              <a href="#akun" class="btn btn-outline">Lacak Pengajuan Saya</a>
            </div>
          </div>
          <div class="editorial-banner-art">
            <img src="assets/img/svc-hero.jpg" alt="Ilustrasi layanan publik Kota Semarang" />
          </div>
        </section>

        <div class="chip-group" style="margin-bottom:22px;">
          <button type="button" class="chip-btn ${ui.serviceFilters.type === "all" ? "is-active" : ""}" data-stype="all">Semua Layanan (${DATA.SERVICES.length})</button>
          <button type="button" class="chip-btn ${ui.serviceFilters.type === "formulir_digital" ? "is-active" : ""}" data-stype="formulir_digital">Formulir Digital</button>
          <button type="button" class="chip-btn ${ui.serviceFilters.type === "katalog_loket" ? "is-active" : ""}" data-stype="katalog_loket">Katalog &amp; Loket</button>
        </div>

        ${
          list.length === 0
            ? `<div class="empty-state"><h3>Layanan tidak ditemukan</h3><p>Coba kata kunci lain atau tampilkan semua kategori layanan.</p></div>`
            : `
              ${
                digitalList.length > 0
                  ? `
                    <div style="margin-bottom:28px;">
                      <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
                        <h2 style="font-size:1.1rem;">Pengajuan Daring &amp; Pelacakan</h2>
                        <span class="tag-subtle">Langsung diajukan dari akun CIVORA</span>
                      </div>
                      <div class="grid-cards">
                        ${digitalList
                          .map(
                            (s) => `
                            <article class="svc-card-digital">
                              <div class="svc-card-media">
                                <img src="${esc(s.illustration || "assets/img/svc-admin.jpg")}" alt="${esc(s.title)}" loading="lazy" />
                              </div>
                              <div class="svc-card-body">
                                <div>
                                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
                                    <span class="badge badge-tuntas">${esc(s.typeLabel)}</span>
                                    <span class="tag-subtle">${esc(s.agency)}</span>
                                  </div>
                                  <h3 style="font-size:1.02rem; margin-bottom:6px; line-height:1.35;">${esc(s.title)}</h3>
                                  <p style="font-size:0.86rem;">${esc(s.summary)}</p>
                                </div>
                                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px;">
                                  <span class="tag-subtle">${esc(s.sla)}</span>
                                  <a href="#layanan/${esc(s.slug)}" class="btn btn-primary btn-sm">Ajukan Daring &rarr;</a>
                                </div>
                              </div>
                            </article>
                          `
                          )
                          .join("")}
                      </div>
                    </div>
                  `
                  : ""
              }

              ${
                loketList.length > 0
                  ? `
                    <div>
                      <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
                        <h2 style="font-size:1.1rem;">Katalog Syarat &amp; Loket Resmi</h2>
                        <span class="tag-subtle">Panduan dokumen dan titik peta loket</span>
                      </div>
                      <div class="grid-cards">
                        ${loketList
                          .map(
                            (s) => `
                            <article class="svc-card-loket">
                              <div class="svc-loket-top">
                                <div>
                                  <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
                                    <span class="badge badge-diverifikasi">${esc(s.typeLabel)}</span>
                                    <span class="tag-subtle">${esc(s.agency)}</span>
                                  </div>
                                  <h3 style="font-size:1.02rem; margin-bottom:6px; line-height:1.35;">${esc(s.title)}</h3>
                                  <p style="font-size:0.86rem;">${esc(s.summary)}</p>
                                </div>
                                <div class="svc-loket-thumb">
                                  <img src="${esc(s.illustration || "assets/img/svc-health.jpg")}" alt="" loading="lazy" />
                                </div>
                              </div>
                              <div class="svc-ticket-foot">
                                <span class="tag-subtle" style="max-width:240px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(s.loketAddress)}</span>
                                <a href="#layanan/${esc(s.slug)}" class="btn btn-outline btn-sm">Lihat Syarat &amp; Peta</a>
                              </div>
                            </article>
                          `
                          )
                          .join("")}
                      </div>
                    </div>
                  `
                  : ""
              }
            `
        }
      </div>
    `;

    document.getElementById("svc-search").addEventListener("input", (e) => {
      ui.serviceFilters.q = e.target.value;
      renderRoute();
    });
    document.querySelectorAll("[data-stype]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.serviceFilters.type = btn.getAttribute("data-stype");
        renderRoute();
      });
    });
  }

  function renderServiceDetailView(main, slug) {
    const s = DATA.SERVICES.find((x) => x.slug === slug);
    if (!s) {
      window.location.hash = "#layanan";
      return;
    }

    main.innerHTML = `
      <div class="container">
        <div style="margin-bottom:14px;">
          <a href="#layanan" class="btn btn-ghost btn-sm" style="padding-left:0;">&larr; Kembali ke Layanan Harian</a>
        </div>

        <div class="grid-12">
          <div class="col-7" style="display:flex; flex-direction:column; gap:18px;">
            <article class="card" style="padding:0; overflow:hidden;">
              ${s.illustration ? `<div style="aspect-ratio:16/7; background:var(--surface-subtle); border-bottom:1px solid var(--border-subtle); overflow:hidden;"><img src="${esc(s.illustration)}" alt="${esc(s.title)}" style="width:100%; height:100%; object-fit:cover; display:block;" /></div>` : ""}
              <div style="padding:var(--s-5);">
                <div style="display:flex; gap:8px; align-items:center; margin-bottom:10px; flex-wrap:wrap;">
                  <span class="badge ${s.type === "formulir_digital" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(s.typeLabel)}</span>
                  <span class="tag-subtle">${esc(s.agency)}</span>
                </div>
                <h1 style="font-size:1.4rem; margin-bottom:10px;">${esc(s.title)}</h1>
                <p style="margin-bottom:16px;">${esc(s.summary)}</p>

                <h2 style="font-size:1rem; margin-bottom:8px;">Syarat &amp; Ketentuan</h2>
                <ul style="margin:0 0 16px 18px; padding:0; color:var(--ink-700); font-size:0.9rem; display:flex; flex-direction:column; gap:6px;">
                  ${s.requirements.map((req) => `<li>${esc(req)}</li>`).join("")}
                </ul>

                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; border-top:1px solid var(--border-subtle); padding-top:14px; font-size:0.85rem;">
                  <div><span class="tag-subtle">Estimasi Waktu</span><br/><strong>${esc(s.sla)}</strong></div>
                  <div><span class="tag-subtle">Biaya</span><br/><strong>${esc(s.fee)}</strong></div>
                  <div><span class="tag-subtle">Jam Operasional</span><br/><strong>${esc(s.hours)}</strong></div>
                </div>
              </div>
            </article>

            ${
              s.type === "formulir_digital"
                ? `
                  <section class="card">
                    <h2 style="font-size:1.05rem; margin-bottom:10px;">Formulir Pengajuan Digital</h2>
                    <form id="svc-apply-form" class="field" style="gap:12px;">
                      <div class="field">
                        <label class="field-label" for="svc-name">Nama Pemohon (Hanya untuk verifikasi dinas, tidak tampil publik)</label>
                        <input class="input" id="svc-name" required placeholder="Nama sesuai identitas" />
                      </div>
                      <div class="field">
                        <label class="field-label" for="svc-district">Wilayah Kecamatan</label>
                        <select class="select" id="svc-district">
                          ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                        </select>
                      </div>
                      <div class="field">
                        <label class="field-label" for="svc-note">Keterangan Keperluan</label>
                        <textarea class="textarea" id="svc-note" required placeholder="Tuliskan detail singkat permohonan Anda."></textarea>
                      </div>
                      <button type="submit" class="btn btn-primary">Kirim Pengajuan &amp; Dapatkan Nomor Lacak</button>
                    </form>
                  </section>
                `
                : `
                  <div class="banner banner-info">
                    <div>
                      <strong>Layanan Katalog &amp; Loket Resmi</strong><br/>
                      Pengajuan layanan ini dilakukan di loket ${esc(s.agency)} pada alamat yang tertera di peta samping.
                    </div>
                  </div>
                `
            }
          </div>

          <aside class="col-5 sticky-col">
            <div class="card">
              <h2 style="font-size:1rem; margin-bottom:10px;">Lokasi Loket Layanan</h2>
              <div style="height:220px; border-radius:var(--r-md); overflow:hidden; border:1px solid var(--border-subtle); margin-bottom:10px;">
                <div id="service-map"></div>
              </div>
              <p style="font-size:0.875rem; margin-bottom:12px;">${esc(s.loketAddress)}</p>
              <button type="button" class="btn btn-outline btn-block" id="btn-copy-loket">Salin Alamat Loket</button>
            </div>
          </aside>
        </div>
      </div>
    `;

    const map = createLeafletMap("service-map", [s.lat, s.lng], 15);
    if (map) {
      window.L.marker([s.lat, s.lng], { icon: createPinIcon("diverifikasi") }).addTo(map);
    }

    document.getElementById("btn-copy-loket").addEventListener("click", () => {
      if (navigator.clipboard) navigator.clipboard.writeText(s.loketAddress).catch(() => {});
      showToast("Alamat loket disalin.");
    });

    const form = document.getElementById("svc-apply-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const note = document.getElementById("svc-note").value.trim();
        if (!note) return;
        requireLoginOrRun("mengajukan layanan digital", () => {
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
          addNotification(`Pengajuan layanan ${id} tercatat. Pantau progres di menu Akun.`, "#akun");
          saveState();
          showToast(`Pengajuan ${id} berhasil dikirim.`);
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
            <h1>Musyawarah &amp; Aksi Warga</h1>
            <p>Ruang diskusi terbuka per wilayah (moderasi setelah tayang) serta jadwal kerja bakti lapangan bersama komunitas.</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-new-topic">Buat Topik Baru</button>
        </div>

        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn ${ui.discussionTab === "topik" ? "is-active" : ""}" data-mtab="topik">Topik Musyawarah (${visible.length})</button>
          <button type="button" class="tab-btn ${ui.discussionTab === "aksi" ? "is-active" : ""}" data-mtab="aksi">Jadwal Kerja Bakti (${visibleEvents.length})</button>
        </div>

        <div class="chip-group" style="margin-bottom:20px;">
          <button type="button" class="chip-btn ${ui.discussionDistrict === "all" ? "is-active" : ""}" data-dist="all">Semua Wilayah</button>
          ${DATA.DISTRICTS.map(
            (d) => `<button type="button" class="chip-btn ${ui.discussionDistrict === d ? "is-active" : ""}" data-dist="${esc(d)}">${esc(d)}</button>`
          ).join("")}
        </div>

        ${
          ui.discussionTab === "aksi"
            ? `<div class="grid-cards">
                ${
                  visibleEvents.length === 0
                    ? `<div class="empty-state"><h3>Belum ada jadwal kerja bakti di wilayah ini</h3></div>`
                    : visibleEvents
                        .map((ev) => {
                          const joined = (state.joinedEventIds || []).includes(ev.id);
                          return `
                            <article class="event-card">
                              <div class="event-date-box">
                                <span class="event-month">${esc(ev.month)}</span>
                                <span class="event-day tabular">${esc(ev.day)}</span>
                                <span class="event-time tabular">${esc(ev.time)}</span>
                              </div>
                              <div style="display:flex; flex-direction:column; gap:8px;">
                                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                                  <span class="badge badge-tuntas">${esc(ev.district)}</span>
                                  ${ev.linkedReportId ? `<a href="#laporan/${esc(ev.linkedReportId)}" class="badge badge-diterima">Terkait ${esc(ev.linkedReportId)}</a>` : ""}
                                </div>
                                <h2 style="font-size:1.05rem; line-height:1.35;">${esc(ev.title)}</h2>
                                <p style="font-size:0.85rem;">${esc(ev.location)} &middot; Penyelenggara: ${esc(ev.organizer)}</p>
                                <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; border-top:1px solid var(--border-subtle); padding-top:10px;">
                                  <span class="tag-subtle tabular"><strong>${ev.participants}</strong>/${ev.quota} warga bergabung</span>
                                  ${
                                    isStaffOnly
                                      ? `<span class="tag-subtle">Khusus Warga &amp; Komunitas</span>`
                                      : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-primary"} btn-sm" data-join-evt="${esc(ev.id)}">${joined ? "Terdaftar Ikut" : "Daftar Kerja Bakti"}</button>`
                                  }
                                </div>
                              </div>
                            </article>
                          `;
                        })
                        .join("")
                }
               </div>`
            : `<div style="display:flex; flex-direction:column; gap:14px;">
                ${
                  visible.length === 0
                    ? `<div class="empty-state"><h3>Belum ada topik di wilayah ini</h3><p>Mulai diskusi warga untuk membahas kebutuhan bersama di lingkungan Anda.</p></div>`
                    : visible
                        .map((d) => {
                          const linked = d.linkedReportId ? findReport(d.linkedReportId) : null;
                          const thumb = linked ? (linked.afterPhoto || linked.beforePhoto) : null;
                          const supported = (state.supportedDiscussionIds || []).includes(d.id);
                          return `
                          <article class="thread-card">
                            <div class="thread-rail">
                              <div class="thread-count-box">
                                <span class="thread-count-num tabular">${d.comments.length}</span>
                                <span class="thread-count-lbl">Tanggapan</span>
                              </div>
                              <span class="badge badge-diverifikasi" style="font-size:0.68rem;">${esc(d.district.replace("Kec. ", ""))}</span>
                            </div>
                            <div class="thread-body">
                              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                                <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                                  ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="badge badge-diterima">Laporan Terkait: ${esc(d.linkedReportId)}</a>` : `<span class="tag-subtle">Musyawarah Wilayah</span>`}
                                </div>
                                <span class="tag-subtle tabular">${esc(d.createdAt)}</span>
                              </div>
                              <div class="thread-main-row">
                                <div>
                                  <h2 style="font-size:1.08rem; margin-bottom:6px; line-height:1.35;">
                                    <a href="#musyawarah/${esc(d.id)}">${esc(d.title)}</a>
                                  </h2>
                                  <p style="font-size:0.88rem;">${esc(d.body)}</p>
                                </div>
                                ${thumb ? `<div class="thread-thumb"><img src="${esc(thumb)}" alt="" loading="lazy" /></div>` : ""}
                              </div>
                              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; border-top:1px solid var(--border-subtle); padding-top:10px; flex-wrap:wrap;">
                                <span class="tag-subtle">${esc(d.authorLabel)}</span>
                                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                  <button type="button" class="btn ${supported ? "btn-teal" : "btn-outline"} btn-sm" data-support-topic="${esc(d.id)}">
                                    ${supported ? "Didukung" : "Dukung"} (<span class="tabular">${d.supportCount || 0}</span>)
                                  </button>
                                  <button type="button" class="btn btn-ghost btn-sm" data-flag-topic="${esc(d.id)}">${d.flagged ? "Dilaporkan" : "Laporkan"}</button>
                                  <a href="#musyawarah/${esc(d.id)}" class="btn btn-primary btn-sm">Buka Diskusi &rarr;</a>
                                </div>
                              </div>
                            </div>
                          </article>
                        `;
                        })
                        .join("")
                }
              </div>`
        }
      </div>
    `;

    document.querySelectorAll("[data-mtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.discussionTab = btn.getAttribute("data-mtab");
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
          showToast("Dukungan dibatalkan.");
        } else {
          state.supportedDiscussionIds.push(id);
          topic.supportCount = (topic.supportCount || 0) + 1;
          showToast("Dukungan warga tercatat.");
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
            addNotification(`Anda terdaftar pada kegiatan: ${ev.title} (${ev.day} ${ev.month}).`, "#akun");
            showToast(`Berhasil mendaftar: ${ev.title}.`);
          }
          saveState();
          renderRoute();
        });
      });
    });

    document.querySelectorAll("[data-dist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.discussionDistrict = btn.getAttribute("data-dist");
        renderRoute();
      });
    });

    document.querySelectorAll("[data-flag-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-flag-topic");
        const topic = state.discussions.find((x) => x.id === id);
        if (!topic || topic.flagged) return;
        topic.flagged = true;
        addAudit(`Topik musyawarah ${id} ditandai untuk tinjauan moderator.`);
        saveState();
        showToast("Topik dilaporkan ke antrean Moderasi Admin.");
        renderRoute();
      });
    });

    document.getElementById("btn-new-topic").addEventListener("click", () => {
      requireLoginOrRun("membuat topik musyawarah", () => {
        openModal(
          "Buat Topik Musyawarah",
          "Topik akan langsung tayang di ruang diskusi (moderasi setelah tayang). Jaga bahasa tetap sopan dan relevan.",
          `
            <form id="topic-form" class="field" style="gap:12px;">
              <div class="field">
                <label class="field-label" for="top-title">Judul Topik (Wajib)</label>
                <input class="input" id="top-title" required maxlength="110" placeholder="Contoh: Jadwal kerja bakti saluran air RW 02" />
              </div>
              <div class="field">
                <label class="field-label" for="top-dist">Wilayah</label>
                <select class="select" id="top-dist">
                  ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="top-body">Isi Pembahasan (Wajib)</label>
                <textarea class="textarea" id="top-body" required placeholder="Tuliskan latar belakang dan hal yang ingin dimusyawarahkan."></textarea>
              </div>
              <div style="display:flex; gap:10px; justify-content:flex-end;">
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
              if (!title || !body) return;
              const id = `MSW-${String(state.discussions.length + 1).padStart(2, "0")}`;
              state.discussions.unshift({
                id,
                title,
                district,
                linkedReportId: null,
                authorLabel: `${getUser().name} (${getUser().shortRole})`,
                createdAt: nowLabel(),
                body,
                flagged: false,
                hiddenByModerator: false,
                comments: []
              });
              addAudit(`Topik musyawarah baru ${id} diterbitkan.`);
              saveState();
              closeModal();
              showToast("Topik musyawarah berhasil diterbitkan.");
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
        <div style="margin-bottom:14px;">
          <a href="#musyawarah" class="btn btn-ghost btn-sm" style="padding-left:0;">&larr; Kembali ke Musyawarah</a>
        </div>

        <article class="card" style="margin-bottom:18px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <span class="badge badge-diverifikasi">${esc(d.district)}</span>
              ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="badge badge-diterima">Laporan Terkait: ${esc(d.linkedReportId)}</a>` : ""}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-flag-detail">${d.flagged ? "Sudah Dilaporkan ke Moderator" : "Laporkan Konten"}</button>
          </div>
          <h1 style="font-size:1.35rem; margin-bottom:10px;">${esc(d.title)}</h1>
          <p style="margin-bottom:12px;">${esc(d.body)}</p>
          <span class="tag-subtle">${esc(d.authorLabel)} &middot; ${esc(d.createdAt)}</span>
        </article>

        <section class="card">
          <h2 style="font-size:1.05rem; margin-bottom:14px;">Tanggapan (<span class="tabular">${d.comments.length}</span>)</h2>
          <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:18px;">
            ${
              d.comments.length === 0
                ? `<p class="field-hint">Belum ada tanggapan. Jadilah warga pertama yang memberi masukan.</p>`
                : d.comments
                    .map(
                      (c) => `
                      <div class="card-flat">
                        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
                          <div style="display:flex; align-items:center; gap:8px;">
                            <strong style="font-size:0.875rem;">${esc(c.authorLabel)}</strong>
                            <span class="badge ${c.roleBadge === "Tanggapan Resmi" ? "badge-tuntas" : "badge-diterima"}">${esc(c.roleBadge)}</span>
                          </div>
                          <span class="tag-subtle tabular">${esc(c.at)}</span>
                        </div>
                        <p style="font-size:0.9rem;">${esc(c.text)}</p>
                      </div>
                    `
                    )
                    .join("")
            }
          </div>

          <form id="comment-form" class="field" style="gap:10px;">
            <label class="field-label" for="comment-text">Tulis Tanggapan Anda</label>
            <textarea class="textarea" id="comment-text" required placeholder="Sampaikan usulan atau informasi pendukung..."></textarea>
            <div style="display:flex; justify-content:flex-end;">
              <button type="submit" class="btn btn-primary">Kirim Tanggapan</button>
            </div>
          </form>
        </section>
      </div>
    `;

    document.getElementById("btn-flag-detail").addEventListener("click", () => {
      if (d.flagged) return;
      d.flagged = true;
      addAudit(`Topik ${d.id} ditandai untuk tinjauan moderator.`);
      saveState();
      showToast("Konten dikirim ke antrean Moderasi Admin.");
      renderRoute();
    });

    document.getElementById("comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = document.getElementById("comment-text").value.trim();
      if (!text) return;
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
        showToast("Tanggapan berhasil ditambahkan.");
        renderRoute();
      });
    });
  }

  /* ========================================================================
     VIEW 5C: KOMUNITAS WARGA (#komunitas)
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
            <span class="section-kicker">Kolaborasi Wilayah &middot; Kota Semarang</span>
            <h1>Komunitas Lapangan &amp; Kerja Bakti</h1>
            <p>Bergabung dengan pengurus kampung dan komunitas pemantau wilayah untuk verifikasi lapangan dan aksi kerja bakti bersama.</p>
          </div>
          ${u.role === "komunitas" ? `<button type="button" class="btn btn-primary" id="btn-create-event">+ Buat Jadwal Kerja Bakti</button>` : ""}
        </div>

        <h2 style="font-size:1.1rem; margin-bottom:12px;">Komunitas Terdaftar (${list.length})</h2>
        <div class="grid-cards grid-cards-3" style="margin-bottom:28px;">
          ${list
            .map((c) => {
              const joined = (state.joinedCommunityIds || []).includes(c.id);
              return `
                <article class="project-card">
                  <div class="project-card-img"><img src="${esc(c.photo)}" alt="${esc(c.name)}" loading="lazy" /></div>
                  <div class="project-card-body">
                    <div style="display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap;">
                      <span class="badge badge-tuntas">${esc(c.district)}</span>
                      <span class="tag-subtle">${esc(c.focus)}</span>
                    </div>
                    <h3 style="font-size:1rem; line-height:1.35;">${esc(c.name)}</h3>
                    <p style="font-size:0.84rem;">${esc(c.description)}</p>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px; margin-top:auto;">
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

        <h2 style="font-size:1.1rem; margin-bottom:12px;">Agenda Kerja Bakti Lapangan (${events.length})</h2>
        <div class="grid-cards">
          ${events
            .map((ev) => {
              const joined = (state.joinedEventIds || []).includes(ev.id);
              return `
                <article class="event-card">
                  <div class="event-date-box">
                    <span class="event-month">${esc(ev.month)}</span>
                    <span class="event-day tabular">${esc(ev.day)}</span>
                    <span class="event-time tabular">${esc(ev.time)}</span>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:8px;">
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                      <span class="badge badge-diverifikasi">${esc(ev.district)}</span>
                      ${ev.linkedReportId ? `<a href="#laporan/${esc(ev.linkedReportId)}" class="badge badge-diterima">Terkait ${esc(ev.linkedReportId)}</a>` : ""}
                    </div>
                    <h3 style="font-size:1rem;">${esc(ev.title)}</h3>
                    <p style="font-size:0.84rem;">${esc(ev.location)} &middot; ${esc(ev.organizer)}</p>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px;">
                      <span class="tag-subtle tabular"><strong>${ev.participants}</strong>/${ev.quota} peserta</span>
                      ${
                        isStaffOnly
                          ? `<span class="tag-subtle">Khusus Warga &amp; Komunitas</span>`
                          : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-primary"} btn-sm" data-com-evt="${esc(ev.id)}">${joined ? "Terdaftar" : "Ikut Aksi"}</button>`
                      }
                    </div>
                  </div>
                </article>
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
        requireLoginOrRun("bergabung ke komunitas warga", () => {
          state.joinedCommunityIds = state.joinedCommunityIds || [];
          if (state.joinedCommunityIds.includes(id)) {
            state.joinedCommunityIds = state.joinedCommunityIds.filter((x) => x !== id);
            c.members = Math.max(0, c.members - 1);
            showToast(`Keluar dari ${c.name}.`);
          } else {
            state.joinedCommunityIds.push(id);
            c.members += 1;
            showToast(`Berhasil bergabung ke ${c.name}.`);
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
            showToast("Pendaftaran kerja bakti dibatalkan.");
          } else {
            state.joinedEventIds.push(id);
            ev.participants += 1;
            addNotification(`Terdaftar pada kerja bakti: ${ev.title}.`, "#akun");
            showToast(`Berhasil mendaftar: ${ev.title}.`);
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
          "Agenda baru akan tayang di halaman Komunitas dan Musyawarah Warga.",
          `
            <form id="evt-form" class="field" style="gap:12px;">
              <div class="field"><label class="field-label" for="ev-title">Nama Kegiatan</label><input class="input" id="ev-title" required placeholder="Contoh: Pembersihan Saluran RW 02" /></div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="field"><label class="field-label" for="ev-day">Tanggal (Des)</label><input class="input" id="ev-day" value="22" required /></div>
                <div class="field"><label class="field-label" for="ev-time">Jam</label><input class="input" id="ev-time" value="07.30 WIB" required /></div>
              </div>
              <div class="field"><label class="field-label" for="ev-loc">Lokasi Kumpul</label><input class="input" id="ev-loc" required placeholder="Balai RW 04 Tembalang" /></div>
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
              state.events.unshift({
                id: "EVT-" + String(state.events.length + 1).padStart(2, "0"),
                month: "Des",
                day: root.querySelector("#ev-day").value.trim() || "22",
                time: root.querySelector("#ev-time").value.trim() || "07.30 WIB",
                title: root.querySelector("#ev-title").value.trim(),
                district: u.wilayah || "Kec. Tembalang",
                location: root.querySelector("#ev-loc").value.trim(),
                organizer: u.name,
                linkedReportId: null,
                participants: 1,
                quota: 25,
                photo: "assets/img/prop-green.jpg"
              });
              addAudit(`Komunitas membuat jadwal kerja bakti baru.`);
              saveState();
              closeModal();
              showToast("Jadwal kerja bakti berhasil diterbitkan.");
              renderRoute();
            });
          }
        );
      });
    }
  }

  /* ========================================================================
     VIEW 5D: KAMPANYE & DAMPAK AKSI (#aksi)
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
            <span class="section-kicker">Aksi Kolaboratif &amp; Bukti Dampak</span>
            <h1>Kampanye Relawan &amp; Dampak Nyata</h1>
            <p>Dukung gerakan lapangan berbasis laporan warga dan pantau dampak penanganan yang sudah tuntas di Kota Semarang.</p>
          </div>
          <a href="#komunitas" class="btn btn-outline btn-sm">Lihat Komunitas</a>
        </div>

        <h2 style="font-size:1.1rem; margin-bottom:12px;">Kampanye &amp; Peluang Relawan (${campaigns.length})</h2>
        <div class="grid-cards" style="margin-bottom:28px;">
          ${campaigns
            .map((cmp) => {
              const joined = (state.joinedCampaignIds || []).includes(cmp.id);
              return `
                <article class="svc-card-digital">
                  <div class="svc-card-media"><img src="${esc(cmp.photo)}" alt="${esc(cmp.title)}" loading="lazy" /></div>
                  <div class="svc-card-body">
                    <div>
                      <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                        <span class="badge badge-tuntas">${esc(cmp.status)}</span>
                        <span class="tag-subtle">${esc(cmp.district)}</span>
                      </div>
                      <h3 style="font-size:1.02rem; margin-bottom:6px;">${esc(cmp.title)}</h3>
                      <p style="font-size:0.84rem; margin-bottom:10px;">${esc(cmp.summary)}</p>
                      <div class="bar-row">
                        <div class="bar-row-head"><span>Target: ${esc(cmp.targetLabel)}</span><span class="tabular">${cmp.progress}%</span></div>
                        <div class="bar-track"><div class="bar-fill" style="width:${cmp.progress}%; background:var(--teal-600);"></div></div>
                      </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px;">
                      <span class="tag-subtle tabular"><strong>${cmp.volunteers}</strong>/${cmp.quota} relawan</span>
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

        <h2 style="font-size:1.1rem; margin-bottom:12px;">Galeri Dampak Tuntas (${tuntasList.length})</h2>
        <div class="grid-cards">
          ${tuntasList
            .map(
              (r) => `
              <article class="card" style="padding:0; overflow:hidden;">
                ${
                  r.beforePhoto && r.afterPhoto
                    ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:2px; aspect-ratio:16/8;">
                         <div style="position:relative; overflow:hidden;"><img src="${esc(r.beforePhoto)}" alt="Sebelum" style="width:100%; height:100%; object-fit:cover;" /><span class="compare-label compare-label-left">Sebelum</span></div>
                         <div style="position:relative; overflow:hidden;"><img src="${esc(r.afterPhoto)}" alt="Sesudah" style="width:100%; height:100%; object-fit:cover;" /><span class="compare-label compare-label-right">Sesudah</span></div>
                       </div>`
                    : ""
                }
                <div style="padding:var(--s-4);">
                  <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:6px;">${renderStatusBadge(r.status)}<span class="tag-subtle tabular">${esc(r.id)}</span></div>
                  <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.title)}</h3>
                  <a href="#laporan/${esc(r.id)}" class="btn btn-outline btn-sm">Lihat Bukti Lengkap &rarr;</a>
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
            addNotification(`Anda terdaftar sebagai relawan: ${cmp.title}.`, "#aksi");
            showToast(`Berhasil mendaftar relawan: ${cmp.title}.`);
          }
          saveState();
          renderRoute();
        });
      });
    });
  }

  /* ========================================================================
     VIEW 5E: ANALITIK & INSIGHT WILAYAH (#analitik)
     ======================================================================== */
  function renderAnalyticsView(main) {
    const total = state.reports.length;
    const byDistrict = DATA.DISTRICTS.map((d) => {
      const items = state.reports.filter((r) => r.district === d);
      return {
        district: d,
        total: items.length,
        tuntas: items.filter((r) => r.status === "tuntas").length,
        kritis: items.filter((r) => r.urgency === "kritis" && r.status !== "tuntas").length
      };
    });
    const byCat = DATA.CATEGORIES.map((c) => ({
      cat: c,
      count: state.reports.filter((r) => r.category === c.id).length
    }));

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <span class="section-kicker">Insight Wilayah &middot; Data Langsung</span>
            <h1>Analitik &amp; Sebaran Kecamatan</h1>
            <p>Ringkasan sebaran laporan per kecamatan dan kategori kasus di Kota Semarang. Klik kategori untuk menyaring langsung pada peta.</p>
          </div>
          <a href="#transparansi" class="btn btn-outline btn-sm">Lihat Proyek Transparansi</a>
        </div>

        <div class="grid-12" style="margin-bottom:24px;">
          <section class="card col-7">
            <h2 style="font-size:1.05rem; margin-bottom:14px;">Sebaran Laporan per Kecamatan</h2>
            <div class="rbac-table-wrap">
              <table class="rbac-table">
                <thead>
                  <tr><th>Kecamatan</th><th>Total Laporan</th><th>Urgensi Kritis</th><th>Tuntas</th></tr>
                </thead>
                <tbody>
                  ${byDistrict
                    .map(
                      (row) => `
                      <tr>
                        <td><strong>${esc(row.district)}</strong></td>
                        <td class="tabular">${row.total}</td>
                        <td class="tabular">${row.kritis > 0 ? `<span class="escalate-flag">${row.kritis} Kritis</span>` : "0"}</td>
                        <td class="tabular">${row.tuntas}</td>
                      </tr>
                    `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </section>

          <section class="card col-5">
            <h2 style="font-size:1.05rem; margin-bottom:14px;">Distribusi Kategori Kasus</h2>
            <div class="bar-list">
              ${byCat
                .map(({ cat, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-ana-cat="${esc(cat.id)}" style="background:none; border:0; padding:4px 0; text-align:left; cursor:pointer; width:100%;">
                      <div class="bar-row-head">
                        <span style="display:inline-flex; align-items:center; gap:6px;"><span class="legend-swatch" style="background:${cat.color};"></span>${esc(cat.label)}</span>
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

    main.querySelectorAll("[data-ana-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: btn.getAttribute("data-ana-cat"), status: "all", urgency: "all" };
        window.location.hash = "#peta";
      });
    });
  }

  /* ========================================================================
     VIEW 5F: PUSAT NOTIFIKASI (#notifikasi)
     ======================================================================== */
  function renderNotificationsView(main) {
    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Pusat Notifikasi</h1>
            <p>Pembaruan status laporan, sanggahan, pengajuan layanan digital, dan kegiatan warga Anda.</p>
          </div>
          <a href="#dashboard" class="btn btn-outline btn-sm">&larr; Kembali ke Dashboard</a>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${(state.notifications || [])
            .map(
              (n) => `
              <a href="${esc(n.link)}" class="card-flat" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                <span style="font-size:0.9rem; color:var(--ink-900); font-weight:500;">${esc(n.text)}</span>
                <span class="tag-subtle tabular">${esc(n.at)}</span>
              </a>
            `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     VIEW 5B: TRANSPARANSI & KINERJA WILAYAH (#transparansi)
     ======================================================================== */
  function renderTransparencyView(main) {
    const total = state.reports.length;
    const tuntasList = state.reports.filter((r) => r.status === "tuntas");
    const activeList = state.reports.filter((r) => ["diterima", "diverifikasi", "ditindaklanjuti", "dialihkan", "dibuka_kembali"].includes(r.status));
    const criticalActive = activeList.filter((r) => r.urgency === "kritis");

    const statusCounts = Object.keys(DATA.STATUS_META).map((k) => ({
      meta: DATA.STATUS_META[k],
      count: state.reports.filter((r) => r.status === k).length
    }));
    const catCounts = DATA.CATEGORIES.map((c) => ({
      cat: c,
      count: state.reports.filter((r) => r.category === c.id).length
    }));

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <span class="section-kicker">Data Terbuka &middot; Dihitung Langsung dari Laporan Aktif</span>
            <h1>Transparansi &amp; Bukti Tuntas</h1>
            <p>Pantau sebaran 8 status laporan, kategori isu, bukti penanganan Sebelum/Sesudah, serta pemantauan proyek wilayah secara terbuka.</p>
          </div>
          <a href="#peta" class="btn btn-primary btn-sm">Buka Peta Laporan</a>
        </div>

        <section class="stat-grid" aria-label="Ringkasan data laporan">
          <div class="stat-tile">
            <span class="stat-label">Total Laporan Tercatat</span>
            <span class="stat-num tabular">${total}</span>
            <span class="stat-sub">Seluruh data demo aktif</span>
          </div>
          <div class="stat-tile stat-tile-orange">
            <span class="stat-label">Sedang Diproses</span>
            <span class="stat-num tabular">${activeList.length}</span>
            <span class="stat-sub">Diterima s.d. Ditindaklanjuti</span>
          </div>
          <div class="stat-tile stat-tile-teal">
            <span class="stat-label">Tuntas dengan Bukti</span>
            <span class="stat-num tabular">${tuntasList.length}</span>
            <span class="stat-sub">Disertai foto terbuka</span>
          </div>
          <div class="stat-tile stat-tile-danger">
            <span class="stat-label">Urgensi Kritis Aktif</span>
            <span class="stat-num tabular">${criticalActive.length}</span>
            <span class="stat-sub">Ditandai berkedip di peta</span>
          </div>
        </section>

        <div class="grid-12" style="margin-bottom:24px;">
          <section class="card col-7">
            <h2 style="font-size:1.05rem; margin-bottom:14px;">Distribusi 8 Status Laporan (Klik untuk Filter Peta)</h2>
            <div class="bar-list">
              ${statusCounts
                .map(({ meta, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-jump-status="${esc(meta.key)}" style="background:none; border:0; padding:4px 0; text-align:left; cursor:pointer; width:100%;">
                      <div class="bar-row-head">
                        <span>${esc(meta.label)} <span class="tag-subtle">(${meta.group === "utama" ? "Utama" : "Pengecualian"})</span></span>
                        <span class="tabular">${count} (${pct}%)</span>
                      </div>
                      <div class="bar-track">
                        <div class="bar-fill" style="width:${pct}%; background:${meta.key === "tuntas" ? "var(--teal-600)" : meta.key === "ditolak" ? "var(--danger)" : "var(--navy-700)"};"></div>
                      </div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </section>

          <section class="card col-5">
            <h2 style="font-size:1.05rem; margin-bottom:14px;">Sebaran per Kategori Kasus</h2>
            <div class="bar-list">
              ${catCounts
                .map(({ cat, count }) => {
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return `
                    <button type="button" class="bar-row" data-jump-cat="${esc(cat.id)}" style="background:none; border:0; padding:4px 0; text-align:left; cursor:pointer; width:100%;">
                      <div class="bar-row-head">
                        <span style="display:inline-flex; align-items:center; gap:6px;"><span class="legend-swatch" style="background:${cat.color};"></span>${esc(cat.label)}</span>
                        <span class="tabular">${count}</span>
                      </div>
                      <div class="bar-track">
                        <div class="bar-fill" style="width:${pct}%; background:${cat.color};"></div>
                      </div>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </section>
        </div>

        <section style="margin-bottom:28px;">
          <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
            <h2 style="font-size:1.15rem;">Papan Bukti Tuntas Terbuka</h2>
            <span class="tag-subtle">Setiap laporan tuntas dapat dibandingkan dan disanggah dalam [BATAS SANGGAH]</span>
          </div>
          <div class="grid-cards">
            ${
              tuntasList.length === 0
                ? `<div class="empty-state"><h3>Belum ada laporan berstatus Tuntas</h3></div>`
                : tuntasList
                    .map(
                      (r) => `
                      <article class="card" style="padding:0; overflow:hidden;">
                        ${
                          r.beforePhoto && r.afterPhoto
                            ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:2px; background:var(--border-subtle); aspect-ratio:16/8;">
                                 <div style="position:relative; overflow:hidden;"><img src="${esc(r.beforePhoto)}" alt="Sebelum" style="width:100%; height:100%; object-fit:cover;" /><span class="compare-label compare-label-left">Sebelum</span></div>
                                 <div style="position:relative; overflow:hidden;"><img src="${esc(r.afterPhoto)}" alt="Sesudah" style="width:100%; height:100%; object-fit:cover;" /><span class="compare-label compare-label-right">Sesudah</span></div>
                               </div>`
                            : ""
                        }
                        <div style="padding:var(--s-4);">
                          <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
                            ${renderStatusBadge(r.status)}
                            <span class="tag-subtle tabular">${esc(r.id)}</span>
                          </div>
                          <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.title)}</h3>
                          <p style="font-size:0.84rem; margin-bottom:12px;">${esc(r.address)} &middot; Ditangani oleh ${esc(r.assignedTo)}</p>
                          <a href="#laporan/${esc(r.id)}" class="btn btn-outline btn-sm">Buka Slider Bukti &amp; Linimasa &rarr;</a>
                        </div>
                      </article>
                    `
                    )
                    .join("")
            }
          </div>
        </section>

        <section>
          <div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
            <h2 style="font-size:1.15rem;">Pemantauan Proyek &amp; Program Wilayah</h2>
            <span class="tag-subtle">Nilai anggaran &amp; dinas menggunakan placeholder terverifikasi</span>
          </div>
          <div class="grid-cards grid-cards-3">
            ${DATA.PUBLIC_PROJECTS.map(
              (p) => `
              <article class="project-card">
                <div class="project-card-img">
                  <img src="${esc(p.photo)}" alt="${esc(p.title)}" loading="lazy" />
                </div>
                <div class="project-card-body">
                  <div style="display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap;">
                    <span class="badge badge-diverifikasi">${esc(p.district)}</span>
                    <span class="tag-subtle">${esc(p.agency)}</span>
                  </div>
                  <h3 style="font-size:1rem; line-height:1.35;">${esc(p.title)}</h3>
                  <p style="font-size:0.84rem;">${esc(p.summary)}</p>
                  <div class="bar-row">
                    <div class="bar-row-head">
                      <span>${esc(p.scheduleLabel)}</span>
                      <span class="tabular">${p.progress}%</span>
                    </div>
                    <div class="bar-track"><div class="bar-fill" style="width:${p.progress}%; background:var(--teal-600);"></div></div>
                  </div>
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px; margin-top:auto;">
                    <span class="tag-subtle">${esc(p.budgetLabel)}</span>
                    <a href="#laporan/${esc(p.linkedReportId)}" class="btn btn-ghost btn-sm" style="padding:0 6px; color:var(--navy-700); font-weight:700;">Lihat ${esc(p.linkedReportId)} &rarr;</a>
                  </div>
                </div>
              </article>
            `
            ).join("")}
          </div>
        </section>
      </div>
    `;

    main.querySelectorAll("[data-jump-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: "all", status: btn.getAttribute("data-jump-status"), urgency: "all" };
        window.location.hash = "#peta";
      });
    });
    main.querySelectorAll("[data-jump-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.mapFilters = { q: "", category: btn.getAttribute("data-jump-cat"), status: "all", urgency: "all" };
        window.location.hash = "#peta";
      });
    });
  }

  /* ========================================================================
     VIEW 6: AKUN & RUANG TUGAS PER PERAN (#akun)
     ======================================================================== */
  function renderAccountView(main) {
    const u = getUser();

    main.innerHTML = `
      <div class="container">
        <section class="profile-banner" aria-label="Profil dan peran aktif">
          <div style="display:flex; align-items:center; gap:14px;">
            <div class="profile-avatar-lg" aria-hidden="true">${esc(u.avatar)}</div>
            <div>
              <span style="font-size:0.74rem; font-weight:700; color:var(--orange-500); text-transform:uppercase; letter-spacing:0.04em;">${esc(u.shortRole)}</span>
              <h1 style="font-size:1.45rem;">${esc(u.name)}</h1>
              <p>${esc(u.description)}</p>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${u.role === "guest" ? `<button type="button" class="btn btn-action btn-sm" id="btn-otp-login">Masuk via OTP</button>` : ""}
            <button type="button" class="btn btn-outline btn-sm" id="btn-reset-demo" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.28);">Reset Data Mockup</button>
          </div>
        </section>

        <!-- Role Switcher (For Mockup Testing of All 4 Roles + Public Read) -->
        <section class="card" style="margin-bottom:20px; padding:14px 18px;" aria-label="Pemilih peran mockup">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
            <strong style="font-size:0.85rem;">Ganti Peran Simulasi (4 Peran + Tamu)</strong>
            <span class="tag-subtle">Uji kewenangan &amp; alur tiap peran</span>
          </div>
          <div class="chip-group">
            ${["guest", "warga", "komunitas", "petugas", "admin"]
              .map(
                (rk) =>
                  `<button type="button" class="chip-btn ${state.currentRole === rk ? "is-active" : ""}" data-switch-role="${rk}">${esc(DATA.ROLES[rk].shortRole)}</button>`
              )
              .join("")}
          </div>
        </section>

        <div id="role-workspace"></div>
      </div>
    `;

    const otpBtn = document.getElementById("btn-otp-login");
    if (otpBtn) {
      otpBtn.addEventListener("click", () => requireLoginOrRun("masuk ke akun Warga", () => renderRoute()));
    }
    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      state = createInitialState();
      clearDraft();
      saveState();
      showToast("Data mockup dikembalikan ke kondisi awal.");
      renderRoute();
    });
    document.querySelectorAll("[data-switch-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentRole = btn.getAttribute("data-switch-role");
        ui.akunTab = "default";
        saveState();
        showToast(`Beralih ke peran ${DATA.ROLES[state.currentRole].shortRole}.`);
        renderRoute();
      });
    });

    const host = document.getElementById("role-workspace");
    if (u.role === "guest" || u.role === "warga") {
      renderWargaWorkspace(host, u);
    } else if (u.role === "komunitas") {
      renderKomunitasWorkspace(host, u);
    } else if (u.role === "petugas") {
      renderPetugasWorkspace(host, u);
    } else if (u.role === "admin") {
      renderAdminWorkspace(host, u);
    }
  }

  function renderWargaWorkspace(host, u) {
    const activeTab = ["laporan", "layanan", "kegiatan", "draf", "notifikasi"].includes(ui.akunTab) ? ui.akunTab : "laporan";
    const myReports = state.reports.filter((r) => r.reporterId === "warga-1" || state.followedIds.includes(r.id));
    const myEvents = (state.events || []).filter((ev) => (state.joinedEventIds || []).includes(ev.id));
    const draft = loadDraft();

    host.innerHTML = `
      <div class="tabs" role="tablist">
        <button type="button" class="tab-btn ${activeTab === "laporan" ? "is-active" : ""}" data-tab="laporan">Laporan &amp; Pantauan (${myReports.length})</button>
        <button type="button" class="tab-btn ${activeTab === "layanan" ? "is-active" : ""}" data-tab="layanan">Layanan Saya (${state.serviceTickets.length})</button>
        <button type="button" class="tab-btn ${activeTab === "kegiatan" ? "is-active" : ""}" data-tab="kegiatan">Kerja Bakti (${myEvents.length})</button>
        <button type="button" class="tab-btn ${activeTab === "draf" ? "is-active" : ""}" data-tab="draf">Draf Offline (${draft ? 1 : 0})</button>
        <button type="button" class="tab-btn ${activeTab === "notifikasi" ? "is-active" : ""}" data-tab="notifikasi">Notifikasi (${state.notifications.length})</button>
      </div>
      <div id="warga-tab-body"></div>
    `;

    host.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.akunTab = btn.getAttribute("data-tab");
        renderWargaWorkspace(host, u);
      });
    });

    const body = host.querySelector("#warga-tab-body");
    if (activeTab === "laporan") {
      body.innerHTML = `<div class="grid-cards">${myReports
        .map(
          (r) => `
          <article class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
              ${renderStatusBadge(r.status)}
              <span class="tag-subtle tabular">${esc(r.id)}</span>
            </div>
            <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.title)}</h3>
            <p style="font-size:0.85rem; margin-bottom:12px;">${esc(r.address)}</p>
            <a href="#laporan/${esc(r.id)}" class="btn btn-outline btn-sm">Lihat Status &amp; Bukti</a>
          </article>
        `
        )
        .join("")}</div>`;
    } else if (activeTab === "layanan") {
      body.innerHTML = state.serviceTickets.length === 0
        ? `<div class="empty-state"><h3>Belum ada pengajuan layanan</h3><a href="#layanan" class="btn btn-primary btn-sm">Jelajahi Layanan Harian</a></div>`
        : `<div style="display:flex; flex-direction:column; gap:12px;">${state.serviceTickets
            .map(
              (t) => `
              <article class="card">
                <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                  <span class="badge badge-diverifikasi">${esc(t.status)}</span>
                  <span class="tag-subtle tabular">${esc(t.id)} &middot; ${esc(t.createdAt)}</span>
                </div>
                <h3 style="font-size:1rem; margin-bottom:4px;">${esc(t.serviceTitle)}</h3>
                <p style="font-size:0.875rem;">${esc(t.note)}</p>
                <span class="tag-subtle" style="margin-top:6px;">Penanggung jawab: ${esc(t.agency)}</span>
              </article>
            `
            )
            .join("")}</div>`;
    } else if (activeTab === "kegiatan") {
      body.innerHTML = myEvents.length === 0
        ? `<div class="empty-state"><h3>Belum terdaftar di kegiatan kerja bakti</h3><p>Lihat jadwal kerja bakti lapangan di halaman Musyawarah &amp; Aksi Warga.</p><a href="#musyawarah" class="btn btn-primary btn-sm">Lihat Jadwal Kerja Bakti</a></div>`
        : `<div class="grid-cards">${myEvents
            .map(
              (ev) => `
              <article class="event-card">
                <div class="event-date-box">
                  <span class="event-month">${esc(ev.month)}</span>
                  <span class="event-day tabular">${esc(ev.day)}</span>
                  <span class="event-time tabular">${esc(ev.time)}</span>
                </div>
                <div>
                  <span class="badge badge-tuntas" style="margin-bottom:6px;">Terdaftar</span>
                  <h3 style="font-size:1rem; margin-bottom:4px;">${esc(ev.title)}</h3>
                  <p style="font-size:0.84rem;">${esc(ev.location)}</p>
                </div>
              </article>
            `
            )
            .join("")}</div>`;
    } else if (activeTab === "draf") {
      body.innerHTML = draft
        ? `<div class="card">
             <h3 style="font-size:1rem; margin-bottom:6px;">${esc(draft.title || "Draf Laporan Belum Dikirim")}</h3>
             <p style="font-size:0.875rem; margin-bottom:12px;">${esc(draft.address)} &middot; ${esc(draft.description || "Belum ada deskripsi")}</p>
             <div style="display:flex; gap:8px;">
               <a href="#lapor" class="btn btn-action btn-sm">Lanjutkan Draf</a>
               <button type="button" class="btn btn-danger-outline btn-sm" id="btn-clear-draft">Hapus Draf</button>
             </div>
           </div>`
        : `<div class="empty-state"><h3>Tidak ada draf tersimpan</h3><p>Jika koneksi lambat saat mengisi formulir, draf Anda tersimpan otomatis di sini.</p><a href="#lapor" class="btn btn-action btn-sm">Buat Laporan</a></div>`;
      const clr = body.querySelector("#btn-clear-draft");
      if (clr) {
        clr.addEventListener("click", () => {
          clearDraft();
          showToast("Draf dihapus.");
          renderWargaWorkspace(host, u);
        });
      }
    } else {
      body.innerHTML = `<div style="display:flex; flex-direction:column; gap:10px;">${state.notifications
        .map(
          (n) => `
          <a href="${esc(n.link)}" class="card-flat" style="display:flex; justify-content:space-between; gap:10px; align-items:center;">
            <span style="font-size:0.875rem; color:var(--ink-900);">${esc(n.text)}</span>
            <span class="tag-subtle tabular">${esc(n.at)}</span>
          </a>
        `
        )
        .join("")}</div>`;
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
        <span><strong>Aturan Kewenangan Komunitas:</strong> Boleh memverifikasi laporan dan menutup Tuntas khusus laporan yang ditugaskan ke Komunitas Lapangan. <strong>Dilarang memverifikasi dan menutup laporan yang sama.</strong></span>
      </div>
      <div class="tabs">
        <button type="button" class="tab-btn ${activeTab === "verifikasi" ? "is-active" : ""}" data-ktab="verifikasi">Antrean Verifikasi (${needVerify.length})</button>
        <button type="button" class="tab-btn ${activeTab === "tugas" ? "is-active" : ""}" data-ktab="tugas">Tugas Komunitas (${assignedToKomunitas.length})</button>
      </div>
      <div id="komunitas-tab-body"></div>
    `;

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
          ? `<div class="empty-state"><h3>Semua laporan awal sudah diperiksa</h3></div>`
          : `<div class="grid-cards">${needVerify
              .map(
                (r) => `
                <article class="card">
                  <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
                    ${renderStatusBadge(r.status)}
                    <span class="tag-subtle tabular">${esc(r.id)}</span>
                  </div>
                  <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.title)}</h3>
                  <p style="font-size:0.85rem; margin-bottom:12px;">${esc(r.address)}</p>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" data-k-verify="${esc(r.id)}">Verifikasi</button>
                    <button type="button" class="btn btn-outline btn-sm" data-k-merge="${esc(r.id)}">Gabungkan Duplikat</button>
                    <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Detail</a>
                  </div>
                </article>
              `
              )
              .join("")}</div>`;
      body.querySelectorAll("[data-k-verify]").forEach((b) => b.addEventListener("click", () => actionVerifyReport(b.getAttribute("data-k-verify"))));
      body.querySelectorAll("[data-k-merge]").forEach((b) => b.addEventListener("click", () => actionMergeReport(b.getAttribute("data-k-merge"))));
    } else {
      body.innerHTML =
        assignedToKomunitas.length === 0
          ? `<div class="empty-state"><h3>Tidak ada tugas aktif untuk Komunitas Lapangan</h3></div>`
          : `<div class="grid-cards">${assignedToKomunitas
              .map((r) => {
                const check = canCloseReport(r, u);
                return `
                  <article class="card">
                    <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
                      ${renderStatusBadge(r.status)}
                      <span class="tag-subtle tabular">${esc(r.id)}</span>
                    </div>
                    <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.title)}</h3>
                    <p style="font-size:0.85rem; margin-bottom:10px;">${esc(r.address)}</p>
                    ${
                      check.ok
                        ? `<button type="button" class="btn btn-teal btn-sm" data-k-close="${esc(r.id)}">Unggah Bukti &amp; Tuntas</button>`
                        : `<div class="banner banner-warning" style="font-size:0.78rem; padding:8px 10px;"><span>${esc(check.reason)}</span></div>`
                    }
                  </article>
                `;
              })
              .join("")}</div>`;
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
      <div class="tabs">
        <button type="button" class="tab-btn ${activeTab === "laporan" ? "is-active" : ""}" data-ptab="laporan">Antrean Laporan ${esc(u.agency)} (${queue.length})</button>
        <button type="button" class="tab-btn ${activeTab === "layanan" ? "is-active" : ""}" data-ptab="layanan">Pengajuan Layanan Digital (${agencyTickets.length})</button>
      </div>
      <div id="petugas-tab-body"></div>
    `;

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
          ? `<div class="empty-state"><h3>Tidak ada pengajuan layanan untuk ${esc(u.agency)}</h3></div>`
          : `<div style="display:flex; flex-direction:column; gap:12px;">${agencyTickets
              .map(
                (t) => `
                <article class="card">
                  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                    <span class="badge ${t.status === "Selesai" ? "badge-tuntas" : "badge-diverifikasi"}">${esc(t.status)}</span>
                    <span class="tag-subtle tabular">${esc(t.id)} &middot; ${esc(t.createdAt)}</span>
                  </div>
                  <h3 style="font-size:1rem; margin-bottom:4px;">${esc(t.serviceTitle)}</h3>
                  <p style="font-size:0.86rem; margin-bottom:12px;">${esc(t.note)}</p>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${t.status === "Diterima" ? `<button type="button" class="btn btn-primary btn-sm" data-svc-step="${esc(t.id)}" data-next="Diproses">Proses Pengajuan</button>` : ""}
                    ${t.status !== "Selesai" ? `<button type="button" class="btn btn-teal btn-sm" data-svc-step="${esc(t.id)}" data-next="Selesai">Tandai Selesai</button>` : `<span class="tag-subtle">Pengajuan telah selesai diproses.</span>`}
                  </div>
                </article>
              `
              )
              .join("")}</div>`;
      body.querySelectorAll("[data-svc-step]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.getAttribute("data-svc-step");
          const next = b.getAttribute("data-next");
          const tk = state.serviceTickets.find((x) => x.id === id);
          if (!tk) return;
          tk.status = next;
          addAudit(`Memperbarui status layanan ${id} menjadi ${next}.`);
          addNotification(`Pengajuan layanan ${id} kini berstatus ${next}.`, "#akun");
          saveState();
          showToast(`Pengajuan ${id} diperbarui menjadi ${next}.`);
          renderPetugasWorkspace(host, u);
        });
      });
      return;
    }

    if (queue.length === 0) {
      body.innerHTML = `<div class="empty-state"><h3>Antrean ${esc(u.agency)} kosong</h3><p>Semua tugas terverifikasi untuk dinas ini telah diselesaikan atau dialihkan.</p></div>`;
      return;
    }

    body.innerHTML = `
      <div class="grid-12">
        <div class="col-5" style="display:flex; flex-direction:column; gap:10px;">
          ${queue
            .map(
              (r) => `
              <article class="report-card report-card-accent ${sel && sel.id === r.id ? "is-selected" : ""}" style="border-left-color:${getCategoryColor(r.category)};" data-p-sel="${esc(r.id)}">
                <div class="report-card-top">
                  ${renderStatusBadge(r.status)}
                  ${r.isOverdue ? `<span class="escalate-flag">Lewat [BATAS WAKTU]</span>` : `<span class="tag-subtle tabular">${esc(r.id)}</span>`}
                </div>
                <h3 class="report-card-title">${esc(r.title)}</h3>
                <div class="report-card-meta">
                  <span>${esc(r.district)}</span>
                  <span class="tabular">Alih: ${r.transferCount || 0}/2</span>
                </div>
              </article>
            `
            )
            .join("")}
        </div>

        <div class="col-7">
          ${
            sel
              ? `<article class="card">
                   <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                     ${renderStatusBadge(sel.status)}
                     <a href="#laporan/${esc(sel.id)}" class="btn btn-ghost btn-sm">Buka Halaman Penuh &rarr;</a>
                   </div>
                   <h2 style="font-size:1.2rem; margin-bottom:8px;">${esc(sel.title)}</h2>
                   <p style="margin-bottom:12px;">${esc(sel.description)}</p>
                   <p class="tag-subtle" style="margin-bottom:16px;">Lokasi: ${esc(sel.address)} &middot; Pengalihan: ${sel.transferCount || 0}/2</p>

                   <div style="display:flex; flex-wrap:wrap; gap:10px; border-top:1px solid var(--border-subtle); padding-top:14px;">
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
      el.addEventListener("click", () => {
        ui.petugasSelectedId = el.getAttribute("data-p-sel");
        renderPetugasWorkspace(host, u);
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
      <div class="tabs">
        <button type="button" class="tab-btn ${activeTab === "eskalasi" ? "is-active" : ""}" data-atab="eskalasi">Eskalasi [BATAS WAKTU] (${escalated.length})</button>
        <button type="button" class="tab-btn ${activeTab === "banding" ? "is-active" : ""}" data-atab="banding">Banding Ditolak (${appeals.length})</button>
        <button type="button" class="tab-btn ${activeTab === "duplikat" ? "is-active" : ""}" data-atab="duplikat">Digabung / Pisahkan (${merged.length})</button>
        <button type="button" class="tab-btn ${activeTab === "musyawarah" ? "is-active" : ""}" data-atab="musyawarah">Moderasi Musyawarah (${flaggedTopics.length})</button>
        <button type="button" class="tab-btn ${activeTab === "rbac" ? "is-active" : ""}" data-atab="rbac">Matriks Kewenangan</button>
        <button type="button" class="tab-btn ${activeTab === "audit" ? "is-active" : ""}" data-atab="audit">Log Audit (${state.auditLog.length})</button>
      </div>
      <div id="admin-tab-body"></div>
    `;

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
          ? `<div class="empty-state"><h3>Tidak ada eskalasi aktif</h3><p>Semua laporan berjalan dalam batas waktu yang ditetapkan.</p></div>`
          : `<div class="grid-cards">${escalated
              .map(
                (r) => `
                <article class="card">
                  <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
                    ${renderStatusBadge(r.status)}
                    <span class="escalate-flag">Eskalasi Admin</span>
                  </div>
                  <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.id)} &middot; ${esc(r.title)}</h3>
                  <p style="font-size:0.85rem; margin-bottom:12px;">Ditugaskan ke: ${esc(r.assignedTo)} &middot; Pengalihan: ${r.transferCount || 0}/2</p>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${r.status === "diterima" ? `<button type="button" class="btn btn-primary btn-sm" data-a-verify="${esc(r.id)}">Verifikasi</button>` : ""}
                    <button type="button" class="btn btn-outline btn-sm" data-a-resolve-esc="${esc(r.id)}">Tandai Tertangani</button>
                    <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Detail</a>
                  </div>
                </article>
              `
              )
              .join("")}</div>`;
      body.querySelectorAll("[data-a-verify]").forEach((b) => b.addEventListener("click", () => actionVerifyReport(b.getAttribute("data-a-verify"))));
      body.querySelectorAll("[data-a-resolve-esc]").forEach((b) =>
        b.addEventListener("click", () => {
          const r = findReport(b.getAttribute("data-a-resolve-esc"));
          if (!r) return;
          r.isOverdue = false;
          r.escalatedToAdmin = false;
          addAudit(`Admin menyelesaikan eskalasi ${r.id}.`);
          saveState();
          showToast(`Eskalasi ${r.id} ditandai tertangani.`);
          renderAdminWorkspace(host, u);
        })
      );
    } else if (activeTab === "banding") {
      body.innerHTML =
        appeals.length === 0
          ? `<div class="empty-state"><h3>Belum ada pengajuan banding</h3><p>Jika warga mengajukan banding 1x pada laporan Ditolak (contoh: CVR-008), antrean muncul di sini.</p></div>`
          : `<div style="display:flex; flex-direction:column; gap:12px;">${appeals
              .map(
                (r) => `
                <article class="card">
                  <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.id)} &middot; ${esc(r.title)}</h3>
                  <p style="font-size:0.85rem; margin-bottom:6px;"><strong>Alasan Penolakan Awal:</strong> ${esc(r.rejectReason)}</p>
                  <p style="font-size:0.85rem; margin-bottom:12px;"><strong>Alasan Banding Warga:</strong> ${esc(r.appealReason)}</p>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-teal btn-sm" data-app-ok="${esc(r.id)}">Terima Banding (Kembali ke Diterima)</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-app-no="${esc(r.id)}">Tolak Banding (Final)</button>
                  </div>
                </article>
              `
              )
              .join("")}</div>`;
      body.querySelectorAll("[data-app-ok]").forEach((b) => b.addEventListener("click", () => actionReviewAppeal(b.getAttribute("data-app-ok"), true)));
      body.querySelectorAll("[data-app-no]").forEach((b) => b.addEventListener("click", () => actionReviewAppeal(b.getAttribute("data-app-no"), false)));
    } else if (activeTab === "duplikat") {
      body.innerHTML =
        merged.length === 0
          ? `<div class="empty-state"><h3>Tidak ada laporan berstatus Digabung</h3></div>`
          : `<div class="grid-cards">${merged
              .map(
                (r) => `
                <article class="card">
                  <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
                    ${renderStatusBadge(r.status)}
                    <span class="tag-subtle">Induk: ${esc(r.mergedInto)}</span>
                  </div>
                  <h3 style="font-size:1rem; margin-bottom:6px;">${esc(r.id)} &middot; ${esc(r.title)}</h3>
                  <p style="font-size:0.85rem; margin-bottom:12px;">Status sebelumnya: ${esc(r.previousStatus || "diterima")}</p>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-outline btn-sm" data-a-unmerge="${esc(r.id)}">Pisahkan (Batalkan Gabung)</button>
                    <a href="#laporan/${esc(r.id)}" class="btn btn-ghost btn-sm">Detail</a>
                  </div>
                </article>
              `
              )
              .join("")}</div>`;
      body.querySelectorAll("[data-a-unmerge]").forEach((b) => b.addEventListener("click", () => actionUnmergeReport(b.getAttribute("data-a-unmerge"))));
    } else if (activeTab === "musyawarah") {
      body.innerHTML =
        flaggedTopics.length === 0
          ? `<div class="empty-state"><h3>Tidak ada topik musyawarah yang dilaporkan</h3><p>Topik warga tayang langsung dan hanya masuk ke sini jika dilaporkan warga lain.</p></div>`
          : `<div style="display:flex; flex-direction:column; gap:12px;">${flaggedTopics
              .map(
                (d) => `
                <article class="card">
                  <h3 style="font-size:1rem; margin-bottom:6px;">${esc(d.title)}</h3>
                  <p style="font-size:0.875rem; margin-bottom:12px;">${esc(d.body)}</p>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-outline btn-sm" data-mod-keep="${esc(d.id)}">Pertahankan Tayang</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-mod-hide="${esc(d.id)}">Sembunyikan Topik</button>
                  </div>
                </article>
              `
              )
              .join("")}</div>`;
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
          showToast("Topik disembunyikan dari publik.");
          renderAdminWorkspace(host, u);
        })
      );
    } else if (activeTab === "rbac") {
      body.innerHTML = `
        <div class="rbac-table-wrap">
          <table class="rbac-table">
            <thead>
              <tr>
                <th>Kewenangan Sistem</th>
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
        <p class="field-hint" style="margin-top:8px;">*Komunitas Lapangan hanya boleh menutup Tuntas laporan yang ditugaskan kepadanya, dan dilarang menutup laporan yang diverifikasi sendiri (Pemisahan Peran).</p>
      `;
    } else {
      body.innerHTML = `<div class="card"><ol class="timeline">${state.auditLog
        .map(
          (item) => `
          <li class="timeline-item">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div style="font-size:0.85rem;"><strong>${esc(item.actor)}</strong> &middot; <span class="tag-subtle tabular">${esc(item.at)}</span></div>
            <p style="font-size:0.875rem;">${esc(item.action)}</p>
          </li>
        `
        )
        .join("")}</ol></div>`;
    }
  }

  /* ---------- Global Bindings & Boot ---------- */
  const roleTrigger = document.getElementById("role-trigger-btn");
  if (roleTrigger) {
    roleTrigger.addEventListener("click", () => {
      window.location.hash = "#akun";
    });
  }

  const globalSearchBtn = document.getElementById("global-search-btn");
  if (globalSearchBtn) {
    globalSearchBtn.addEventListener("click", openGlobalSearchModal);
  }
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
    });
  }
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("DOMContentLoaded", () => {
    if (!window.location.hash) window.location.hash = "#dashboard";
    renderRoute();
  });
})();
