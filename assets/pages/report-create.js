"use strict";
  function renderCreateReportView(main) {
    const u = getUser();
    if (!canRole(u.role, "createReport")) {
      main.innerHTML = `
        <div class="container">
          <section class="panel panel-pad" style="max-width:640px; margin:24px auto;">
            <span class="badge badge-ditolak" style="margin-bottom:10px;">Pemisahan Kewenangan (RBAC)</span>
            <h1 style="margin-bottom:8px;">Akses Buat Laporan Dibatasi untuk Peran ${esc(u.shortRole)}</h1>
            <p style="margin-bottom:16px; color:var(--ink-700);">
              Sesuai prinsip tata kelola CIVORA, akun <strong>${esc(u.shortRole)}</strong> bertugas memverifikasi, menindaklanjuti, atau memoderasi laporan—bukan membuat laporan warga baru.
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <a href="#laporan" class="btn btn-primary">Buka Daftar Laporan</a>
              <a href="#dashboard" class="btn btn-outline">Kembali ke Ringkasan</a>
            </div>
          </section>
        </div>
      `;
      return;
    }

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
                <div class="landmark-grid">
                  ${LANDMARKS.map((lm, idx) => `<button type="button" class="btn btn-outline btn-sm" data-lm-idx="${idx}">${esc(lm.label)}</button>`).join("")}
                </div>
              <div style="height:270px; border-bottom:1px solid var(--border);">
                <div id="picker-map"></div>
              </div>
              <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:12px;">
                <p class="field-hint">Pin kecil pada peta menunjukkan laporan aktif warga lain. Geser pin utama atau ketuk peta untuk menandai titik tepat masalah.</p>
                <div id="dup-warning-box"></div>
                <div class="field">
                  <label class="field-label" for="rep-district">Kecamatan</label>
                  <select class="select" id="rep-district">
                    ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${saved.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
                  </select>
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

                <div class="report-summary-box" id="report-summary-box" aria-live="polite">
                  <div class="report-summary-title">Ringkasan Sebelum Dikirim</div>
                  <div class="report-summary-row"><span>Kategori</span><strong id="sum-cat">${esc(getCategoryLabel(saved.category))}</strong></div>
                  <div class="report-summary-row"><span>Wilayah</span><strong id="sum-dist">${esc(saved.district)}</strong></div>
                  <div class="report-summary-row"><span>Urgensi</span><strong id="sum-urg">${saved.urgency === "kritis" ? "Kritis" : saved.urgency === "tinggi" ? "Tinggi" : "Normal"}</strong></div>
                  <div class="report-summary-row"><span>Bukti Foto</span><strong id="sum-photo">${saved.photoDataUrl ? "Siap (EXIF dihapus)" : "Belum dilampirkan"}</strong></div>
                </div>

                <label class="acct-check-consent" for="rep-consent">
                  <input type="checkbox" id="rep-consent" />
                  <span>Saya menyatakan laporan ini benar sesuai kondisi lapangan dan dapat dipertanggungjawabkan.</span>
                </label>
                <span class="field-error" id="err-consent" hidden></span>

                <div style="display:flex; flex-direction:column; gap:var(--s-2); padding-top:var(--s-1);">
                  <button type="submit" class="btn btn-action btn-block">Kirim Laporan Resmi</button>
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
      const sumCat = document.getElementById("sum-cat");
      const sumDist = document.getElementById("sum-dist");
      const sumUrg = document.getElementById("sum-urg");
      const sumPhoto = document.getElementById("sum-photo");
      if (sumCat) sumCat.textContent = getCategoryLabel(draftState.category);
      if (sumDist) sumDist.textContent = draftState.district;
      if (sumUrg) sumUrg.textContent = draftState.urgency === "kritis" ? "Kritis" : draftState.urgency === "tinggi" ? "Tinggi" : "Normal";
      if (sumPhoto) sumPhoto.textContent = draftState.photoDataUrl ? "Siap (EXIF dihapus)" : "Belum dilampirkan";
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
      const consentChk = document.getElementById("rep-consent");
      const consentErr = document.getElementById("err-consent");
      if (consentChk && !consentChk.checked) {
        if (consentErr) {
          consentErr.textContent = "Centang pernyataan kebenaran laporan sebelum mengirim.";
          consentErr.hidden = false;
        }
        hasErr = true;
      } else if (consentErr) {
        consentErr.hidden = true;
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
