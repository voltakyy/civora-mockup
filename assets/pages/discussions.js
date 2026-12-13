"use strict";
  function renderDiscussionsView(main) {
    const u = getUser();
    const sortMode = ui.discussionSort || "latest";
    const visible = state.discussions
      .filter((d) => {
        if (d.hiddenByModerator) return false;
        if (ui.discussionDistrict !== "all" && d.district !== ui.discussionDistrict) return false;
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (sortMode === "support") return (b.supportCount || 0) - (a.supportCount || 0);
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      });
    const isStaffOnly = u.role === "petugas" || u.role === "admin";

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Forum Warga</h1>
            <p>Ruang musyawarah terbuka tingkat kecamatan untuk membahas usulan perbaikan lingkungan dan tanggapan resmi dinas.</p>
          </div>
          <button type="button" class="btn btn-primary" id="btn-new-topic">Buat Topik Forum</button>
        </div>

        <div class="forum-filter-bar">
          <div class="filter-select-row" style="margin-bottom:0; flex:1; min-width:200px;">
            <label class="filter-select-lbl" for="msw-dist-select">Kecamatan</label>
            <select class="select filter-select-ctrl" id="msw-dist-select" aria-label="Pilih kecamatan">
              <option value="all" ${ui.discussionDistrict === "all" ? "selected" : ""}>Semua 16 Kecamatan (${state.discussions.filter((x) => !x.hiddenByModerator).length})</option>
              ${DATA.DISTRICTS.map(
                (d) => `<option value="${esc(d)}" ${ui.discussionDistrict === d ? "selected" : ""}>${esc(d)}</option>`
              ).join("")}
            </select>
          </div>
          <div class="filter-select-row" style="margin-bottom:0; min-width:170px;">
            <label class="filter-select-lbl" for="msw-sort-select">Urutkan</label>
            <select class="select filter-select-ctrl" id="msw-sort-select" aria-label="Urutkan topik">
              <option value="latest" ${sortMode === "latest" ? "selected" : ""}>Terbaru</option>
              <option value="support" ${sortMode === "support" ? "selected" : ""}>Paling Didukung</option>
            </select>
          </div>
        </div>

        ${
          visible.length === 0
            ? `<div class="empty-state"><h2>Belum ada topik di wilayah ini</h2><p>Mulai pembahasan baru untuk menyampaikan usulan perbaikan fasilitas bersama di kecamatan ini.</p><button type="button" class="btn btn-outline btn-sm" id="msw-reset-dist">Tampilkan Semua Wilayah</button></div>`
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
              </div>`
        }
      </div>
    `;

    const distSel = document.getElementById("msw-dist-select");
    if (distSel) {
      distSel.addEventListener("change", (e) => {
        ui.discussionDistrict = e.target.value;
        renderRoute();
      });
    }
    const sortSel = document.getElementById("msw-sort-select");
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        ui.discussionSort = e.target.value;
        renderRoute();
      });
    }
    const rstDist = document.getElementById("msw-reset-dist");
    if (rstDist) {
      rstDist.addEventListener("click", () => {
        ui.discussionDistrict = "all";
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

