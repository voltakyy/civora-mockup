"use strict";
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
            <h1>Forum Warga</h1>
            <p>Pembahasan terbuka tingkat kecamatan dan tindak lanjut isu bersama. Topik warga langsung tayang dengan moderasi pasca-tayang.</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-new-topic">Buat Topik Forum</button>
        </div>

        <div class="tabs-wrap">
          <div class="tabs" role="tablist" aria-label="Kategori ruang musyawarah">
            <button type="button" role="tab" class="tab-btn" aria-selected="${ui.discussionTab === "topik"}" data-mtab="topik">Topik (${visible.length})</button>
            <button type="button" role="tab" class="tab-btn" aria-selected="${ui.discussionTab === "aksi"}" data-mtab="aksi">Kerja Bakti (${visibleEvents.length})</button>
          </div>
        </div>

        <div class="filter-select-row">
          <label class="filter-select-lbl" for="msw-dist-select">Filter Wilayah</label>
          <select class="select filter-select-ctrl" id="msw-dist-select" aria-label="Pilih kecamatan">
            <option value="all" ${ui.discussionDistrict === "all" ? "selected" : ""}>Semua Wilayah (${state.discussions.filter((x) => !x.hiddenByModerator).length})</option>
            ${DATA.DISTRICTS.map(
              (d) => `<option value="${esc(d)}" ${ui.discussionDistrict === d ? "selected" : ""}>${esc(d)}</option>`
            ).join("")}
          </select>
        </div>

        ${
          ui.discussionTab === "aksi"
            ? (visibleEvents.length === 0
                ? `<div class="empty-state"><h2>Belum ada jadwal kerja bakti di kecamatan ini</h2><p>Pilih wilayah lain atau buka halaman Komunitas untuk melihat agenda kota.</p></div>`
                : `<div class="ledger">
                    ${visibleEvents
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
                                <span class="badge badge-tuntas">${esc(ev.district)}</span>
                                ${ev.linkedReportId ? `<a href="#laporan/${esc(ev.linkedReportId)}" class="dossier-code">Terkait ${esc(ev.linkedReportId)}</a>` : ""}
                                ${isFull ? `<span class="badge badge-ditolak">Kuota Penuh</span>` : ""}
                              </div>
                              <h2 class="ledger-title">${esc(ev.title)}</h2>
                              <div class="ledger-sub">${esc(ev.location)} &middot; Penyelenggara: ${esc(ev.organizer)} &middot; <strong class="tabular">${ev.participants}/${ev.quota}</strong> peserta</div>
                            </div>
                            ${
                              isStaffOnly
                                ? `<span class="tag-subtle">Khusus Warga</span>`
                                : isFull
                                  ? `<button type="button" class="btn btn-outline btn-sm" disabled>Kuota Penuh</button>`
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
                          <article class="ledger-row forum-topic-card">
                            <div class="forum-topic-top">
                              <div class="ledger-top">
                                <span class="dossier-code">${esc(d.id)}</span>
                                <span class="badge badge-diverifikasi">${esc(d.district)}</span>
                                ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="prose-link" style="font-size:var(--text-xs);">Terkait ${esc(d.linkedReportId)}</a>` : ""}
                              </div>
                              <span class="tag-subtle tabular">${esc(d.createdAt)}</span>
                            </div>

                            <div class="forum-topic-body-row">
                              <div class="forum-topic-copy">
                                <h2 class="ledger-title">
                                  <a href="#musyawarah/${esc(d.id)}">${esc(d.title)}</a>
                                </h2>
                                <p class="forum-topic-desc">${esc(d.body)}</p>
                              </div>
                              ${thumb ? `<div class="forum-topic-thumb"><img src="${esc(thumb)}" alt="" width="72" height="72" loading="lazy" /></div>` : ""}
                            </div>

                            <div class="forum-topic-foot">
                              <span class="tag-subtle">${esc(d.authorLabel)} &middot; <strong class="tabular">${d.comments.length}</strong> tanggapan</span>
                              <div class="forum-topic-actions">
                                ${
                                  isStaffOnly
                                    ? `<span class="tag-subtle tabular">${d.supportCount || 0} dukungan warga</span>`
                                    : `<button type="button" class="btn ${supported ? "btn-teal" : "btn-outline"} btn-sm" data-support-topic="${esc(d.id)}" aria-pressed="${supported}">
                                         <span class="tabular">${supported ? `Didukung (${d.supportCount || 0})` : `Dukung (${d.supportCount || 0})`}</span>
                                       </button>`
                                }
                                <button type="button" class="btn btn-outline btn-sm" data-flag-topic="${esc(d.id)}">${d.flagged ? "Dilaporkan" : "Laporkan"}</button>
                                <a href="#musyawarah/${esc(d.id)}" class="btn btn-primary btn-sm forum-open-btn">Buka Diskusi</a>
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
    const distSel = document.getElementById("msw-dist-select");
    if (distSel) {
      distSel.addEventListener("change", (e) => {
        ui.discussionDistrict = e.target.value;
        renderRoute();
      });
    }

    document.querySelectorAll("[data-support-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-support-topic");
        const topic = state.discussions.find((x) => x.id === id);
        if (!topic) return;
        requireLoginOrRun("mendukung usulan Forum Warga", () => {
          state.supportedDiscussionIds = state.supportedDiscussionIds || [];
          const already = state.supportedDiscussionIds.includes(id);
          openConfirmModal({
            title: already ? "Batalkan dukungan usulan?" : "Dukung usulan warga ini?",
            subtitle: `${topic.id} · ${topic.district}`,
            detailLabel: "Topik Forum Warga",
            detailText: topic.title,
            confirmLabel: already ? "Ya, Batalkan Dukungan" : "Ya, Dukung Usulan",
            confirmClass: already ? "btn-outline" : "btn-teal",
            onConfirm: () => {
              if (already) {
                state.supportedDiscussionIds = state.supportedDiscussionIds.filter((x) => x !== id);
                topic.supportCount = Math.max(0, (topic.supportCount || 1) - 1);
                showToast(`Dukungan pada ${id} dibatalkan.`);
              } else {
                state.supportedDiscussionIds.push(id);
                topic.supportCount = (topic.supportCount || 0) + 1;
                showToast(`Anda mendukung usulan ${id}.`);
              }
              saveState();
              renderRoute();
            }
          });
        });
      });
    });

    document.querySelectorAll("[data-join-evt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-join-evt");
        const ev = (state.events || []).find((x) => x.id === id);
        if (!ev) return;
        const curU = getUser();
        if (curU.role === "petugas" || curU.role === "admin") {
          showToast("Pendaftaran kerja bakti khusus akun Warga & Komunitas.");
          return;
        }
        requireLoginOrRun("mendaftar kegiatan kerja bakti", () => {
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
              addAudit(`Warga terkonfirmasi masuk grup WA & mendaftar kerja bakti ${ev.title}.`);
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
                  addNotification(`Pendaftaran kerja bakti "${ev.title}" dibatalkan.`, "#musyawarah");
                  saveState();
                  updateChrome();
                  showToast(`Pendaftaran ${ev.title} dibatalkan.`);
                  renderRoute();
                }
              });
            }
          });
        });
      });
    });

    document.querySelectorAll("[data-flag-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-flag-topic");
        const topic = state.discussions.find((x) => x.id === id);
        if (!topic || topic.flagged) return;
        openFlagContentModal({
          title: "Laporkan Topik ke Moderasi",
          subtitle: `${topic.id} · ${topic.district}`,
          subjectLabel: "Topik yang dilaporkan",
          subjectText: topic.title,
          onConfirm: ({ reason, detail }) => {
            topic.flagged = true;
            topic.flagReason = reason;
            topic.flagDetail = detail;
            addAudit(`Topik ${id} dilaporkan (${reason})${detail ? `: ${detail}` : ""}.`);
            saveState();
            showToast("Laporan beserta alasan dikirim ke antrean Moderasi Admin.");
            renderRoute();
          }
        });
      });
    });

    document.getElementById("btn-new-topic").addEventListener("click", () => {
      requireLoginOrRun("membuat topik musyawarah", () => {
        openModal(
          "Buat Topik Forum Baru",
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
              <div class="msw-honeypot" aria-hidden="true">
                <label for="top-hp">Kosongkan kolom ini</label>
                <input type="text" id="top-hp" tabindex="-1" autocomplete="off" />
              </div>
              <div class="field">
                <label class="field-label" for="top-body">Pokok Bahasan (Wajib, min. 15 karakter)</label>
                <textarea class="textarea" id="top-body" required maxlength="500" placeholder="Uraikan masalah bersama dan usulan tindakan warga. Jangan cantumkan NIK atau nomor HP pribadi."></textarea>
                <span class="field-error" id="top-err" role="alert" hidden></span>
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
              const hp = (root.querySelector("#top-hp").value || "").trim();
              const title = root.querySelector("#top-title").value.trim();
              const district = root.querySelector("#top-dist").value;
              const body = root.querySelector("#top-body").value.trim();
              const err = root.querySelector("#top-err");
              if (hp) {
                err.textContent = "Pengiriman terdeteksi tidak wajar oleh sistem anti-spam.";
                err.hidden = false;
                return;
              }
              if (title.length < 10) {
                err.textContent = "Judul pembahasan minimal 10 karakter agar jelas dibaca warga lain.";
                err.hidden = false;
                return;
              }
              if (body.length < 15) {
                err.textContent = "Pokok bahasan minimal 15 karakter agar fokus pada solusi bersama.";
                err.hidden = false;
                return;
              }
              const combined = `${title} ${body}`;
              if (/\b\d{16}\b/.test(combined) || /(?:\+62|62|08)\d{8,12}\b/.test(combined.replace(/[\s-]/g, ""))) {
                err.textContent = "Demi privasi, jangan tuliskan NIK (16 digit) atau nomor HP pribadi di Forum Warga.";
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
              addNotification(`Topik Forum Warga ${id} "${title}" berhasil diterbitkan di ${district}.`, `#musyawarah/${id}`);
              saveState();
              updateChrome();
              closeModal();
              showToast("Topik Forum Warga diterbitkan.", "success");
              window.location.hash = `#musyawarah/${id}`;
            });
          }
        );
      });
    });
  }

