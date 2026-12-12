"use strict";
  function renderDiscussionDetailView(main, topicId) {
    const d = state.discussions.find((x) => x.id === topicId);
    if (!d || d.hiddenByModerator) {
      window.location.hash = "#musyawarah";
      return;
    }

    main.innerHTML = `
      <div class="container">
        <nav aria-label="Breadcrumb" style="margin-bottom:14px; font-size:var(--text-xs); display:flex; gap:8px; align-items:center;">
          <a href="#musyawarah" class="prose-link">Musyawarah Warga</a>
          <span aria-hidden="true">/</span>
          <span class="dossier-code">${esc(d.id)}</span>
        </nav>

        <article class="panel panel-pad" style="margin-bottom:18px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
            <div class="ledger-top">
              <span class="badge badge-diverifikasi">${esc(d.district)}</span>
              ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="dossier-code">Laporan Terkait: ${esc(d.linkedReportId)}</a>` : ""}
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-flag-detail">${d.flagged ? "Telah Dilaporkan ke Moderator" : "Laporkan Konten"}</button>
          </div>
          <h1 style="margin-bottom:10px;">${esc(d.title)}</h1>
          <p style="margin-bottom:12px;">${esc(d.body)}</p>
          <span class="tag-subtle">${esc(d.authorLabel)} &middot; ${esc(d.createdAt)}</span>
        </article>

        <section class="panel">
          <div class="panel-head"><h2 class="panel-title">Tanggapan Warga &amp; Pihak Terkait (${d.comments.length})</h2></div>
          <div class="ledger ledger-inside">
            ${
              d.comments.length === 0
                ? `<div style="padding:18px var(--s-4); font-size:var(--text-sm); color:var(--ink-500);">Belum ada tanggapan pada topik ini.</div>`
                : d.comments
                    .map(
                      (c) => `
                      <div class="ledger-row">
                        <div class="ledger-main">
                          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                            <div class="ledger-top">
                              <strong style="font-size:var(--text-sm);">${esc(c.authorLabel)}</strong>
                              <span class="badge ${c.roleBadge === "Tanggapan Resmi" ? "badge-tuntas" : "badge-diterima"}">${esc(c.roleBadge)}</span>
                            </div>
                            <span class="tag-subtle tabular">${esc(c.at)}</span>
                          </div>
                          <p style="font-size:var(--text-sm);">${esc(c.text)}</p>
                        </div>
                      </div>
                    `
                    )
                    .join("")
            }
          </div>
          <div class="panel-pad" style="border-top:1px solid var(--border);">
            <form id="comment-form" class="field" style="gap:10px;" novalidate>
              <label class="field-label" for="comment-text">Tambahkan Tanggapan</label>
              <textarea class="textarea" id="comment-text" required placeholder="Tuliskan usulan konkret atau informasi lapangan..."></textarea>
              <span class="field-error" id="err-comment" hidden></span>
              <div style="display:flex; justify-content:flex-end;">
                <button type="submit" class="btn btn-primary">Kirim Tanggapan</button>
              </div>
            </form>
          </div>
        </section>
      </div>
    `;

    document.getElementById("btn-flag-detail").addEventListener("click", () => {
      if (d.flagged) return;
      openConfirmDialog({
        title: "Laporkan topik untuk moderasi?",
        subtitle: `${d.id} · ${d.district}`,
        message: "Topik ini akan dikirim ke antrean tinjauan Moderator CIVORA.",
        details: [{ label: "Topik", value: d.title }],
        confirmLabel: "Kirim ke Moderasi",
        tone: "danger",
        onConfirm: () => {
          d.flagged = true;
          addAudit(`Topik ${d.id} dilaporkan untuk tinjauan moderator.`);
          saveState();
          showToast("Konten dikirim ke antrean Moderasi Admin.", "info");
          renderRoute();
        }
      });
    });

    document.getElementById("comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = document.getElementById("comment-text").value.trim();
      if (!text) {
        const err = document.getElementById("err-comment");
        err.textContent = "Isi tanggapan sebelum mengirim.";
        err.hidden = false;
        return;
      }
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
        showToast("Tanggapan ditambahkan.");
        renderRoute();
      });
    });
  }

  /* ========================================================================
     VIEW 5C: KOMUNITAS & KERJA BAKTI (#komunitas)
     ======================================================================== */
