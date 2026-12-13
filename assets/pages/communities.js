"use strict";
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
                          : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-primary"} btn-sm" data-join-com="${esc(c.id)}">${joined ? "&#10003; Sudah Gabung" : "+ Gabung"}</button>`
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
              const isFull = !joined && ev.participants >= ev.quota;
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
                      ${isFull ? `<span class="badge badge-ditolak">Kuota Penuh</span>` : ""}
                    </div>
                    <h3 class="ledger-title">${esc(ev.title)}</h3>
                    <div class="ledger-sub">${esc(ev.location)} &middot; ${esc(ev.organizer)} &middot; <strong class="tabular">${ev.participants}/${ev.quota}</strong> peserta</div>
                  </div>
                  ${
                    isStaffOnly
                      ? `<span class="tag-subtle">Khusus Warga</span>`
                      : isFull
                        ? `<button type="button" class="btn btn-outline btn-sm" disabled>Kuota Penuh</button>`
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
          const already = state.joinedCommunityIds.includes(id);
          openWaGroupJoinModal({
            already,
            entityLabel: "Komunitas Warga",
            title: c.name,
            subtitle: `${c.district} · ${c.focus}`,
            description: c.description,
            photo: c.photo || "",
            waUrl: c.waGroupUrl || `https://chat.whatsapp.com/CivoraKom${c.id.replace(/[^A-Za-z0-9]/g, "")}`,
            groupName: c.district,
            statsText: `${c.members} anggota · ${c.verifiedReports} laporan diverifikasi bersama`,
            onJoin: () => {
              if (!state.joinedCommunityIds.includes(id)) {
                state.joinedCommunityIds.push(id);
                c.members += 1;
              }
              addAudit(`Warga masuk grup WA & bergabung ke komunitas ${c.name}.`);
              addNotification(`Terkonfirmasi bergabung dengan komunitas "${c.name}" (${c.district}) melalui Grup WhatsApp.`, "#komunitas");
              saveState();
              updateChrome();
              showToast(`Berhasil bergabung ke ${c.name}. Notifikasi telah dikirim.`, "success");
              renderRoute();
            },
            onLeave: () => {
              openConfirmModal({
                title: "Keluar dari komunitas?",
                subtitle: `${c.district} · ${c.focus}`,
                detailLabel: c.name,
                detailText: "Anda dapat bergabung kembali kapan saja melalui tautan Grup WhatsApp komunitas.",
                confirmLabel: "Ya, Keluar Komunitas",
                confirmClass: "btn-danger-solid",
                onConfirm: () => {
                  state.joinedCommunityIds = state.joinedCommunityIds.filter((x) => x !== id);
                  c.members = Math.max(0, c.members - 1);
                  addAudit(`Warga keluar dari komunitas ${c.name}.`);
                  addNotification(`Anda telah keluar dari komunitas "${c.name}".`, "#komunitas");
                  saveState();
                  updateChrome();
                  showToast(`Anda keluar dari ${c.name}.`, "info");
                  renderRoute();
                }
              });
            }
          });
        });
      });
    });

    document.querySelectorAll("[data-com-evt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-com-evt");
        const ev = (state.events || []).find((x) => x.id === id);
        if (!ev) return;
        const curU = getUser();
        if (curU.role === "petugas" || curU.role === "admin") {
          showToast("Pendaftaran kerja bakti khusus akun Warga & Komunitas.");
          return;
        }
        requireLoginOrRun("mendaftar kerja bakti", () => {
          state.joinedEventIds = state.joinedEventIds || [];
          const already = state.joinedEventIds.includes(id);
          if (!already && ev.participants >= ev.quota) {
            showToast(`Kuota peserta untuk ${ev.title} sudah penuh (${ev.participants}/${ev.quota}).`, "warning");
            return;
          }
          openWaGroupJoinModal({
            already,
            entityLabel: "Kerja Bakti",
            title: ev.title,
            subtitle: `${ev.day} ${ev.month} · ${ev.time} · ${ev.district}`,
            description: `Titik kumpul: ${ev.location} · Penyelenggara: ${ev.organizer}`,
            photo: ev.photo || "",
            waUrl: ev.waGroupUrl || `https://chat.whatsapp.com/CivoraSmg${ev.id.replace(/[^A-Za-z0-9]/g, "")}`,
            groupName: `Kerja Bakti ${ev.district}`,
            statsText: `${ev.participants}/${ev.quota} peserta terdaftar`,
            onJoin: () => {
              if (!state.joinedEventIds.includes(id)) {
                state.joinedEventIds.push(id);
                ev.participants += 1;
              }
              addAudit(`Warga masuk grup WA & mendaftar kerja bakti ${ev.title}.`);
              addNotification(`Terkonfirmasi ikut kerja bakti "${ev.title}" (${ev.day} ${ev.month}, ${ev.time}) melalui Grup WhatsApp koordinasi.`, "#tugas", "kegiatan");
              saveState();
              updateChrome();
              showToast(`Terdaftar pada ${ev.title}. Notifikasi telah dikirim.`);
              renderRoute();
            },
            onLeave: () => {
              openConfirmModal({
                title: "Batalkan pendaftaran kerja bakti?",
                subtitle: `${ev.day} ${ev.month} · ${ev.time}`,
                detailLabel: ev.title,
                detailText: `Titik kumpul: ${ev.location}`,
                confirmLabel: "Ya, Batalkan Pendaftaran",
                confirmClass: "btn-danger-solid",
                onConfirm: () => {
                  state.joinedEventIds = state.joinedEventIds.filter((x) => x !== id);
                  ev.participants = Math.max(0, ev.participants - 1);
                  addNotification(`Pendaftaran kerja bakti "${ev.title}" dibatalkan.`, "#komunitas");
                  saveState();
                  updateChrome();
                  showToast("Pendaftaran kerja bakti dibatalkan.");
                  renderRoute();
                }
              });
            }
          });
        });
      });
    });

    const createEvtBtn = document.getElementById("btn-create-event");
    if (createEvtBtn) {
      createEvtBtn.addEventListener("click", () => {
        openModal(
          "Buat Jadwal Kerja Bakti",
          "Agenda baru otomatis tampil di halaman Komunitas dan Forum Warga.",
          `
            <form id="evt-form" class="field" style="gap:12px;" novalidate>
              <div class="field"><label class="field-label" for="ev-title">Nama Kegiatan (Wajib)</label><input class="input" id="ev-title" autofocus required placeholder="Contoh: Pembersihan Saluran RW 02" /></div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="field"><label class="field-label" for="ev-day">Tanggal (Des)</label><input class="input tabular" id="ev-day" value="22" required /></div>
                <div class="field"><label class="field-label" for="ev-time">Jam Mulai</label><input class="input tabular" id="ev-time" value="07.30 WIB" required /></div>
              </div>
              <div class="field"><label class="field-label" for="ev-loc">Titik Kumpul (Wajib)</label><input class="input" id="ev-loc" required placeholder="Balai RW 04 Tembalang" /></div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <div class="field"><label class="field-label" for="ev-quota">Kuota Peserta</label><input class="input tabular" id="ev-quota" type="number" min="5" max="500" value="25" required /></div>
                <div class="field"><label class="field-label" for="ev-wa">Tautan Grup WA (Opsional)</label><input class="input" id="ev-wa" placeholder="https://chat.whatsapp.com/..." /></div>
              </div>
              <span class="field-error" id="ev-err" role="alert" hidden></span>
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
              const quotaRaw = parseInt(root.querySelector("#ev-quota").value, 10);
              const quota = Number.isFinite(quotaRaw) ? Math.max(5, Math.min(500, quotaRaw)) : 25;
              const waRaw = root.querySelector("#ev-wa").value.trim();
              const err = root.querySelector("#ev-err");
              if (title.length < 5 || loc.length < 5) {
                err.textContent = "Nama kegiatan dan titik kumpul wajib diisi minimal 5 karakter.";
                err.hidden = false;
                return;
              }
              if (waRaw && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+/i.test(waRaw)) {
                err.textContent = "Tautan grup WA harus diawali https://chat.whatsapp.com/... atau kosongkan untuk tautan otomatis.";
                err.hidden = false;
                return;
              }
              const newId = "EVT-" + String(state.events.length + 1).padStart(2, "0");
              const waUrl = waRaw || `https://chat.whatsapp.com/CivoraSmg${newId.replace(/[^A-Za-z0-9]/g, "")}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
              state.events.unshift({
                id: newId,
                month: "Des",
                day: root.querySelector("#ev-day").value.trim() || "22",
                time: root.querySelector("#ev-time").value.trim() || "07.30 WIB",
                title,
                district: u.wilayah || "Kec. Tembalang",
                location: loc,
                organizer: u.name,
                linkedReportId: null,
                participants: 1,
                quota,
                waGroupUrl: waUrl,
                photo: "assets/img/prop-green.jpg"
              });
              addAudit(`Komunitas menerbitkan jadwal kerja bakti: ${title}.`);
              addNotification(`Jadwal kerja bakti baru "${title}" diterbitkan oleh ${u.name}.`, "#komunitas");
              saveState();
              updateChrome();
              closeModal();
              showToast("Jadwal kerja bakti diterbitkan beserta Grup WA koordinasi.", "success");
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
