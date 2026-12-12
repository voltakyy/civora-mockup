"use strict";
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

  function renderUrgencyBadge(urgencyKey, withPrefix = false) {
    const key = urgencyKey === "kritis" ? "kritis" : urgencyKey === "tinggi" ? "tinggi" : "normal";
    const meta = (DATA.URGENCY_META && DATA.URGENCY_META[key]) || { label: "Normal", badgeClass: "badge-urgency-normal" };
    const text = withPrefix ? `Urgensi: ${meta.label}` : meta.label;
    return `<span class="badge ${meta.badgeClass}"><span class="urgency-dot" aria-hidden="true"></span>${esc(text)}</span>`;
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

  /* ---------- Authenticated & RBAC Action Guard ---------- */
  function requireLoginOrRun(actionLabel, callback, requiredCap) {
    if (!isAuthenticated()) {
      ui.returnHash = window.location.hash && window.location.hash !== "#" ? window.location.hash : "#dashboard";
      ui.authNotice = `Silakan masuk (Email, Kata Sandi & verifikasi OTP) untuk ${actionLabel}.`;
      showToast(`Masuk terlebih dahulu untuk ${actionLabel}.`, "info");
      navigate("#masuk");
      return false;
    }
    const u = getUser();
    if (requiredCap && !canRole(u.role, requiredCap)) {
      showToast(`Peran ${u.shortRole} tidak memiliki kewenangan untuk ${actionLabel} (aturan pemisahan peran CIVORA).`, "warning");
      return false;
    }
    if (typeof callback === "function") callback();
    return true;
  }

  function requireCapOrRun(actionLabel, requiredCap, callback) {
    return requireLoginOrRun(actionLabel, callback, requiredCap);
  }

  /* ---------- Clean Confirmation Dialog Helper (Non-Slop, Institutional) ---------- */
  function openConfirmDialog({
    title,
    subtitle = "",
    message = "",
    details = [],
    confirmLabel = "Lanjutkan",
    cancelLabel = "Batal",
    tone = "primary", // "primary" | "teal" | "danger"
    onConfirm
  }) {
    const btnClass =
      tone === "danger"
        ? "btn-danger-outline"
        : tone === "teal"
        ? "btn-teal"
        : "btn-primary";

    const detailsHtml = Array.isArray(details) && details.length > 0
      ? `<dl class="confirm-meta">
          ${details
            .map(
              (item) => `
              <div class="confirm-meta-row">
                <dt>${esc(item.label)}</dt>
                <dd>${esc(item.value)}</dd>
              </div>`
            )
            .join("")}
        </dl>`
      : "";

    openModal(
      title,
      subtitle,
      `
        <div class="confirm-body">
          ${message ? `<p class="confirm-msg">${esc(message)}</p>` : ""}
          ${detailsHtml}
          <div class="confirm-actions">
            <button type="button" class="btn btn-outline" id="confirm-cancel-btn">${esc(cancelLabel)}</button>
            <button type="button" class="btn ${btnClass}" id="confirm-ok-btn">${esc(confirmLabel)}</button>
          </div>
        </div>
      `,
      (root) => {
        const cancelBtn = root.querySelector("#confirm-cancel-btn");
        const okBtn = root.querySelector("#confirm-ok-btn");
        cancelBtn.addEventListener("click", closeModal);
        okBtn.addEventListener("click", () => {
          closeModal();
          if (typeof onConfirm === "function") onConfirm();
        });
        cancelBtn.focus();
      }
    );
  }

  /* ---------- 8-Status Workflow & Role SoD Engine ---------- */
