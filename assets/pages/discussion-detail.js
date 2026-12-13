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
  collapsedThreads: {},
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

  // Build nested reply tree (parent -> children), promoting orphans if parent filtered out
  const nodeMap = new Map();
  filtered.forEach((item) => {
    nodeMap.set(item.raw.id, { ...item, children: [] });
  });
  const roots = [];
  nodeMap.forEach((node) => {
    const pid = node.raw.replyToId;
    if (pid && nodeMap.has(pid) && pid !== node.raw.id) {
      nodeMap.get(pid).children.push(node);
    } else {
      roots.push(node);
    }
  });
  // Sort roots so official responses stay visible near the top
  roots.sort((a, b) => Number(b.official) - Number(a.official));

  function countDescendants(node) {
    return node.children.reduce((sum, ch) => sum + 1 + countDescendants(ch), 0);
  }

  function getCommentDepth(c, mapById, seen = new Set()) {
    if (typeof c.depth === "number") return Math.min(3, Math.max(0, c.depth));
    if (!c.replyToId || !mapById.has(c.replyToId) || seen.has(c.id)) return 0;
    seen.add(c.id);
    return Math.min(3, getCommentDepth(mapById.get(c.replyToId), mapById, seen) + 1);
  }

  function renderCommentNode(node, depth) {
    const { raw: c, stance, official, upvotes, children } = node;
    const sm = mswGetStanceMeta(stance);
    const upvoted = state.supportedCommentIds.includes(c.id);
    const descCount = countDescendants(node);
    const isCollapsed = Boolean(mswUi.collapsedThreads[c.id]);
    const isReplyTarget = mswUi.replyTo && mswUi.replyTo.id === c.id;
    const showOrphanQuote = Boolean(c.replyToAuthor && depth === 0);
    const cappedDepth = Math.min(depth, 3);

    return `
      <div class="msw-thread-node depth-${cappedDepth}">
        <article class="msw-comment-card ${official ? "is-official" : ""} ${depth > 0 ? "is-reply" : ""} ${isReplyTarget ? "is-reply-target" : ""}" data-comment-id="${esc(c.id)}">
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
            showOrphanQuote
              ? `<div class="msw-quote-box"><strong>Membalas ${esc(c.replyToAuthor)}:</strong> ${esc(c.replyToExcerpt || "")}</div>`
              : depth > 0 && c.replyToAuthor
                ? `<div class="msw-reply-tag">Membalas <strong>${esc(c.replyToAuthor)}</strong></div>`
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
            ${
              descCount > 0
                ? `<button type="button" class="msw-act-btn msw-thread-toggle" data-toggle-thread="${esc(c.id)}" aria-expanded="${!isCollapsed}">
                     ${isCollapsed ? `+ Lihat ${descCount} balasan` : `− Sembunyikan ${descCount} balasan`}
                   </button>`
                : ""
            }
            <button type="button" class="msw-act-btn is-flag" data-flag-comment="${esc(c.id)}" ${c.flagged ? "disabled" : ""}>
              ${c.flagged ? "Dilaporkan" : "Laporkan"}
            </button>
          </div>
        </article>
        ${
          children.length > 0 && !isCollapsed
            ? `<div class="msw-thread-children" role="group" aria-label="Balasan untuk ${esc(c.authorLabel)}">
                 ${children.map((ch) => `<div class="msw-thread-branch">${renderCommentNode(ch, depth + 1)}</div>`).join("")}
               </div>`
            : ""
        }
      </div>
    `;
  }

  const sorted = filtered;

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

      <article class="panel msw-topic-card msw-topic-compact">
        <div class="msw-topic-compact-body">
          <h1 class="msw-topic-title">${esc(d.title)}</h1>
          <p class="msw-topic-body">${esc(d.body)}</p>
          <div class="msw-topic-meta">
            <span>Dibuka oleh <strong>${esc(d.authorLabel)}</strong></span>
            <span aria-hidden="true">&middot;</span>
            <span class="tabular">${esc(d.createdAt)}</span>
            <span aria-hidden="true">&middot;</span>
            <span class="tabular"><strong>${stats.total}</strong> tanggapan (${stats.resmi} resmi &middot; ${stats.usulan} usulan &middot; ${stats.totalUpvotes} dukungan poin)</span>
          </div>
        </div>
        <div class="msw-topic-quick-bar">
          <details class="msw-rules-inline">
            <summary class="msw-rules-inline-sum">Aturan Forum &amp; Anti-Spam (Jeda 3 dtk &middot; Tanpa NIK/HP)</summary>
            <ul class="msw-rules-list" style="margin-top:8px;">
              <li><strong>Jeda kirim 3 detik:</strong> Tombol kirim otomatis terkunci 3 detik setelah mengirim untuk mencegah spam/bot.</li>
              <li><strong>Panjang 10–500 karakter:</strong> Fokus pada fakta, lokasi, atau usulan solusi terkait topik ini.</li>
              <li><strong>Tanpa spam &amp; data pribadi:</strong> Pesan berulang, >2 tautan, NIK (16 digit), dan nomor HP pribadi ditolak otomatis.</li>
            </ul>
          </details>
          <button type="button" class="btn btn-primary btn-sm msw-jump-compose" id="msw-jump-compose">Tulis Tanggapan</button>
        </div>
      </article>

      <div class="msw-room-grid">
        <section class="panel msw-chat-col" aria-labelledby="msw-list-heading">
          <div class="panel-head" style="flex-wrap:wrap; gap:8px;">
            <h2 class="panel-title" id="msw-list-heading">Diskusi Warga (${sorted.length}/${stats.total})</h2>
            <select class="select msw-inline-filter" id="msw-filter-select" aria-label="Filter tanggapan">
              ${filterChips
                .map(
                  (f) => `<option value="${f.id}" ${mswUi.filter === f.id ? "selected" : ""}>${esc(f.label)}</option>`
                )
                .join("")}
            </select>
          </div>

          <div class="msw-comment-list">
            ${
              roots.length === 0
                ? `<div class="msw-empty"><p style="margin-bottom:10px;">Belum ada tanggapan pada filter ini.</p><button type="button" class="btn btn-outline btn-sm" data-msw-filter="all">Tampilkan Semua Tanggapan</button></div>`
                : roots.map((node) => renderCommentNode(node, 0)).join("")
            }
          </div>
        </section>

        <aside class="panel msw-composer-panel msw-composer-sticky" id="msw-composer-panel" aria-labelledby="msw-composer-heading">
          <div class="panel-head">
            <h2 class="panel-title" id="msw-composer-heading">Kirim Tanggapan</h2>
            <span class="tag-subtle">Anti-spam 3 dtk</span>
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
                <label class="field-label" for="msw-stance-select">Jenis Tanggapan</label>
                <select class="select" id="msw-stance-select" aria-label="Pilih jenis tanggapan">
                  ${MSW_STANCES.map(
                    (st) => `<option value="${st.id}" ${mswUi.stance === st.id ? "selected" : ""}>${esc(st.label)}</option>`
                  ).join("")}
                </select>
              </div>

              <div class="msw-honeypot" aria-hidden="true">
                <label for="msw-hp-website">Kosongkan kolom ini</label>
                <input type="text" id="msw-hp-website" name="website_hp" tabindex="-1" autocomplete="off" />
              </div>

              <div class="field">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <label class="field-label" for="comment-text" style="margin:0;">Isi Tanggapan</label>
                  <span class="msw-char-count tabular" id="msw-char-count">0/${MSW_MAX_LEN}</span>
                </div>
                <textarea class="textarea msw-textarea" id="comment-text" rows="4" maxlength="${MSW_MAX_LEN}" placeholder="Tulis fakta lapangan, lokasi, atau usulan solusi (10–500 karakter)."></textarea>
                <span class="field-error" id="err-comment" hidden></span>
              </div>

              <button type="submit" class="btn btn-primary btn-block" id="msw-submit-btn">Kirim Tanggapan</button>
            </form>
          </div>
        </aside>
      </div>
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

  const stanceSel = document.getElementById("msw-stance-select");
  if (stanceSel) {
    stanceSel.addEventListener("change", (e) => {
      mswUi.stance = e.target.value;
    });
  }
  const jumpComposeBtn = document.getElementById("msw-jump-compose");
  if (jumpComposeBtn) {
    jumpComposeBtn.addEventListener("click", () => {
      const box = document.getElementById("comment-text");
      if (box) {
        box.scrollIntoView({ behavior: "smooth", block: "center" });
        box.focus();
      }
    });
  }

  const cancelReplyBtn = document.getElementById("msw-cancel-reply");
  if (cancelReplyBtn) {
    cancelReplyBtn.addEventListener("click", () => {
      mswUi.replyTo = null;
      document.getElementById("msw-reply-banner").hidden = true;
      main.querySelectorAll(".msw-comment-card.is-reply-target").forEach((el) => el.classList.remove("is-reply-target"));
    });
  }

  main.querySelectorAll("[data-toggle-thread]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.getAttribute("data-toggle-thread");
      mswUi.collapsedThreads[cid] = !mswUi.collapsedThreads[cid];
      renderRoute();
    });
  });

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
      delete mswUi.collapsedThreads[cid];
      main.querySelectorAll(".msw-comment-card.is-reply-target").forEach((el) => el.classList.remove("is-reply-target"));
      const card = main.querySelector(`.msw-comment-card[data-comment-id="${cid}"]`);
      if (card) card.classList.add("is-reply-target");
      const banner = document.getElementById("msw-reply-banner");
      banner.hidden = false;
      banner.querySelector("strong").textContent = `Membalas ${target.authorLabel}`;
      banner.querySelector("span").textContent = excerpt;
      const ta = document.getElementById("comment-text");
      ta.focus();
      if (window.innerWidth < 1024) {
        ta.scrollIntoView({ behavior: "smooth", block: "center" });
      }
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
      const isOfficialRole = u.role === "petugas" || u.role === "admin" || u.role === "komunitas";
      // Lampiran A: cap nesting at depth 3; replies to depth-3 become siblings at depth 3
      const byId = new Map(allComments.map((x) => [x.id, x]));
      let targetReplyId = mswUi.replyTo ? mswUi.replyTo.id : null;
      let computedDepth = 0;
      if (targetReplyId && byId.has(targetReplyId)) {
        const parent = byId.get(targetReplyId);
        const parentDepth = getCommentDepth(parent, byId);
        if (parentDepth >= 3) {
          computedDepth = 3;
          targetReplyId = parent.replyToId || parent.id;
        } else {
          computedDepth = parentDepth + 1;
        }
      }
      d.comments.push({
        id: "c-" + Date.now(),
        topicId: d.id,
        authorId: u.id || "guest",
        authorRole: u.role,
        replyToId: targetReplyId,
        depth: computedDepth,
        isOfficial: isOfficialRole,
        moderation: "aktif",
        authorLabel: u.role === "warga" ? "Warga Terverifikasi" : u.name,
        roleBadge: (u.role === "petugas" || u.role === "admin") ? "Tanggapan Resmi" : u.shortRole,
        stance: mswUi.stance,
        upvotes: 0,
        flagged: false,
        replyToAuthor: mswUi.replyTo ? mswUi.replyTo.authorLabel : null,
        replyToExcerpt: mswUi.replyTo ? mswUi.replyTo.excerpt : null,
        at: nowLabel(),
        text
      });

      if (u.role === "petugas" || u.role === "admin") {
        addNotification(`Tanggapan Resmi diterbitkan pada topik ${d.id}: "${d.title}".`, `#musyawarah/${d.id}`, null, ["warga-1", "komunitas-1"]);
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
