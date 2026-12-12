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
        const supported = state.supportedDiscussionIds.includes(id);
        openConfirmDialog({
          title: supported ? "Batalkan dukungan topik?" : "Dukung topik musyawarah ini?",
          subtitle: `${topic.id} · ${topic.district}`,
          message: supported
            ? "Dukungan Anda untuk usulan warga ini akan ditarik kembali."
            : "Satu akun dapat memberikan satu dukungan untuk membantu memprioritaskan bahasan warga.",
          details: [
            { label: "Topik", value: topic.title },
            { label: "Dukungan saat ini", value: `${topic.supportCount || 0} warga` }
          ],
          confirmLabel: supported ? "Batalkan Dukungan" : "Ya, Dukung Topik",
          tone: supported ? "danger" : "teal",
          onConfirm: () => {
            requireCapOrRun("mendukung topik musyawarah", "voteProposal", () => {
              if (supported) {
                state.supportedDiscussionIds = state.supportedDiscussionIds.filter((x) => x !== id);
                topic.supportCount = Math.max(0, (topic.supportCount || 1) - 1);
                showToast("Dukungan dibatalkan.", "info");
              } else {
                state.supportedDiscussionIds.push(id);
                topic.supportCount = (topic.supportCount || 0) + 1;
                showToast("Dukungan tercatat.", "success");
              }
              saveState();
              renderRoute();
            });
          }
        });
      });
    });

    document.querySelectorAll("[data-join-evt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-join-evt");
        const ev = (state.events || []).find((x) => x.id === id);
        if (!ev) return;
        const already = (state.joinedEventIds || []).includes(id);
        openConfirmDialog({
          title: already ? "Batalkan pendaftaran kerja bakti?" : "Daftar ikut kerja bakti?",
          subtitle: `${ev.day} ${ev.month} · ${ev.location || ev.district || "Kota Semarang"}`,
          message: already
            ? "Nama Anda akan dihapus dari daftar peserta kegiatan ini."
            : "Kehadiran Anda akan dicatat pada agenda kerja bakti dan masuk ke pengingat akun.",
          details: [
            { label: "Kegiatan", value: ev.title },
            { label: "Peserta terdaftar", value: `${ev.participants} warga` }
          ],
          confirmLabel: already ? "Batalkan Pendaftaran" : "Ya, Daftar Ikut",
          tone: already ? "danger" : "teal",
          onConfirm: () => {
            requireCapOrRun("mendaftar kegiatan kerja bakti", "joinVolunteer", () => {
              state.joinedEventIds = state.joinedEventIds || [];
              if (already) {
                state.joinedEventIds = state.joinedEventIds.filter((x) => x !== id);
                ev.participants = Math.max(0, ev.participants - 1);
                showToast(`Pendaftaran ${ev.title} dibatalkan.`, "info");
              } else {
                state.joinedEventIds.push(id);
                ev.participants += 1;
                addNotification(`Terdaftar pada kerja bakti: ${ev.title} (${ev.day} ${ev.month}).`, "#akun");
                showToast(`Terdaftar pada ${ev.title}.`, "success");
              }
              saveState();
              renderRoute();
            });
          }
        });
      });
    });

    document.querySelectorAll("[data-flag-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-flag-topic");
        const topic = state.discussions.find((x) => x.id === id);
        if (!topic || topic.flagged) return;
        openConfirmDialog({
          title: "Laporkan topik untuk moderasi?",
          subtitle: `${topic.id} · ${topic.district}`,
          message: "Topik ini akan ditandai dan dikirim ke antrean tinjauan Moderator CIVORA.",
          details: [{ label: "Topik", value: topic.title }],
          confirmLabel: "Kirim ke Moderasi",
          tone: "danger",
          onConfirm: () => {
            topic.flagged = true;
            addAudit(`Topik musyawarah ${id} dilaporkan ke antrean moderator.`);
            saveState();
            showToast("Topik dikirim ke antrean Moderasi Admin.", "info");
            renderRoute();
          }
        });
      });
    });

    document.getElementById("btn-new-topic").addEventListener("click", () => {
      requireCapOrRun("membuat topik musyawarah", "createReport", () => {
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

