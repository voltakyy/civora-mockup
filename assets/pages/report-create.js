"use strict";
/* ==========================================================================
   CIVORA — Multi-Step Civic Report Form (#lapor)
   4-Step Guided Form:
     1. Kategori & Urgensi
     2. Wilayah (16 Kecamatan & 177 Kelurahan) & Pin Peta
     3. Bukti Foto & Uraian Kondisi
     4. Tinjau & Kirim Laporan
   ========================================================================== */

  const reportWizardUi = {
    step: 1
  };

  function renderCreateReportView(main) {
    const activeUser = getUser();
    const canReport = activeUser.role === "guest"
      ? getRbacValue("guest", "create_report") !== "Tidak"
      : canRoleByRbac(activeUser.role, "create_report");
    if (!canReport) {
      main.innerHTML = `
        <div class="container">
          <div class="empty-state">
            <h1>Pembuatan Laporan Tidak Diaktifkan untuk Peran Ini</h1>
            <p>Anda sedang aktif sebagai <strong>${esc(activeUser.shortRole)}</strong>. Sesuai Matriks RBAC saat ini, peran ini tidak membuat laporan warga baru, namun tetap dapat memantau seluruh daftar laporan dan peta kota.</p>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:var(--s-2); margin-top:var(--s-3);">
              <a href="#laporan" class="btn btn-primary">Lihat Daftar Laporan</a>
              <a href="#peta" class="btn btn-outline">Buka Peta Laporan</a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    let rawSaved = null;
    try { rawSaved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (_) {}
    const defaultDistrict = (rawSaved && DATA.SEMARANG_WILAYAH[rawSaved.district]) ? rawSaved.district : "Kec. Semarang Tengah";
    const defaultKels = getKelurahanList(defaultDistrict);
    const defaultKelurahan = (rawSaved && defaultKels.includes(rawSaved.kelurahan)) ? rawSaved.kelurahan : (defaultKels[0] || "");

    const draftState = {
      lat: (rawSaved && Number.isFinite(rawSaved.lat)) ? rawSaved.lat : -6.9904,
      lng: (rawSaved && Number.isFinite(rawSaved.lng)) ? rawSaved.lng : 110.4229,
      district: defaultDistrict,
      kelurahan: defaultKelurahan,
      address: (rawSaved && rawSaved.address) ? rawSaved.address : "",
      category: (rawSaved && rawSaved.category) ? rawSaved.category : "jalan",
      urgency: (rawSaved && rawSaved.urgency) ? rawSaved.urgency : "normal",
      title: (rawSaved && rawSaved.title) ? rawSaved.title : "",
      description: (rawSaved && rawSaved.description) ? rawSaved.description : "",
      photoDataUrl: (rawSaved && rawSaved.photoDataUrl) ? rawSaved.photoDataUrl : ""
    };

    const STEPS = [
      { n: 1, label: "Masalah", title: "Pilih Jenis Masalah & Urgensi" },
      { n: 2, label: "Wilayah & Peta", title: "Tentukan Kecamatan, Kelurahan & Titik Lokasi" },
      { n: 3, label: "Bukti & Detail", title: "Unggah Foto & Uraikan Kondisi Lapangan" },
      { n: 4, label: "Tinjau & Kirim", title: "Periksa Kelengkapan Formulir Laporan" }
    ];

    let pickerMap = null;
    let pickerMarker = null;

    function destroyPickerMap() {
      if (pickerMap) {
        try { pickerMap.remove(); } catch (_) {}
        pickerMap = null;
        pickerMarker = null;
      }
    }

    function persistDraft() {
      saveDraft(draftState);
      const ind = document.getElementById("wiz-draft-status");
      if (ind) ind.textContent = `Draf tersimpan ${nowLabel().slice(11)}`;
    }

    function checkNearbyDuplicates() {
      const box = document.getElementById("dup-warning-box");
      if (!box) return;
      const activeKeys = new Set(["diterima", "diverifikasi", "ditindaklanjuti", "dialihkan"]);
      const nearby = state.reports
        .filter((r) => {
          const stKey = toStatusKey(r.status);
          if (!activeKeys.has(stKey)) return false;
          if (r.category !== draftState.category) return false;
          return distM({ lat: draftState.lat, lng: draftState.lng }, { lat: r.lat, lng: r.lng }) <= 350;
        })
        .map((r) => ({
          report: r,
          meters: Math.round(distM({ lat: draftState.lat, lng: draftState.lng }, { lat: r.lat, lng: r.lng }))
        }))
        .sort((a, b) => a.meters - b.meters)
        .slice(0, 3);
      if (nearby.length === 0) {
        box.innerHTML = "";
        return;
      }
      box.innerHTML = `
        <div class="banner banner-warning" style="flex-direction:column; align-items:stretch; gap:8px;">
          <strong>Ditemukan ${nearby.length} laporan aktif serupa (≤ 350 m, kategori sama):</strong>
          ${nearby
            .map(
              ({ report: nr, meters }) => `
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding-top:6px; border-top:1px solid rgba(180,83,9,0.2);">
                <div style="min-width:0; flex:1; font-size:13px;">
                  <strong>${esc(nr.id)}</strong> (~${meters} m) &middot; ${esc(nr.title)}
                  <span class="tag-subtle">(${esc(DATA.STATUS_META[toStatusKey(nr.status)]?.label || nr.status)})</span>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" data-follow-dup="${esc(nr.id)}">Ikuti Laporan Ini</button>
                  <a href="#laporan/${esc(nr.id)}" class="btn btn-ghost btn-sm">Lihat</a>
                </div>
              </div>`
            )
            .join("")}
        </div>
      `;
      box.querySelectorAll("[data-follow-dup]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-follow-dup");
          const nr = findReport(id);
          if (!nr) return;
          requireLoginOrRun("mengikuti laporan yang sudah ada", () => {
            if (!state.followedIds.includes(id)) {
              state.followedIds.push(id);
              nr.followers = (nr.followers || 0) + 1;
            }
            saveState();
            showToast(`Anda mengikuti ${id}. Tidak perlu mengirim laporan ganda.`);
            window.location.hash = `#laporan/${id}`;
          });
        });
      });
    }

    function renderStepBody(step) {
      if (step === 1) {
        return `
          <div class="wiz-section">
            <div class="field">
              <span class="field-label" id="cat-group-lbl">Kategori Permasalahan Lapangan *</span>
              <div class="wiz-cat-grid" role="radiogroup" aria-labelledby="cat-group-lbl">
                ${DATA.CATEGORIES.map((c) => {
                  const active = draftState.category === c.id;
                  return `
                    <button type="button" class="wiz-cat-card ${active ? "is-active" : ""}" data-cat="${esc(c.id)}" role="radio" aria-checked="${active}">
                      <span class="wiz-cat-ico" style="color:${c.color};" aria-hidden="true">${getCategoryIcon(c.id, 20)}</span>
                      <span class="wiz-cat-copy">
                        <strong>${esc(c.label)}</strong>
                        <small>${esc(c.defaultAgency)}</small>
                      </span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="field">
              <label class="field-label" for="rep-urgency">Tingkat Urgensi Lapangan *</label>
              <select class="select" id="rep-urgency">
                <option value="normal" ${draftState.urgency === "normal" ? "selected" : ""}>Normal — keluhan rutin fasilitas atau kebersihan</option>
                <option value="tinggi" ${draftState.urgency === "tinggi" ? "selected" : ""}>Tinggi — mengganggu kelancaran akses harian warga</option>
                <option value="kritis" ${draftState.urgency === "kritis" ? "selected" : ""}>Kritis — membahayakan keselamatan langsung (pin merah berkedip)</option>
              </select>
            </div>

            <div class="field">
              <label class="field-label" for="rep-title">Judul Singkat Laporan (Opsional)</label>
              <input class="input" id="rep-title" maxlength="90" value="${esc(draftState.title)}" placeholder="Contoh: Jalan berlubang cukup dalam depan SMPN 10" />
              <span class="field-hint">Boleh dikosongkan — sistem akan membuat judul otomatis dari kategori dan lokasi Anda.</span>
            </div>
          </div>
        `;
      }

      if (step === 2) {
        const kels = getKelurahanList(draftState.district);
        return `
          <div class="wiz-section">
            <div class="wilayah-pair-grid">
              <div class="field">
                <label class="field-label" for="rep-district">Kecamatan (16 Kecamatan Semarang) *</label>
                <select class="select" id="rep-district" required>
                  ${DATA.DISTRICTS.map((d) => `<option value="${esc(d)}" ${draftState.district === d ? "selected" : ""}>${esc(d)}</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="rep-kelurahan">Kelurahan *</label>
                <select class="select" id="rep-kelurahan" required>
                  ${kels.map((k) => `<option value="${esc(k)}" ${draftState.kelurahan === k ? "selected" : ""}>Kel. ${esc(k)}</option>`).join("")}
                </select>
              </div>
            </div>

            <div class="field">
              <label class="field-label" for="rep-address">Nama Jalan / Patokan Lokasi *</label>
              <input class="input" id="rep-address" required value="${esc(draftState.address)}" placeholder="Contoh: Depan Halte Trans Semarang Jl. Pandanaran KM 2" />
              <span class="field-error" id="err-address" hidden></span>
            </div>

            <div class="field">
              <div class="wiz-map-head">
                <span class="field-label" style="margin:0;">Titik Lokasi di Peta</span>
                <button type="button" class="btn btn-outline btn-sm" id="btn-browser-gps">Gunakan Lokasi GPS Saya</button>
              </div>
              <div class="wiz-map-frame">
                <div id="picker-map"></div>
              </div>
              <span class="field-hint">Ketuk peta atau geser pin untuk menandai lokasi tepat masalah. Memilih kecamatan otomatis memindahkan peta ke wilayah tersebut.</span>
            </div>

            <div id="dup-warning-box"></div>
          </div>
        `;
      }

      if (step === 3) {
        const hasPhoto = Boolean(draftState.photoDataUrl);
        return `
          <div class="wiz-section">
            <div class="field">
              <span class="field-label">Foto Kondisi Lapangan</span>
              <input type="file" id="rep-photo" accept="image/*" class="sr-only" />
              <div class="wiz-dropzone ${hasPhoto ? "has-photo" : ""}" id="wiz-dropzone">
                ${
                  hasPhoto
                    ? `
                      <div class="wiz-photo-preview">
                        <img src="${esc(draftState.photoDataUrl)}" alt="Pratinjau foto kondisi lapangan" />
                        <div class="wiz-photo-meta">
                          <strong>Foto siap dilampirkan</strong>
                          <span>Metadata GPS &amp; kamera (EXIF) dibersihkan otomatis.</span>
                          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                            <label for="rep-photo" class="btn btn-outline btn-sm" style="cursor:pointer;">Ganti Foto</label>
                            <button type="button" class="btn btn-ghost btn-sm" id="btn-remove-photo">Hapus Foto</button>
                          </div>
                        </div>
                      </div>
                    `
                    : `
                      <div class="wiz-dropzone-empty">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                          <circle cx="12" cy="13" r="4"/>
                        </svg>
                        <strong>Unggah foto kondisi lapangan</strong>
                        <p>Format JPG/PNG. EXIF kamera &amp; GPS otomatis dihapus demi privasi.</p>
                        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
                          <label for="rep-photo" class="btn btn-primary btn-sm" style="cursor:pointer;">Pilih Foto dari Perangkat</label>
                          <button type="button" class="btn btn-outline btn-sm" id="btn-sample-photo">Pakai Foto Contoh</button>
                        </div>
                      </div>
                    `
                }
              </div>
              <span class="field-hint">Hindari memotret wajah warga atau pelat nomor kendaraan dari jarak dekat.</span>
            </div>

            <div class="field">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <label class="field-label" for="rep-desc" style="margin:0;">Uraian Kondisi Lapangan *</label>
                <span class="field-hint tabular" id="desc-count">${(draftState.description || "").length}/280</span>
              </div>
              <textarea class="textarea" id="rep-desc" rows="4" maxlength="280" required placeholder="Jelaskan kondisi, perkiraan ukuran kerusakan, dan dampaknya agar petugas membawa peralatan yang tepat.">${esc(draftState.description)}</textarea>
              <span class="field-error" id="err-desc" hidden></span>
            </div>
          </div>
        `;
      }

      // Step 4: Review & Submit (Clean Form Review — NOT a payment receipt!)
      const catObj = getCategory(draftState.category);
      const urgLabel = draftState.urgency === "kritis" ? "Kritis" : draftState.urgency === "tinggi" ? "Tinggi" : "Normal";
      const computedTitle = draftState.title.trim() || `${catObj.label} di ${draftState.address.trim().slice(0, 48)}`;
      return `
        <div class="wiz-section">
          ${
            draftState.urgency === "kritis"
              ? `<div class="wiz-emergency-note" role="alert">
                   <strong>Urgensi Kritis:</strong> Jika ada bahaya langsung, hubungi <strong>${esc(DATA.EMERGENCY_NUMBER)}</strong>. Laporan tetap masuk alur normal dan kami tidak menjanjikan penanganan instan.
                 </div>`
              : ""
          }
          <div class="wiz-review-group">
            <div class="wiz-review-head">
              <h3>1. Kategori &amp; Urgensi</h3>
              <button type="button" class="prose-link" data-jump-step="1">Ubah</button>
            </div>
            <dl class="wiz-review-dl">
              <div><dt>Kategori</dt><dd>${esc(catObj.label)} (${esc(catObj.defaultAgency)})</dd></div>
              <div><dt>Urgensi</dt><dd>${esc(urgLabel)}</dd></div>
              <div><dt>Judul</dt><dd>${esc(computedTitle)}</dd></div>
            </dl>
          </div>

          <div class="wiz-review-group">
            <div class="wiz-review-head">
              <h3>2. Lokasi Wilayah</h3>
              <button type="button" class="prose-link" data-jump-step="2">Ubah</button>
            </div>
            <dl class="wiz-review-dl">
              <div><dt>Wilayah</dt><dd>Kel. ${esc(draftState.kelurahan)}, ${esc(draftState.district)}</dd></div>
              <div><dt>Patokan / Alamat</dt><dd>${esc(draftState.address)}</dd></div>
            </dl>
          </div>

          <div class="wiz-review-group">
            <div class="wiz-review-head">
              <h3>3. Bukti Foto &amp; Uraian</h3>
              <button type="button" class="prose-link" data-jump-step="3">Ubah</button>
            </div>
            <dl class="wiz-review-dl">
              <div><dt>Foto Bukti</dt><dd>${draftState.photoDataUrl ? "Terlampir (metadata EXIF dibersihkan)" : "Tidak dilampirkan (menggunakan foto ilustratif standar)"}</dd></div>
              <div><dt>Uraian</dt><dd>${esc(draftState.description)}</dd></div>
            </dl>
          </div>

          <label class="acct-check-consent" for="rep-consent">
            <input type="checkbox" id="rep-consent" />
            <span>Saya menyatakan laporan ini benar sesuai kondisi lapangan dan dapat dipertanggungjawabkan.</span>
          </label>
          <span class="field-error" id="err-consent" hidden></span>
          <div class="banner banner-info" style="margin-top:12px; font-size:var(--text-xs);" role="note">
            <span><strong>Catatan jujur &amp; batas anti-spam:</strong> Setelah dikirim, laporan berstatus <strong>Diterima</strong> dan wajib melewati verifikasi Komunitas/Admin sebelum diteruskan ke dinas. Untuk mencegah laporan iseng, versi demo menerapkan jeda <strong>60 detik</strong> antar kirim dan batas <strong>3 laporan/hari</strong> per akun di peramban ini. Karena ini mockup tanpa backend, batas tersebut hanya simulasi sisi klien; pada sistem produksi wajib ditegakkan di server bersama verifikasi OTP asli.</span>
          </div>
        </div>
      `;
    }

    function renderWizard() {
      destroyPickerMap();
      const curStep = Math.min(4, Math.max(1, reportWizardUi.step || 1));
      reportWizardUi.step = curStep;
      const stepMeta = STEPS[curStep - 1];

      main.innerHTML = `
        <div class="container wiz-container">
          <header class="wiz-header">
            <div class="wiz-header-top">
              <span class="wiz-step-kicker tabular">Langkah ${curStep} dari 4</span>
              <span class="tag-subtle" id="wiz-draft-status">Draf otomatis aktif</span>
            </div>
            <h1>Buat Laporan Warga</h1>
            <p>${esc(stepMeta.title)}</p>
          </header>

          <nav class="wiz-stepper" aria-label="Tahapan formulir laporan">
            ${STEPS.map((st) => {
              const stateCls = st.n < curStep ? "is-done" : st.n === curStep ? "is-current" : "";
              return `
                <button type="button" class="wiz-step-item ${stateCls}" data-step-nav="${st.n}" ${st.n > curStep ? "disabled" : ""} aria-current="${st.n === curStep ? "step" : "false"}">
                  <span class="wiz-step-num tabular">${st.n < curStep ? "&#10003;" : st.n}</span>
                  <span class="wiz-step-lbl">${esc(st.label)}</span>
                </button>
              `;
            }).join("")}
          </nav>

          ${
            curStep === 1
              ? `<div class="wiz-emergency-note" role="alert">
                   <strong>Darurat jiwa (kebakaran, medis, kecelakaan berat)?</strong> Hubungi langsung <strong>${esc(DATA.EMERGENCY_NUMBER)}</strong> tanpa menunggu antrean peta.
                 </div>`
              : ""
          }

          <form id="create-report-form" class="wiz-card" novalidate>
            ${renderStepBody(curStep)}

            <div class="wiz-footer">
              <div class="wiz-footer-left">
                ${
                  curStep > 1
                    ? `<button type="button" class="btn btn-outline" id="wiz-prev">&larr; Sebelumnya</button>`
                    : `<button type="button" class="btn btn-ghost" id="btn-save-draft">Simpan Draf</button>`
                }
              </div>
              <div class="wiz-footer-right">
                ${
                  curStep < 4
                    ? `<button type="button" class="btn btn-primary" id="wiz-next">Lanjut ke ${esc(STEPS[curStep].label)} &rarr;</button>`
                    : `<button type="submit" class="btn btn-action">Kirim Laporan Resmi</button>`
                }
              </div>
            </div>
          </form>
        </div>
      `;

      // Bind step indicator jump (only backward to completed steps)
      main.querySelectorAll("[data-step-nav]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = Number(btn.getAttribute("data-step-nav"));
          if (target < curStep) {
            reportWizardUi.step = target;
            renderWizard();
          }
        });
      });

      main.querySelectorAll("[data-jump-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          reportWizardUi.step = Number(btn.getAttribute("data-jump-step"));
          renderWizard();
        });
      });

      const saveDraftBtn = document.getElementById("btn-save-draft");
      if (saveDraftBtn) {
        saveDraftBtn.addEventListener("click", () => {
          persistDraft();
          showToast("Draf laporan tersimpan di perangkat Anda.");
        });
      }

      const prevBtn = document.getElementById("wiz-prev");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          reportWizardUi.step = Math.max(1, curStep - 1);
          renderWizard();
        });
      }

      // Bind step-specific controls
      if (curStep === 1) {
        main.querySelectorAll("[data-cat]").forEach((btn) => {
          btn.addEventListener("click", () => {
            draftState.category = btn.getAttribute("data-cat");
            main.querySelectorAll("[data-cat]").forEach((b) => {
              const active = b === btn;
              b.classList.toggle("is-active", active);
              b.setAttribute("aria-checked", String(active));
            });
            persistDraft();
          });
        });
        document.getElementById("rep-urgency").addEventListener("change", (e) => {
          draftState.urgency = e.target.value;
          persistDraft();
        });
        document.getElementById("rep-title").addEventListener("input", (e) => {
          draftState.title = e.target.value;
          persistDraft();
        });
      }

      if (curStep === 2) {
        const distSel = document.getElementById("rep-district");
        const kelSel = document.getElementById("rep-kelurahan");
        const addrInp = document.getElementById("rep-address");
        const errAddr = document.getElementById("err-address");

        pickerMap = createLeafletMap("picker-map", [draftState.lat, draftState.lng], 14, "standard");
        if (pickerMap) {
          state.reports
            .filter((r) => r.status !== "ditolak" && r.status !== "digabung")
            .forEach((r) => {
              window.L.marker([r.lat, r.lng], { icon: createPinIcon(r, true) })
                .addTo(pickerMap)
                .bindPopup(`<div style="max-width:200px; font-family:var(--font-sans);"><strong>${esc(r.id)}</strong><br/>${esc(r.title)}</div>`);
            });
          pickerMarker = window.L.marker([draftState.lat, draftState.lng], {
            draggable: true,
            zIndexOffset: 500,
            icon: createPinIcon({ category: draftState.category, status: "diterima", urgency: draftState.urgency || "normal" })
          }).addTo(pickerMap);

          const onMove = (latlng) => {
            draftState.lat = latlng.lat;
            draftState.lng = latlng.lng;
            checkNearbyDuplicates();
            persistDraft();
          };
          pickerMarker.on("dragend", () => onMove(pickerMarker.getLatLng()));
          pickerMap.on("click", (e) => {
            pickerMarker.setLatLng(e.latlng);
            onMove(e.latlng);
          });
        }
        checkNearbyDuplicates();

        distSel.addEventListener("change", () => {
          draftState.district = distSel.value;
          const kels = getKelurahanList(draftState.district);
          draftState.kelurahan = kels[0] || "";
          kelSel.innerHTML = kels.map((k) => `<option value="${esc(k)}">Kel. ${esc(k)}</option>`).join("");
          const center = DATA.DISTRICT_CENTERS && DATA.DISTRICT_CENTERS[draftState.district];
          if (center) {
            draftState.lat = center[0];
            draftState.lng = center[1];
            if (pickerMap && pickerMarker) {
              pickerMarker.setLatLng(center);
              pickerMap.setView(center, 14);
            }
            checkNearbyDuplicates();
          }
          persistDraft();
        });

        kelSel.addEventListener("change", () => {
          draftState.kelurahan = kelSel.value;
          persistDraft();
        });

        addrInp.addEventListener("input", () => {
          draftState.address = addrInp.value;
          setFieldError(addrInp, errAddr, "");
          persistDraft();
        });

        document.getElementById("btn-browser-gps").addEventListener("click", () => {
          const applyLoc = (lat, lng, msg) => {
            draftState.lat = lat;
            draftState.lng = lng;
            if (pickerMap && pickerMarker) {
              pickerMarker.setLatLng([lat, lng]);
              pickerMap.setView([lat, lng], 16);
            }
            checkNearbyDuplicates();
            persistDraft();
            showToast(msg);
          };
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) => applyLoc(pos.coords.latitude, pos.coords.longitude, "Titik peta dipusatkan ke lokasi perangkat Anda."),
              () => applyLoc(-6.9904, 110.4229, "Akses GPS belum diizinkan; dipusatkan ke Simpang Lima.")
            );
          } else {
            applyLoc(-6.9904, 110.4229, "Dipusatkan ke titik referensi Simpang Lima.");
          }
        });
      }

      if (curStep === 3) {
        const photoInp = document.getElementById("rep-photo");
        const sampleBtn = document.getElementById("btn-sample-photo");
        const removeBtn = document.getElementById("btn-remove-photo");
        const descEl = document.getElementById("rep-desc");
        const errDesc = document.getElementById("err-desc");
        const countEl = document.getElementById("desc-count");

        if (photoInp) {
          photoInp.addEventListener("change", async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            try {
              draftState.photoDataUrl = await stripExifAndCompress(file);
              persistDraft();
              showToast("Foto dikompresi & metadata EXIF dihapus.", "success");
              renderWizard();
            } catch (err) {
              showToast(err.message);
            }
          });
        }
        if (sampleBtn) {
          sampleBtn.addEventListener("click", () => {
            draftState.photoDataUrl = "assets/img/report-pju.jpg";
            persistDraft();
            renderWizard();
          });
        }
        if (removeBtn) {
          removeBtn.addEventListener("click", () => {
            draftState.photoDataUrl = "";
            persistDraft();
            renderWizard();
          });
        }
        descEl.addEventListener("input", () => {
          draftState.description = descEl.value;
          if (countEl) countEl.textContent = `${descEl.value.length}/280`;
          setFieldError(descEl, errDesc, "");
          persistDraft();
        });
      }

      const nextBtn = document.getElementById("wiz-next");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (curStep === 1) {
            const urgEl = document.getElementById("rep-urgency");
            const titleEl = document.getElementById("rep-title");
            if (urgEl && ["normal", "tinggi", "kritis"].includes(urgEl.value)) {
              draftState.urgency = urgEl.value;
            }
            if (titleEl) {
              draftState.title = titleEl.value;
            }
          }
          if (curStep === 2) {
            const addrInp = document.getElementById("rep-address");
            const errAddr = document.getElementById("err-address");
            if (!draftState.address.trim() || draftState.address.trim().length < 5) {
              setFieldError(addrInp, errAddr, "Tuliskan nama jalan atau patokan lokasi minimal 5 karakter.");
              addrInp.focus();
              return;
            }
          }
          if (curStep === 3) {
            const descEl = document.getElementById("rep-desc");
            const errDesc = document.getElementById("err-desc");
            if (!draftState.description.trim() || draftState.description.trim().length < 10) {
              setFieldError(descEl, errDesc, "Uraikan kondisi lapangan minimal 10 karakter agar petugas mudah menindaklanjuti.");
              descEl.focus();
              return;
            }
          }
          persistDraft();
          reportWizardUi.step = Math.min(4, curStep + 1);
          renderWizard();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }

      document.getElementById("create-report-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (curStep < 4) return;
        const consentChk = document.getElementById("rep-consent");
        const consentErr = document.getElementById("err-consent");
        if (consentChk && !consentChk.checked) {
          setFieldError(consentChk, consentErr, "Centang pernyataan kebenaran laporan sebelum mengirim.");
          consentChk.focus();
          return;
        }
        if (consentErr) setFieldError(consentChk, consentErr, "");

        requireLoginOrRun("mengirim laporan baru", () => {
          const curUser = getUser();
          const RATE_KEY = "civora_report_rate_limit_v1";
          const COOLDOWN_MS = 60 * 1000;
          const DAILY_LIMIT = 3;
          const todayKey = new Date().toISOString().slice(0, 10);
          let rl = { day: todayKey, users: {} };
          try {
            const rawRl = JSON.parse(localStorage.getItem(RATE_KEY) || "null");
            if (rawRl && rawRl.day === todayKey && rawRl.users) rl = rawRl;
          } catch (_) {}
          const uRl = rl.users[curUser.id] || { count: 0, lastAt: 0 };
          const elapsed = Date.now() - (uRl.lastAt || 0);
          if (uRl.lastAt && elapsed < COOLDOWN_MS) {
            const waitSec = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
            showToast(`Tunggu ${waitSec} detik sebelum mengirim laporan berikutnya untuk mencegah spam.`, "info");
            return;
          }
          if ((uRl.count || 0) >= DAILY_LIMIT) {
            showToast(`Batas demo tercapai: maksimal ${DAILY_LIMIT} laporan baru per hari untuk akun ini.`, "info");
            return;
          }

          const catObj = getCategory(draftState.category);
          const urgLabel = draftState.urgency === "kritis" ? "Kritis" : draftState.urgency === "tinggi" ? "Tinggi" : "Normal";
          const computedTitle = draftState.title.trim() || `${catObj.label} di ${draftState.address.trim().slice(0, 48)}`;
          const addrClean = draftState.address.trim();
          const addrParts = [addrClean];
          if (draftState.kelurahan && !addrClean.toLowerCase().includes(draftState.kelurahan.toLowerCase())) {
            addrParts.push(`Kel. ${draftState.kelurahan}`);
          }
          if (draftState.district && !addrClean.toLowerCase().includes(draftState.district.toLowerCase())) {
            addrParts.push(draftState.district);
          }
          const fullAddress = addrParts.join(", ");

          openConfirmModal({
            title: "Konfirmasi Kirim Laporan",
            subtitle: "Periksa kembali ringkasan sebelum laporan masuk ke antrean verifikasi.",
            detailLabel: `${catObj.label} · Urgensi ${urgLabel}`,
            detailText: `${computedTitle} — ${fullAddress}`,
            message: "Laporan berstatus Diterima dan akan diperiksa Komunitas/Admin sebelum diteruskan ke dinas. Laporan palsu atau iseng dapat ditolak dan dicatat pada riwayat moderasi.",
            confirmLabel: "Ya, Kirim Laporan",
            cancelLabel: "Periksa Ulang",
            confirmClass: "btn-primary",
            onConfirm: () => {
              const nextNum = String(state.reports.length + 1).padStart(3, "0");
              const newId = `CVR-${nextNum}`;
              const t = nowLabel();
              const newReport = {
                id: newId,
                title: computedTitle,
                category: draftState.category,
                urgency: draftState.urgency || "normal",
                status: "diterima",
                district: draftState.district,
                kelurahan: draftState.kelurahan,
                address: fullAddress,
                lat: draftState.lat,
                lng: draftState.lng,
                createdAt: t,
                updatedAt: t,
                description: draftState.description.trim(),
                reporterId: curUser.id,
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
                    note: `Laporan masuk dari warga di Kel. ${draftState.kelurahan}, ${draftState.district} (identitas dilindungi, EXIF dibersihkan otomatis).`
                  }
                ]
              };
              state.reports.unshift(newReport);
              state.followedIds.push(newId);
              rl.users[curUser.id] = { count: (uRl.count || 0) + 1, lastAt: Date.now() };
              try { localStorage.setItem(RATE_KEY, JSON.stringify(rl)); } catch (_) {}
              addAudit(`Warga mengirim laporan baru ${newId} (Kel. ${draftState.kelurahan}, ${draftState.district}).`);
              addNotification(`Laporan ${newId} di Kel. ${draftState.kelurahan}, ${draftState.district} diterima dan menunggu verifikasi.`, `#laporan/${newId}`);
              saveState();
              updateChrome();
              clearDraft();
              reportWizardUi.step = 1;
              showToast(`Laporan ${newId} berhasil dikirim.`, "success");
              window.location.hash = `#laporan/${newId}`;
            }
          });
        });
      });
    }

    renderWizard();
  }

  /* ========================================================================
     VIEW 4: LAYANAN HARIAN SATU PINTU (#layanan & #layanan/:slug)
     ======================================================================== */
