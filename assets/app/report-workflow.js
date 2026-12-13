"use strict";
  function findReport(id) {
    return state.reports.find((r) => r.id === id);
  }

  /* ========================================================================
     CENTRAL TRANSITION ENGINE (Lampiran B — schemaVersion 9)
     Single source of truth for report status changes, SoD invariants,
     append-only timeline/audit, and per-userId notifications.
     Pages must NOT mutate report.status directly.
     ======================================================================== */
  function transitionReport(report, event, actor, payload = {}) {
    if (!report) return { ok: false, error: "Laporan tidak ditemukan." };
    const u = actor || getUser();
    const role = u.role || "guest";
    const fromKey = toStatusKey(report.status);
    const t = nowLabel();
    const tIso = nowIsoUtc();

    const fail = (error) => ({ ok: false, error });

    const appendTimeline = (toKey, note, photoIds = []) => {
      report.timeline = report.timeline || [];
      report.timeline.push({
        id: "tl-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
        at: t,
        atIso: tIso,
        actorId: u.id || "system",
        actorRole: role,
        actor: `${u.name || "Sistem"} (${u.shortRole || role})`,
        event,
        fromStatus: toCanonicalStatus(fromKey),
        toStatus: toCanonicalStatus(toKey),
        status: toKey,
        note,
        photoIds
      });
    };

    const notifyTargets = (text, link, tab, extraIds = []) => {
      const ids = new Set();
      if (report.reporterId) ids.add(report.reporterId);
      extraIds.forEach((id) => { if (id) ids.add(id); });
      if (ids.size === 0) ids.add("warga-1");
      addNotification(text, link || `#laporan/${report.id}`, tab || null, Array.from(ids));
    };

    const beforeStatus = toCanonicalStatus(fromKey);

    switch (event) {
      case "verified": {
        if (fromKey !== "diterima") return fail(`Transisi ilegal: tidak dapat memverifikasi laporan berstatus ${beforeStatus}.`);
        if (!canPerform(u, "verify_report", { report })) return fail("Peran tidak memiliki izin verifikasi laporan.");
        if (!payload.assignedTo) return fail("Penanggung jawab dinas/komunitas wajib dipilih.");
        if (!payload.note || !payload.note.trim()) return fail("Catatan pemeriksaan lapangan wajib diisi.");
        report.status = "diverifikasi";
        report.assignedType = payload.assignedTo === "Komunitas Lapangan" ? "komunitas" : "dinas";
        report.assignedTo = payload.assignedTo;
        report.assignedDinas = payload.assignedTo;
        report.verifiedBy = u.id;
        report.verifierId = u.id;
        report.isOverdue = false;
        report.updatedAt = t;
        appendTimeline("diverifikasi", `${payload.note.trim()} Ditugaskan ke ${payload.assignedTo}.`);
        addAudit(`Memverifikasi ${report.id} dan meneruskan ke ${payload.assignedTo}.`, {
          entityType: "report", entityId: report.id, before: beforeStatus, after: "Diverifikasi", note: payload.note.trim()
        });
        notifyTargets(
          `Laporan ${report.id} telah Diverifikasi dan diteruskan ke ${payload.assignedTo}.`,
          `#laporan/${report.id}`,
          null,
          [payload.assignedTo === "Komunitas Lapangan" ? "komunitas-1" : "petugas-1"]
        );
        break;
      }

      case "unverified": {
        if (fromKey !== "diverifikasi") return fail(`Transisi ilegal: batal verifikasi hanya untuk status Diverifikasi.`);
        if (role !== "admin") return fail("Hanya Admin yang dapat membatalkan verifikasi.");
        if (!payload.note || !payload.note.trim()) return fail("Alasan pembatalan wajib diisi.");
        report.status = "diterima";
        report.verifiedBy = null;
        report.verifierId = null;
        report.updatedAt = t;
        appendTimeline("diterima", `Verifikasi dibatalkan Admin: ${payload.note.trim()}`);
        addAudit(`Membatalkan verifikasi ${report.id}.`, {
          entityType: "report", entityId: report.id, before: beforeStatus, after: "Diterima", note: payload.note.trim()
        });
        notifyTargets(`Verifikasi laporan ${report.id} dibatalkan Admin dan kembali ke Diterima.`, `#laporan/${report.id}`);
        break;
      }

      case "in_progress": {
        if (fromKey !== "diverifikasi" && fromKey !== "dialihkan") {
          return fail(`Transisi ilegal: tindak lanjut hanya dari status Diverifikasi atau Dialihkan.`);
        }
        if (!canPerform(u, "transfer_report", { report }) && !(role === "komunitas" && report.assignedTo === "Komunitas Lapangan")) {
          return fail("Peran tidak memiliki izin memulai tindak lanjut laporan ini.");
        }
        report.status = "ditindaklanjuti";
        report.isOverdue = false;
        report.updatedAt = t;
        const note = (payload.note && payload.note.trim()) || `Tugas diterima oleh ${report.assignedTo} untuk penanganan di lapangan.`;
        appendTimeline("ditindaklanjuti", note);
        addAudit(`Memulai tindak lanjut ${report.id}.`, {
          entityType: "report", entityId: report.id, before: beforeStatus, after: "Ditindaklanjuti", note
        });
        notifyTargets(`Laporan ${report.id} sedang Ditindaklanjuti oleh ${report.assignedTo}.`, `#laporan/${report.id}`);
        break;
      }

      case "transferred": {
        if (fromKey !== "diverifikasi" && fromKey !== "ditindaklanjuti" && fromKey !== "dialihkan") {
          return fail(`Transisi ilegal: laporan berstatus ${beforeStatus} tidak dapat dialihkan.`);
        }
        if (!canPerform(u, "transfer_report", { report })) {
          return fail("Peran tidak memiliki izin mengalihkan dinas.");
        }
        if (!payload.target || payload.target === report.assignedTo) {
          return fail("Dinas tujuan harus berbeda dari dinas saat ini.");
        }
        if (!payload.reason || !payload.reason.trim()) {
          return fail("Alasan pengalihan wajib diisi.");
        }
        const nextCount = (report.transferCount || 0) + 1;
        report.transferCount = nextCount;
        report.transferHistory = report.transferHistory || [];
        report.transferHistory.push({ from: report.assignedTo, to: payload.target, at: tIso, reason: payload.reason.trim() });
        report.updatedAt = t;
        // Lampiran B: Dialihkan is a real visible status meaning "waiting to be accepted by destination agency"
        report.status = "dialihkan";
        report.assignedTo = payload.target;
        report.assignedDinas = payload.target;
        report.assignedType = payload.target === "Komunitas Lapangan" ? "komunitas" : "dinas";
        if (nextCount >= 3) {
          report.escalatedToAdmin = true;
          report.escalationReason = "transfer_limit";
          appendTimeline("dialihkan", `Pengalihan ke-${nextCount} menuju ${payload.target}. Batas pengalihan terlewati sehingga dieskalasi ke Admin. Alasan: ${payload.reason.trim()}`);
          addAudit(`Eskalasi otomatis ${report.id} ke Admin (batas pengalihan terlewati).`, {
            entityType: "report", entityId: report.id, before: beforeStatus, after: "Dialihkan", note: payload.reason.trim()
          });
          notifyTargets(
            `Laporan ${report.id} dieskalasi otomatis ke Admin karena batas pengalihan tercapai.`,
            `#laporan/${report.id}`,
            null,
            ["admin-1"]
          );
        } else {
          appendTimeline("dialihkan", `Dialihkan ke ${payload.target} (ke-${nextCount}/2) — menunggu penerimaan dinas tujuan. Alasan: ${payload.reason.trim()}`);
          addAudit(`Mengalihkan ${report.id} ke ${payload.target} (ke-${nextCount}).`, {
            entityType: "report", entityId: report.id, before: beforeStatus, after: "Dialihkan", note: payload.reason.trim()
          });
          notifyTargets(
            `Laporan ${report.id} dialihkan ke ${payload.target} (menunggu diterima dinas tujuan).`,
            `#laporan/${report.id}`,
            null,
            [payload.target === "Komunitas Lapangan" ? "komunitas-1" : "petugas-1"]
          );
        }
        break;
      }

      case "closed": {
        if (fromKey !== "ditindaklanjuti" && fromKey !== "diverifikasi") {
          return fail(`Transisi ilegal: laporan berstatus ${beforeStatus} tidak dapat langsung ditutup Tuntas.`);
        }
        if (role === "admin") {
          return fail("Invarian Keamanan: Admin tidak diperbolehkan menutup laporan sebagai Tuntas.");
        }
        const verifier = report.verifiedBy || report.verifierId || null;
        if (verifier && u.id && verifier === u.id) {
          return fail("Aturan Pemisahan Peran (SoD): Anda memverifikasi laporan ini sehingga tidak boleh menutupnya Tuntas sendiri.");
        }
        if (!canPerform(u, "close_report", { report })) {
          return fail("Peran aktif tidak memiliki izin menutup laporan ini sebagai Tuntas.");
        }
        if (!payload.afterPhoto) return fail("Wajib melampirkan minimal 1 foto bukti kondisi sesudah penanganan.");
        if (!payload.note || !payload.note.trim()) return fail("Catatan penyelesaian wajib diisi.");
        report.status = "tuntas";
        report.closedBy = u.id;
        report.closerId = u.id;
        report.closedAt = tIso;
        report.closeNote = payload.note.trim();
        report.afterPhoto = payload.afterPhoto;
        report.isOverdue = false;
        report.escalatedToAdmin = false;
        report.disputeWindowLabel = "[BATAS SANGGAH]";
        report.updatedAt = t;
        appendTimeline("tuntas", `${payload.note.trim()} (Foto bukti terbuka telah diunggah.)`);
        addAudit(`Menutup ${report.id} sebagai Tuntas disertai foto bukti.`, {
          entityType: "report", entityId: report.id, before: beforeStatus, after: "Tuntas", note: payload.note.trim()
        });
        notifyTargets(`Laporan ${report.id} ditandai Tuntas. Periksa bukti foto di detail laporan.`, `#laporan/${report.id}`);
        break;
      }

      case "reopened": {
        if (fromKey !== "tuntas") return fail(`Transisi ilegal: sanggahan hanya berlaku untuk laporan berstatus Tuntas.`);
        if (!payload.disputePhoto || !payload.reason || !payload.reason.trim()) {
          return fail("Foto kondisi terbaru dan alasan sanggahan wajib diisi.");
        }
        report.reopenCount = (report.reopenCount || 0) + 1;
        report.updatedAt = t;
        appendTimeline("dibuka_kembali", `Sanggahan warga #${report.reopenCount} dalam ${report.disputeWindowLabel || "[BATAS SANGGAH]"}: ${payload.reason.trim()}`);
        report.status = "diverifikasi";
        if (report.reopenCount >= 2) {
          report.escalatedToAdmin = true;
          report.escalationReason = "reopen_repeat";
          appendTimeline("diverifikasi", `Kembali ke Diverifikasi pada antrean ${report.assignedTo} dan dieskalasi ke Admin (sanggahan berulang #${report.reopenCount}).`);
        } else {
          appendTimeline("diverifikasi", `Otomatis kembali ke status Diverifikasi pada antrean ${report.assignedTo} untuk tindak lanjut ulang.`);
        }
        addAudit(`Sanggahan warga membuka kembali ${report.id} ke status Diverifikasi (#${report.reopenCount}).`, {
          entityType: "report", entityId: report.id, before: "Tuntas", after: "Diverifikasi", note: payload.reason.trim()
        });
        notifyTargets(
          `Sanggahan warga diterima: ${report.id} Dibuka Kembali ke antrean ${report.assignedTo}.`,
          `#laporan/${report.id}`,
          null,
          report.reopenCount >= 2 ? ["admin-1", "petugas-1"] : ["petugas-1"]
        );
        break;
      }

      case "rejected": {
        if (fromKey !== "diterima") return fail(`Transisi ilegal: penolakan hanya berlaku untuk status Diterima.`);
        if (role !== "admin") return fail("Hanya Admin yang dapat menolak laporan.");
        if (!payload.reason || !payload.reason.trim()) return fail("Alasan penolakan wajib ditulis.");
        report.status = "ditolak";
        report.rejectReason = payload.reason.trim();
        report.appealUsed = false;
        report.appealStatus = "none";
        report.isOverdue = false;
        report.escalatedToAdmin = false;
        report.updatedAt = t;
        appendTimeline("ditolak", `Ditolak: ${payload.reason.trim()} (Pelapor dapat mengajukan banding 1x.)`);
        addAudit(`Menolak ${report.id} dengan alasan tertulis.`, {
          entityType: "report", entityId: report.id, before: beforeStatus, after: "Ditolak", note: payload.reason.trim()
        });
        notifyTargets(`Laporan ${report.id} ditandai Ditolak. Anda dapat mengajukan banding 1x melalui detail laporan.`, `#laporan/${report.id}`);
        break;
      }

      case "appeal_filed": {
        if (fromKey !== "ditolak" || report.appealUsed || report.appealStatus !== "none") {
          return fail("Banding tidak dapat diajukan (status bukan Ditolak atau sudah digunakan 1x).");
        }
        if (!payload.reason || !payload.reason.trim()) return fail("Alasan banding wajib diisi.");
        report.appealUsed = true;
        report.appealStatus = "pending";
        report.appealReason = payload.reason.trim();
        report.updatedAt = t;
        appendTimeline("ditolak", `Mengajukan banding 1x ke Admin: ${payload.reason.trim()}`);
        addAudit(`Pelapor mengajukan banding 1x untuk ${report.id}.`, {
          entityType: "report", entityId: report.id, before: "Ditolak", after: "Ditolak (banding pending)", note: payload.reason.trim()
        });
        notifyTargets(`Banding 1x untuk ${report.id} telah dikirim ke antrean tinjauan Admin.`, `#laporan/${report.id}`, null, ["admin-1"]);
        break;
      }

      case "appeal_accepted":
      case "appeal_rejected": {
        if (role !== "admin") return fail("Hanya Admin yang dapat memutuskan banding.");
        if (fromKey !== "ditolak" || report.appealStatus !== "pending") {
          return fail("Laporan tidak sedang dalam antrean banding pending.");
        }
        if (!payload.note || !payload.note.trim()) return fail("Catatan keputusan banding wajib diisi.");
        report.updatedAt = t;
        if (event === "appeal_accepted") {
          report.status = "diverifikasi";
          report.appealStatus = "approved";
          report.rejectReason = null;
          appendTimeline("diverifikasi", `Banding diterima Admin: ${payload.note.trim()} Status kembali ke Diverifikasi.`);
          addAudit(`Menerima banding ${report.id}: ${payload.note.trim()}`, {
            entityType: "report", entityId: report.id, before: "Ditolak", after: "Diverifikasi", note: payload.note.trim()
          });
          notifyTargets(`Banding laporan ${report.id} diterima Admin. Status kembali ke Diverifikasi.`, `#laporan/${report.id}`);
        } else {
          report.appealStatus = "rejected";
          appendTimeline("ditolak", `Banding ditolak Admin (final): ${payload.note.trim()}`);
          addAudit(`Menolak banding ${report.id} (final): ${payload.note.trim()}`, {
            entityType: "report", entityId: report.id, before: "Ditolak", after: "Ditolak (final)", note: payload.note.trim()
          });
          notifyTargets(`Banding laporan ${report.id} ditolak secara final oleh Admin.`, `#laporan/${report.id}`);
        }
        break;
      }

      case "merged": {
        if (fromKey !== "diterima" && fromKey !== "diverifikasi") {
          return fail(`Transisi ilegal: hanya laporan Diterima/Diverifikasi yang dapat digabung.`);
        }
        if (!canPerform(u, "merge_duplicate", { report })) return fail("Peran tidak memiliki izin menggabungkan duplikat.");
        if (!payload.parentId) return fail("Laporan induk wajib dipilih.");
        if (!payload.reason || !payload.reason.trim()) return fail("Alasan penggabungan wajib diisi.");
        report.prevStatusBeforeMerge = toCanonicalStatus(fromKey);
        report.previousStatus = fromKey;
        report.status = "digabung";
        report.duplicateOf = payload.parentId;
        report.mergedInto = payload.parentId;
        report.updatedAt = t;
        appendTimeline("digabung", `Digabung ke laporan induk ${payload.parentId}. Alasan: ${payload.reason.trim()}`);
        addAudit(`${u.shortRole} menggabungkan ${report.id} ke laporan induk ${payload.parentId}. Alasan: ${payload.reason.trim()}`, {
          entityType: "report", entityId: report.id, before: beforeStatus, after: "Digabung", note: payload.reason.trim()
        });
        notifyTargets(`Laporan ${report.id} digabung ke laporan induk ${payload.parentId}.`, `#laporan/${payload.parentId}`);
        break;
      }

      case "unmerged": {
        if (role !== "admin") return fail("Hanya Admin yang dapat memisahkan laporan Digabung.");
        if (fromKey !== "digabung") return fail("Laporan ini tidak berstatus Digabung.");
        if (!payload.reason || !payload.reason.trim()) return fail("Alasan pemisahan wajib diisi.");
        const restoredKey = report.previousStatus || toStatusKey(report.prevStatusBeforeMerge || "diterima");
        const oldParent = report.mergedInto || report.duplicateOf;
        report.status = restoredKey;
        report.duplicateOf = null;
        report.mergedInto = null;
        report.previousStatus = null;
        report.prevStatusBeforeMerge = null;
        report.updatedAt = t;
        appendTimeline(restoredKey, `Dipisahkan dari ${oldParent || "-"} oleh Admin (${payload.reason.trim()}). Status kembali ke ${DATA.STATUS_META[restoredKey].label}.`);
        addAudit(`Memisahkan ${report.id} dari ${oldParent} (kembali ke ${restoredKey}). Alasan: ${payload.reason.trim()}`, {
          entityType: "report", entityId: report.id, before: "Digabung", after: toCanonicalStatus(restoredKey), note: payload.reason.trim()
        });
        notifyTargets(`Laporan ${report.id} dipisahkan dari induk ${oldParent || "-"} dan kembali ke ${DATA.STATUS_META[restoredKey].label}.`, `#laporan/${report.id}`);
        break;
      }

      default:
        return fail(`Event transisi tidak dikenal: ${event}`);
    }

    saveState();
    if (typeof updateChrome === "function") updateChrome();
    return { ok: true, report };
  }

  function actionVerifyReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || !canRoleByRbac(u.role, "verify_report")) {
      showToast("Peran aktif tidak memiliki izin verifikasi laporan (lihat Matriks RBAC).");
      return;
    }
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
          const res = transitionReport(r, "verified", u, { assignedTo: agency, note });
          if (!res.ok) {
            err.textContent = res.error;
            err.hidden = false;
            return;
          }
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
          const res = transitionReport(r, "unverified", u, { note });
          if (!res.ok) {
            const err = root.querySelector("#unv-err");
            err.textContent = res.error;
            err.hidden = false;
            return;
          }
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
    if (!r || !canRoleByRbac(u.role, "followup_transfer")) {
      showToast("Peran aktif tidak memiliki izin menindaklanjuti laporan (lihat Matriks RBAC).");
      return;
    }
    openConfirmModal({
      title: `Mulai Tindak Lanjut ${r.id}?`,
      subtitle: `${r.assignedTo} · ${r.district}`,
      message: "Status laporan akan berubah menjadi Ditindaklanjuti dan notifikasi publik akan dikirim ke pelapor serta warga pemantau.",
      detailLabel: r.id,
      detailText: r.title,
      confirmLabel: "Ya, Mulai Tindaklanjuti",
      confirmClass: "btn-primary",
      onConfirm: () => {
        const res = transitionReport(r, "in_progress", u, {});
        if (!res.ok) { showToast(res.error); return; }
        showToast(`Laporan ${r.id} berstatus Ditindaklanjuti.`);
        renderRoute();
      }
    });
  }

  function actionTransferReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || !canRoleByRbac(u.role, "followup_transfer")) {
      showToast("Peran aktif tidak memiliki izin mengalihkan dinas (lihat Matriks RBAC).");
      return;
    }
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
          const res = transitionReport(r, "transferred", u, { target, reason });
          if (!res.ok) {
            const err = root.querySelector("#tr-err");
            err.textContent = res.error;
            err.hidden = false;
            return;
          }
          closeModal();
          showToast(r.escalatedToAdmin ? `Batas pengalihan tercapai. ${r.id} dieskalasi ke Admin.` : `${r.id} dialihkan ke ${target} (menunggu diterima dinas tujuan).`);
          renderRoute();
        });
      }
    );
  }

  function canCloseReport(r, u) {
    if (!r) return { ok: false, reason: "Laporan tidak ditemukan." };
    const stKey = toStatusKey(r.status);
    if (stKey !== "diverifikasi" && stKey !== "ditindaklanjuti") {
      return { ok: false, reason: "Status laporan saat ini tidak dapat ditutup Tuntas." };
    }
    if (u.role === "admin") {
      return { ok: false, reason: "Invarian Keamanan: Admin tidak diperbolehkan menutup laporan sebagai Tuntas." };
    }
    const verifier = r.verifiedBy || r.verifierId || null;
    if (u.id && verifier && verifier === u.id) {
      return { ok: false, reason: "Aturan Pemisahan Peran (SoD): Anda memverifikasi laporan ini sehingga tidak diperbolehkan menutupnya sendiri." };
    }
    if (!canPerform(u, "close_report", { report: r })) {
      return { ok: false, reason: u.role === "petugas" ? `Laporan ini ditugaskan ke ${r.assignedTo}, bukan ${u.agency}.` : "Peran aktif tidak memiliki izin menutup Tuntas." };
    }
    return { ok: true };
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
          const res = transitionReport(r, "closed", u, { afterPhoto: uploadedDataUrl, note });
          if (!res.ok) {
            errEl.textContent = res.error;
            errEl.hidden = false;
            return;
          }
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
            const res = transitionReport(r, "reopened", getUser(), { disputePhoto, reason });
            if (!res.ok) {
              errEl.textContent = res.error;
              errEl.hidden = false;
              return;
            }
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
          const res = transitionReport(r, "rejected", u, { reason });
          if (!res.ok) {
            const err = root.querySelector("#rej-err");
            err.textContent = res.error;
            err.hidden = false;
            return;
          }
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
            const res = transitionReport(r, "appeal_filed", getUser(), { reason });
            if (!res.ok) {
              const err = root.querySelector("#app-err");
              err.textContent = res.error;
              err.hidden = false;
              return;
            }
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
    openConfirmModal({
      title: approve ? `Terima Banding ${r.id}?` : `Tolak Banding ${r.id} (Final)?`,
      subtitle: approve
        ? "Status laporan akan dikembalikan ke Diterima untuk diperiksa ulang."
        : "Keputusan penolakan banding bersifat FINAL dan tidak dapat diajukan ulang oleh pelapor.",
      detailLabel: r.id,
      detailText: r.title,
      confirmLabel: approve ? "Ya, Terima Banding" : "Ya, Tolak Banding (Final)",
      confirmClass: approve ? "btn-teal" : "btn-danger-solid",
      requireReason: true,
      reasonLabel: approve ? "Catatan Penerimaan Banding (Wajib)" : "Alasan Penolakan Final (Wajib)",
      reasonPlaceholder: approve
        ? "Contoh: Setelah peninjauan ulang, lokasi termasuk fasilitas umum."
        : "Contoh: Lokasi terkonfirmasi properti pribadi sesuai bukti lapangan.",
      onConfirm: (note) => {
        const res = transitionReport(r, approve ? "appeal_accepted" : "appeal_rejected", u, { note });
        if (!res.ok) { showToast(res.error); return; }
        showToast(approve ? `Banding ${r.id} diterima.` : `Banding ${r.id} ditolak.`);
        renderRoute();
      }
    });
  }

  function getMergeCandidates(r, u) {
    const base = state.reports.filter((x) => x.id !== r.id && x.status !== "digabung" && x.status !== "ditolak");
    if (u.role === "petugas") {
      // Opsi B: Petugas may only merge within the exact same agency & district
      return base.filter((x) => x.assignedTo === u.agency && x.district === r.district);
    }
    return base;
  }

  function actionMergeReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || !canRoleByRbac(u.role, "merge_duplicate")) {
      showToast("Peran aktif tidak memiliki izin menggabungkan duplikat (lihat Matriks RBAC).");
      return;
    }
    if (u.role === "petugas" && r.assignedTo !== u.agency) {
      showToast(`Petugas hanya dapat menggabungkan laporan milik ${u.agency}.`, "warning");
      return;
    }
    const candidates = getMergeCandidates(r, u);
    if (candidates.length === 0) {
      showToast(
        u.role === "petugas"
          ? `Tidak ada laporan lain di ${u.agency} · ${r.district} yang dapat dijadikan induk.`
          : "Tidak ada kandidat laporan induk yang tersedia.",
        "info"
      );
      return;
    }
    openModal(
      `Gabungkan Laporan Duplikat (${r.id})`,
      u.role === "petugas"
        ? `Opsi B: Petugas hanya dapat menggabungkan laporan di dinas & kecamatan yang sama (${u.agency} · ${r.district}). Admin dapat memisahkan kembali.`
        : "Pilih laporan induk pada lokasi dan masalah yang sama. Admin dapat memisahkan kembali bila keliru.",
      `
        <form id="merge-form" class="field" style="gap: 14px;" novalidate>
          <div class="field">
            <label class="field-label" for="merge-parent">Laporan Induk</label>
            <select class="select" id="merge-parent" autofocus>
              ${candidates.map((c) => `<option value="${esc(c.id)}">${esc(c.id)} - ${esc(c.title.slice(0, 56))}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="merge-reason">Alasan Penggabungan (Wajib)</label>
            <textarea class="textarea" id="merge-reason" required placeholder="Contoh: Lokasi dan objek kerusakan sama setelah dicek di lapangan."></textarea>
            <span class="field-error" id="merge-err" hidden></span>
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
          const reason = root.querySelector("#merge-reason").value.trim();
          const err = root.querySelector("#merge-err");
          if (!reason) {
            err.textContent = "Tuliskan alasan penggabungan agar tercatat pada jejak audit.";
            err.hidden = false;
            return;
          }
          const res = transitionReport(r, "merged", u, { parentId, reason });
          if (!res.ok) {
            err.textContent = res.error;
            err.hidden = false;
            return;
          }
          closeModal();
          showToast(`${r.id} digabung ke ${parentId}.`, "success");
          renderRoute();
        });
      }
    );
  }

  function actionUnmergeReport(reportId) {
    const r = findReport(reportId);
    const u = getUser();
    if (!r || !canRoleByRbac(u.role, "unmerge_duplicate") || r.status !== "digabung") return;
    const restored = r.previousStatus || "diterima";
    const oldParent = r.mergedInto;
    openConfirmModal({
      title: `Pisahkan Laporan ${r.id}?`,
      subtitle: `Laporan akan dipisahkan dari induk ${oldParent || "-"} dan dikembalikan ke status ${DATA.STATUS_META[restored].label}.`,
      detailLabel: r.id,
      detailText: r.title,
      confirmLabel: "Ya, Pisahkan Laporan",
      confirmClass: "btn-primary",
      requireReason: true,
      reasonLabel: "Alasan Pemisahan (Wajib)",
      reasonPlaceholder: "Contoh: Lokasi berbeda setelah dicek ulang pada peta.",
      onConfirm: (reason) => {
        const res = transitionReport(r, "unmerged", u, { reason });
        if (!res.ok) { showToast(res.error); return; }
        showToast(`${r.id} dipisahkan dan kembali ke ${DATA.STATUS_META[toStatusKey(r.status)].label}.`);
        renderRoute();
      }
    });
  }

  /* ---------- Leaflet Map & Category Pin Factory ---------- */
