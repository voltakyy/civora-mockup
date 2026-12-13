"use strict";
/* ==========================================================================
   CIVORA — Structured Civic Deliberation Room (#musyawarah/:id)
   Anti-spam (3s cooldown, honeypot, dup guard, link & PII guard), stances,
   filtering, upvoting, replies, and moderator flagging.
   ========================================================================== */

const MSW_COOLDOWN_MS = 3000;
const MSW_MIN_LEN = 10;
const MSW_MAX_LEN = 500;

const MSW_STANCES = [
  { id: "usulan", label: "Usulan Solusi", cls: "msw-stance-usulan" },
  { id: "bukti", label: "Bukti Lapangan", cls: "msw-stance-bukti" },
  { id: "setuju", label: "Setuju", cls: "msw-stance-setuju" },
  { id: "keberatan", label: "Keberatan", cls: "msw-stance-keberatan" },
  { id: "pertanyaan", label: "Pertanyaan", cls: "msw-stance-pertanyaan" }
];

const mswUi = {
  filter: "all",
  stance: "usulan",
  replyTo: null,
  lastSentAt: 0,
  lastText: "",
  cooldownTimer: null,
  topicId: null
};

function mswInferStance(c) {
  if (c.stance) return c.stance;
  const txt = (c.text || "").toLowerCase();
  if (txt.includes("setuju") || txt.includes("mendukung")) return "setuju";
  if (txt.includes("usul") || txt.includes("titik kumpul") || txt.includes("jadwal")) return "usulan";
  if (txt.includes("?")) return "pertanyaan";
  if (c.roleBadge === "Komunitas Lapangan") return "bukti";
  return "usulan";
}

function mswGetStanceMeta(id) {
  return MSW_STANCES.find((s) => s.id === id) || MSW_STANCES[0];
}

function mswIsOfficialComment(c) {
  return c.roleBadge === "Tanggapan Resmi" || c.roleBadge === "Admin" || c.roleBadge === "Petugas Dinas";
}

function mswClearCooldownTimer() {
  if (mswUi.cooldownTimer) {
    clearInterval(mswUi.cooldownTimer);
    mswUi.cooldownTimer = null;
  }
}

function mswSyncCooldownButton() {
  const btn = document.getElementById("msw-submit-btn");
  if (!btn) {
    mswClearCooldownTimer();
    return;
  }
  const remain = mswUi.lastSentAt + MSW_COOLDOWN_MS - Date.now();
  if (remain > 0) {
    const secs = Math.ceil(remain / 1000);
    btn.disabled = true;
    btn.textContent = `Jeda ${secs} dtk...`;
  } else {
    btn.disabled = false;
    btn.textContent = "Kirim Tanggapan";
    mswClearCooldownTimer();
  }
}

function mswStartCooldownTicker() {
  mswClearCooldownTimer();
  mswSyncCooldownButton();
  mswUi.cooldownTimer = setInterval(mswSyncCooldownButton, 250);
}

