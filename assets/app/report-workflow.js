"use strict";
  function findReport(id) {
    return state.reports.find((r) => r.id === id);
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
          updateChrome();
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
          addNotification(`Verifikasi laporan ${r.id} dibatalkan Admin dan dikembalikan ke Diterima.`, `#laporan/${r.id}`);
          saveState();
          updateChrome();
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
        updateChrome();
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
            addNotification(`Laporan ${r.id} dieskalasi otomatis ke Admin karena batas pengalihan 2x tercapai.`, `#laporan/${r.id}`);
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
            addNotification(`Laporan ${r.id} dialihkan ke ${target} (pengalihan ke-${nextCount}/2).`, `#laporan/${r.id}`);
            showToast(`${r.id} dialihkan ke ${target}.`);
          }
          saveState();
          updateChrome();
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
    if (!canRoleByRbac(u.role, "close_tuntas")) {
      return { ok: false, reason: "Peran aktif tidak memiliki izin menutup Tuntas sesuai Matriks RBAC." };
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
          updateChrome();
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
            addNotification(`Sanggahan warga diterima: ${r.id} Dibuka Kembali ke antrean ${r.assignedTo}.`, `#laporan/${r.id}`);
            saveState();
            updateChrome();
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
          addNotification(`Laporan ${r.id} ditandai Ditolak. Anda dapat mengajukan banding 1x melalui detail laporan.`, `#laporan/${r.id}`);
          saveState();
          updateChrome();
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
            addNotification(`Banding 1x untuk ${r.id} telah dikirim ke antrean tinjauan Admin.`, `#laporan/${r.id}`);
            saveState();
            updateChrome();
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
        r.updatedAt = nowLabel();
        if (approve) {
          r.status = "diterima";
          r.appealStatus = "approved";
          r.rejectReason = null;
          r.timeline.push({
            at: r.updatedAt,
            status: "diterima",
            actor: u.name,
            note: `Banding diterima Admin: ${note} Status kembali ke Diterima.`
          });
          addAudit(`Menerima banding ${r.id}: ${note}`);
          addNotification(`Banding laporan ${r.id} diterima Admin. Status kembali ke Diterima.`, `#laporan/${r.id}`);
          showToast(`Banding ${r.id} diterima.`);
        } else {
          r.appealStatus = "rejected";
          r.timeline.push({
            at: r.updatedAt,
            status: "ditolak",
            actor: u.name,
            note: `Banding ditolak Admin (final): ${note}`
          });
          addAudit(`Menolak banding ${r.id} (final): ${note}`);
          addNotification(`Banding laporan ${r.id} ditolak secara final oleh Admin.`, `#laporan/${r.id}`);
          showToast(`Banding ${r.id} ditolak.`);
        }
        saveState();
        updateChrome();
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
          r.previousStatus = r.status;
          r.status = "digabung";
          r.mergedInto = parentId;
          r.updatedAt = nowLabel();
          r.timeline.push({
            at: r.updatedAt,
            status: "digabung",
            actor: `${u.name} (${u.shortRole})`,
            note: `Digabung ke laporan induk ${parentId}. Alasan: ${reason}`
          });
          addAudit(`${u.shortRole} menggabungkan ${r.id} ke laporan induk ${parentId}. Alasan: ${reason}`);
          addNotification(`Laporan ${r.id} digabung ke laporan induk ${parentId}.`, `#laporan/${parentId}`);
          saveState();
          updateChrome();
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
        r.status = restored;
        r.mergedInto = null;
        r.previousStatus = null;
        r.updatedAt = nowLabel();
        r.timeline.push({
          at: r.updatedAt,
          status: restored,
          actor: u.name,
          note: `Dipisahkan dari ${oldParent || "-"} oleh Admin (${reason}). Status kembali ke ${DATA.STATUS_META[restored].label}.`
        });
        addAudit(`Memisahkan ${r.id} dari ${oldParent} (kembali ke ${restored}). Alasan: ${reason}`);
        addNotification(`Laporan ${r.id} dipisahkan dari induk ${oldParent || "-"} dan kembali ke status ${DATA.STATUS_META[restored].label}.`, `#laporan/${r.id}`);
        saveState();
        updateChrome();
        showToast(`${r.id} dipisahkan dan kembali ke ${DATA.STATUS_META[restored].label}.`);
        renderRoute();
      }
    });
  }

  /* ---------- Leaflet Map & Category Pin Factory ---------- */