function renderDiscussionDetailView(main, topicId) {
  const d = state.discussions.find((x) => x.id === topicId);
  if (!d || d.hiddenByModerator) {
    window.location.hash = "#musyawarah";
    return;
  }

  if (mswUi.topicId !== topicId) {
    mswUi.topicId = topicId;
    mswUi.filter = "all";
    mswUi.replyTo = null;
  }

  if (!Array.isArray(state.supportedCommentIds)) state.supportedCommentIds = [];
  if (!Array.isArray(state.supportedDiscussionIds)) state.supportedDiscussionIds = [];

  const u = getUser();
  const isStaffOnly = u.role === "petugas" || u.role === "admin";
  const topicSupported = state.supportedDiscussionIds.includes(d.id);
  const allComments = Array.isArray(d.comments) ? d.comments : [];

  const normalized = allComments.map((c) => {
    const stance = mswInferStance(c);
    const official = mswIsOfficialComment(c);
    const upvotes = typeof c.upvotes === "number" ? c.upvotes : 0;
    return { raw: c, stance, official, upvotes };
  });

  const stats = {
    total: normalized.length,
    resmi: normalized.filter((x) => x.official).length,
    usulan: normalized.filter((x) => x.stance === "usulan").length,
    bukti: normalized.filter((x) => x.stance === "bukti").length,
    setuju: normalized.filter((x) => x.stance === "setuju").length,
    keberatan: normalized.filter((x) => x.stance === "keberatan").length,
    pertanyaan: normalized.filter((x) => x.stance === "pertanyaan").length,
    totalUpvotes: normalized.reduce((acc, x) => acc + x.upvotes, 0)
  };

  const filtered = normalized.filter((item) => {
    if (mswUi.filter === "all") return true;
    if (mswUi.filter === "resmi") return item.official;
    return item.stance === mswUi.filter;
  });

  // Sort official responses to top so verified answers aren't buried
  const sorted = filtered.slice().sort((a, b) => Number(b.official) - Number(a.official));

  const filterChips = [
    { id: "all", label: `Semua (${stats.total})` },
    { id: "resmi", label: `Tanggapan Resmi (${stats.resmi})` },
    { id: "usulan", label: `Usulan Solusi (${stats.usulan})` },
    { id: "bukti", label: `Bukti Lapangan (${stats.bukti})` },
    { id: "setuju", label: `Setuju (${stats.setuju})` },
    { id: "keberatan", label: `Keberatan (${stats.keberatan})` },
    { id: "pertanyaan", label: `Pertanyaan (${stats.pertanyaan})` }
  ];

  main.innerHTML = `
    <div class="container">
      <nav aria-label="Breadcrumb" class="detail-breadcrumb">
        <div class="detail-crumb-links">
          <a href="#musyawarah" class="btn btn-secondary btn-sm">&larr; Semua Topik</a>
          <span class="dossier-code">${esc(d.id)}</span>
          <span class="badge badge-diverifikasi">${esc(d.district)}</span>
          ${d.linkedReportId ? `<a href="#laporan/${esc(d.linkedReportId)}" class="dossier-code">Terkait ${esc(d.linkedReportId)}</a>` : ""}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          ${
            isStaffOnly
              ? `<span class="tag-subtle tabular">${d.supportCount || 0} dukungan warga</span>`
              : `<button type="button" class="btn ${topicSupported ? "btn-primary" : "btn-secondary"} btn-sm" id="btn-support-topic">
                   ${topicSupported ? "✓ Didukung" : "Dukung Topik"} (${d.supportCount || 0})
                 </button>`
          }
          <button type="button" class="btn btn-ghost btn-sm" id="btn-flag-detail" ${d.flagged ? "disabled" : ""}>
            ${d.flagged ? "Dilaporkan ke Moderator" : "Laporkan Topik"}
          </button>
        </div>
      </nav>

      <article class="panel panel-pad msw-topic-card">
        <h1 class="msw-topic-title">${esc(d.title)}</h1>
        <p class="msw-topic-body">${esc(d.body)}</p>
        <div class="msw-topic-meta">
          <span>Dibuka oleh <strong>${esc(d.authorLabel)}</strong></span>
          <span aria-hidden="true">&middot;</span>
          <span class="tabular">${esc(d.createdAt)}</span>
        </div>

        <div class="msw-summary-grid" aria-label="Ringkasan posisi diskusi">
          <div class="msw-sum-cell"><span>Total Tanggapan</span><strong class="tabular">${stats.total}</strong></div>
          <div class="msw-sum-cell is-official"><span>Tanggapan Resmi</span><strong class="tabular">${stats.resmi}</strong></div>
          <div class="msw-sum-cell"><span>Usulan Solusi</span><strong class="tabular">${stats.usulan}</strong></div>
          <div class="msw-sum-cell"><span>Bukti Lapangan</span><strong class="tabular">${stats.bukti}</strong></div>
          <div class="msw-sum-cell"><span>Dukungan Poin</span><strong class="tabular">${stats.totalUpvotes}</strong></div>
        </div>
      </article>

      <details class="panel msw-rules" open>
        <summary class="msw-rules-head">
          <span class="msw-rules-title">Aturan Forum Warga &amp; Perlindungan Anti-Spam</span>
          <span class="msw-rules-sub">Jeda kirim 3 detik &middot; Tanpa data pribadi &middot; Terpantau moderator</span>
        </summary>
        <ul class="msw-rules-list">
          <li><strong>Jeda kirim 3 detik:</strong> Setelah mengirim tanggapan, tombol kirim otomatis terkunci 3 detik untuk mencegah spam dan bot.</li>
          <li><strong>Panjang &amp; isi jelas:</strong> Tulis 10–500 karakter yang fokus pada fakta, lokasi, atau usulan solusi terkait topik ini.</li>
          <li><strong>Tanpa pesan berulang:</strong> Tanggapan identik berturut-turut dan tautan berlebihan (lebih dari 2 tautan) ditolak otomatis.</li>
          <li><strong>Jaga privasi:</strong> Jangan menuliskan NIK (16 digit), nomor HP pribadi, atau alamat rumah lengkap warga lain di forum publik.</li>
          <li><strong>Sopan &amp; tanpa SARA:</strong> Kritik ditujukan pada masalah layanan, bukan menyerang individu. Warga dapat menandai komentar untuk tinjauan Moderator.</li>
        </ul>
      </details>

      <section class="panel msw-composer-panel" aria-labelledby="msw-composer-heading">
        <div class="panel-head">
          <h2 class="panel-title" id="msw-composer-heading">Sampaikan Tanggapan Terstruktur</h2>
          <span class="tag-subtle">Pilih jenis tanggapan agar mudah ditinjau warga &amp; dinas</span>
        </div>
        <div class="panel-pad">
          <form id="comment-form" class="msw-form" novalidate>
            <div id="msw-reply-banner" class="msw-reply-banner" ${mswUi.replyTo ? "" : "hidden"}>
              <div>
                <strong>Membalas ${mswUi.replyTo ? esc(mswUi.replyTo.authorLabel) : ""}</strong>
                <span>${mswUi.replyTo ? esc(mswUi.replyTo.excerpt) : ""}</span>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" id="msw-cancel-reply">Batal</button>
            </div>

            <div class="field">
              <span class="field-label">Jenis / Sikap Tanggapan</span>
              <div class="msw-stance-grid" role="radiogroup" aria-label="Pilih jenis tanggapan">
                ${MSW_STANCES.map(
                  (st) => `
                  <button type="button" class="msw-stance-btn ${st.cls} ${mswUi.stance === st.id ? "is-active" : ""}" data-stance="${st.id}" role="radio" aria-checked="${mswUi.stance === st.id ? "true" : "false"}">
                    ${esc(st.label)}
                  </button>`
                ).join("")}
              </div>
            </div>

            <div class="msw-honeypot" aria-hidden="true">
              <label for="msw-hp-website">Kosongkan kolom ini</label>
              <input type="text" id="msw-hp-website" name="website_hp" tabindex="-1" autocomplete="off" />
            </div>

            <div class="field">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <label class="field-label" for="comment-text">Isi Tanggapan</label>
                <span class="msw-char-count tabular" id="msw-char-count">0/${MSW_MAX_LEN}</span>
              </div>
              <textarea class="textarea msw-textarea" id="comment-text" maxlength="${MSW_MAX_LEN}" placeholder="Contoh: Di sisi selatan Jl. Mulawarman perlu pengerukan sedimen sebelum hujan sore. Usul kerja bakti hari Minggu pukul 07.00."></textarea>
              <span class="field-error" id="err-comment" hidden></span>
            </div>

            <div class="msw-form-foot">
              <span class="tag-subtle">Terhubung ke perlindungan anti-spam (jeda 3 dtk, cek duplikat, batas tautan &amp; NIK/HP).</span>
              <button type="submit" class="btn btn-primary" id="msw-submit-btn">Kirim Tanggapan</button>
            </div>
          </form>
        </div>
      </section>

      <section class="panel" aria-labelledby="msw-list-heading">
        <div class="panel-head" style="flex-wrap:wrap; gap:10px;">
          <h2 class="panel-title" id="msw-list-heading">Alur Forum Warga (${sorted.length} dari ${stats.total})</h2>
          <span class="tag-subtle">Tanggapan Resmi disematkan di paling atas</span>
        </div>

        <div class="msw-filter-select-bar">
          <label class="filter-select-lbl" for="msw-filter-select">Tampilkan Tanggapan</label>
          <select class="select filter-select-ctrl" id="msw-filter-select" aria-label="Filter tanggapan">
            ${filterChips
              .map(
                (f) => `<option value="${f.id}" ${mswUi.filter === f.id ? "selected" : ""}>${esc(f.label)}</option>`
              )
              .join("")}
          </select>
        </div>

        <div class="msw-comment-list">
          ${
            sorted.length === 0
              ? `<div class="msw-empty"><p style="margin-bottom:10px;">Belum ada tanggapan pada filter ini.</p><button type="button" class="btn btn-outline btn-sm" data-msw-filter="all">Tampilkan Semua Tanggapan</button></div>`
              : sorted
                  .map(({ raw: c, stance, official, upvotes }) => {
                    const sm = mswGetStanceMeta(stance);
                    const upvoted = state.supportedCommentIds.includes(c.id);
                    return `
                    <article class="msw-comment-card ${official ? "is-official" : ""}" data-comment-id="${esc(c.id)}">
                      <div class="msw-comment-head">
                        <div class="msw-comment-author">
                          <strong>${esc(c.authorLabel)}</strong>
                          <span class="badge ${official ? "badge-tuntas" : "badge-diterima"}">${official ? "Tanggapan Resmi" : esc(c.roleBadge || "Warga")}</span>
                          <span class="msw-stance-pill ${sm.cls}">${esc(sm.label)}</span>
                          ${official ? `<span class="msw-pin-tag">Disematkan</span>` : ""}
                        </div>
                        <span class="tag-subtle">${renderRelativeTime(c.at)}</span>
                      </div>

                      ${
                        c.replyToAuthor
                          ? `<div class="msw-quote-box"><strong>Membalas ${esc(c.replyToAuthor)}:</strong> ${esc(c.replyToExcerpt || "")}</div>`
                          : ""
                      }

                      <p class="msw-comment-body">${esc(c.text)}</p>

                      <div class="msw-comment-actions">
                        ${
                          isStaffOnly
                            ? `<span class="tag-subtle tabular">${upvotes} dukungan</span>`
                            : `<button type="button" class="msw-act-btn ${upvoted ? "is-active" : ""}" data-upvote-id="${esc(c.id)}">
                                 ${upvoted ? "✓ Didukung" : "Dukung Poin"} (<span class="tabular">${upvotes}</span>)
                               </button>`
                        }
                        <button type="button" class="msw-act-btn" data-reply-id="${esc(c.id)}">Balas</button>
                        <button type="button" class="msw-act-btn is-flag" data-flag-comment="${esc(c.id)}" ${c.flagged ? "disabled" : ""}>
                          ${c.flagged ? "Dilaporkan" : "Laporkan"}
                        </button>
                      </div>
                    </article>`;
                  })
                  .join("")
          }
        </div>
      </section>
    </div>
  `;

  // Sync cooldown countdown button if user re-entered while cooling down
  mswStartCooldownTicker();

  const supportTopicBtn = document.getElementById("btn-support-topic");
  if (supportTopicBtn) {
    supportTopicBtn.addEventListener("click", () => {
      requireLoginOrRun("mendukung topik Forum Warga", () => {
        const already = state.supportedDiscussionIds.includes(d.id);
        openConfirmModal({
          title: already ? "Batalkan dukungan topik?" : "Dukung topik Forum Warga ini?",
          subtitle: `${d.id} · ${d.district}`,
          detailLabel: "Topik Forum Warga",
          detailText: d.title,
          confirmLabel: already ? "Ya, Batalkan Dukungan" : "Ya, Dukung Topik",
          confirmClass: already ? "btn-outline" : "btn-teal",
          onConfirm: () => {
            const idx = state.supportedDiscussionIds.indexOf(d.id);
            if (idx >= 0) {
              state.supportedDiscussionIds.splice(idx, 1);
              d.supportCount = Math.max(0, (d.supportCount || 1) - 1);
              showToast(`Dukungan pada ${d.id} dibatalkan.`);
            } else {
              state.supportedDiscussionIds.push(d.id);
              d.supportCount = (d.supportCount || 0) + 1;
              showToast(`Anda mendukung topik ${d.id}.`);
            }
            saveState();
            renderRoute();
          }
        });
      });
    });
  }

  document.getElementById("btn-flag-detail").addEventListener("click", () => {
    if (d.flagged) return;
    openFlagContentModal({
      title: "Laporkan Topik ke Moderasi",
      subtitle: `${d.id} · ${d.district}`,
      subjectLabel: "Topik yang dilaporkan",
      subjectText: d.title,
      onConfirm: ({ reason, detail }) => {
        d.flagged = true;
        d.flagReason = reason;
        d.flagDetail = detail;
        addAudit(`Topik ${d.id} dilaporkan (${reason})${detail ? `: ${detail}` : ""}.`);
        saveState();
        showToast("Laporan beserta alasan dikirim ke antrean Moderasi Admin.");
        renderRoute();
      }
    });
  });

  const mswFilterSel = document.getElementById("msw-filter-select");
  if (mswFilterSel) {
    mswFilterSel.addEventListener("change", (e) => {
      mswUi.filter = e.target.value;
      renderRoute();
    });
  }
  main.querySelectorAll("[data-msw-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mswUi.filter = btn.getAttribute("data-msw-filter");
      renderRoute();
    });
  });

  main.querySelectorAll("[data-stance]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mswUi.stance = btn.getAttribute("data-stance");
      main.querySelectorAll("[data-stance]").forEach((b) => {
        const active = b.getAttribute("data-stance") === mswUi.stance;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-checked", active ? "true" : "false");
      });
    });
  });

  const cancelReplyBtn = document.getElementById("msw-cancel-reply");
  if (cancelReplyBtn) {
    cancelReplyBtn.addEventListener("click", () => {
      mswUi.replyTo = null;
      document.getElementById("msw-reply-banner").hidden = true;
    });
  }

  main.querySelectorAll("[data-upvote-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-upvote-id");
      const target = allComments.find((x) => x.id === cid);
      if (!target) return;
      requireLoginOrRun("mendukung poin tanggapan", () => {
        const idx = state.supportedCommentIds.indexOf(cid);
        if (idx >= 0) {
          state.supportedCommentIds.splice(idx, 1);
          target.upvotes = Math.max(0, (target.upvotes || 1) - 1);
        } else {
          state.supportedCommentIds.push(cid);
          target.upvotes = (target.upvotes || 0) + 1;
        }
        saveState();
        renderRoute();
      });
    });
  });

  main.querySelectorAll("[data-reply-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-reply-id");
      const target = allComments.find((x) => x.id === cid);
      if (!target) return;
      const excerpt = target.text.length > 90 ? target.text.slice(0, 90) + "…" : target.text;
      mswUi.replyTo = { id: cid, authorLabel: target.authorLabel, excerpt };
      const banner = document.getElementById("msw-reply-banner");
      banner.hidden = false;
      banner.querySelector("strong").textContent = `Membalas ${target.authorLabel}`;
      banner.querySelector("span").textContent = excerpt;
      const ta = document.getElementById("comment-text");
      ta.focus();
      ta.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  main.querySelectorAll("[data-flag-comment]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-flag-comment");
      const target = allComments.find((x) => x.id === cid);
      if (!target || target.flagged) return;
      openFlagContentModal({
        title: "Laporkan Tanggapan ke Moderasi",
        subtitle: `Tanggapan oleh ${target.authorLabel}`,
        subjectLabel: "Kutipan tanggapan",
        subjectText: target.text.length > 140 ? target.text.slice(0, 140) + "…" : target.text,
        onConfirm: ({ reason, detail }) => {
          target.flagged = true;
          target.flagReason = reason;
          target.flagDetail = detail;
          addAudit(`Tanggapan ${cid} pada ${d.id} dilaporkan (${reason}).`);
          saveState();
          showToast("Tanggapan dilaporkan ke antrean Moderasi Admin.");
          renderRoute();
        }
      });
    });
  });

  const ta = document.getElementById("comment-text");
  const counter = document.getElementById("msw-char-count");
  const errEl = document.getElementById("err-comment");

  function setCommentError(msg) {
    setFieldError(ta, errEl, msg);
  }

  ta.addEventListener("input", () => {
    const len = ta.value.length;
    counter.textContent = `${len}/${MSW_MAX_LEN}`;
    counter.classList.toggle("is-warn", len >= MSW_MAX_LEN - 40);
    if (!errEl.hidden) setCommentError("");
  });

  document.getElementById("comment-form").addEventListener("submit", (e) => {
    e.preventDefault();
    setCommentError("");

    // 1. Honeypot anti-bot check
    const hpVal = (document.getElementById("msw-hp-website").value || "").trim();
    if (hpVal) {
      setCommentError("Pengiriman terdeteksi tidak wajar oleh sistem anti-spam.");
      return;
    }

    // 2. 3-second cooldown guard
    const remain = mswUi.lastSentAt + MSW_COOLDOWN_MS - Date.now();
    if (remain > 0) {
      const secs = Math.ceil(remain / 1000);
      setCommentError(`Tunggu ${secs} detik lagi sebelum mengirim tanggapan berikutnya (jeda anti-spam).`);
      mswStartCooldownTicker();
      return;
    }

    const text = ta.value.trim();

    // 3. Min / max length validation
    if (text.length < MSW_MIN_LEN) {
      setCommentError(`Tanggapan terlalu singkat (minimal ${MSW_MIN_LEN} karakter). Jelaskan usulan atau fakta lapangan Anda.`);
      ta.focus();
      return;
    }
    if (text.length > MSW_MAX_LEN) {
      setCommentError(`Tanggapan melebihi batas maksimal ${MSW_MAX_LEN} karakter.`);
      ta.focus();
      return;
    }

    // 4. Duplicate consecutive message guard
    const normText = text.toLowerCase().replace(/\s+/g, " ");
    if (mswUi.lastText && normText === mswUi.lastText) {
      setCommentError("Pesan yang sama persis baru saja Anda kirim. Tambahkan detail baru agar diskusi produktif.");
      return;
    }

    // 5. Link spam guard (max 2 links)
    const linkMatches = text.match(/(https?:\/\/|www\.)\S+/gi) || [];
    if (linkMatches.length > 2) {
      setCommentError("Maksimal 2 tautan dalam satu tanggapan untuk mencegah spam.");
      return;
    }

    // 6. Privacy / PII guard (16-digit NIK or raw phone number)
    if (/\b\d{16}\b/.test(text) || /(?:\+62|62|08)\d{8,12}\b/.test(text.replace(/[\s-]/g, ""))) {
      setCommentError("Demi privasi, jangan tuliskan NIK (16 digit) atau nomor HP pribadi di ruang musyawarah publik.");
      return;
    }

    requireLoginOrRun("mengirim tanggapan musyawarah", () => {
      const u = getUser();
      const isOfficialRole = u.role === "petugas" || u.role === "admin";
      d.comments.push({
        id: "c-" + Date.now(),
        authorLabel: u.role === "warga" ? "Warga Terverifikasi" : u.name,
        roleBadge: isOfficialRole ? "Tanggapan Resmi" : u.shortRole,
        stance: mswUi.stance,
        upvotes: 0,
        flagged: false,
        replyToAuthor: mswUi.replyTo ? mswUi.replyTo.authorLabel : null,
        replyToExcerpt: mswUi.replyTo ? mswUi.replyTo.excerpt : null,
        at: nowLabel(),
        text
      });

      if (isOfficialRole) {
        addNotification(`Tanggapan Resmi diterbitkan pada topik ${d.id}: "${d.title}".`, `#musyawarah/${d.id}`);
      }
      mswUi.lastSentAt = Date.now();
      mswUi.lastText = normText;
      mswUi.replyTo = null;
      saveState();
      updateChrome();
      showToast("Tanggapan terkirim. Jeda kirim 3 detik aktif.");
      renderRoute();
    });
  });
}

/* ========================================================================
   VIEW 5C: KOMUNITAS & KERJA BAKTI (#komunitas)
   ======================================================================== */
