"use strict";
  function renderActionCampaignsView(main) {
    const u = getUser();
    const isStaffOnly = u.role === "petugas" || u.role === "admin";
    const campaigns = state.campaigns || DATA.CAMPAIGNS;
    const tuntasList = state.reports.filter((r) => r.status === "tuntas");

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Kampanye Warga &amp; Arsip Bukti Tuntas</h1>
            <p>Gerakan kolaboratif berbasis data laporan lapangan serta dokumentasi penyelesaian terbuka yang dapat diverifikasi publik.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Buka Peta Laporan</a>
        </div>

        <div class="section-head"><h2>Kampanye Kolaboratif (${campaigns.length})</h2></div>
        <div class="grid-cards" style="margin-bottom:28px;">
          ${campaigns
            .map((cmp) => {
              const joined = (state.joinedCampaignIds || []).includes(cmp.id);
              const isFull = !joined && cmp.volunteers >= cmp.quota;
              return `
                <article class="svc-digital-card">
                  <div class="svc-digital-media">
                    <img src="${esc(cmp.photo)}" alt="${esc(cmp.title)}" width="380" height="240" loading="lazy" />
                  </div>
                  <div class="svc-digital-body">
                    <div>
                      <div class="ledger-top" style="margin-bottom:6px;">
                        <span class="badge badge-tuntas">${esc(cmp.status)}</span>
                        <span class="tag-subtle">${esc(cmp.district)}</span>
                        ${isFull ? `<span class="badge badge-ditolak">Kuota Penuh</span>` : ""}
                      </div>
                      <h3 style="margin-bottom:6px;">${esc(cmp.title)}</h3>
                      <p style="font-size:var(--text-xs); margin-bottom:10px;">${esc(cmp.summary)}</p>
                      <div class="bar-row">
                        <div class="bar-row-head"><span>Cakupan: ${esc(cmp.targetLabel)}</span><span class="tabular">${cmp.progress}%</span></div>
                        <div class="bar-track"><div class="bar-fill" style="width:${cmp.progress}%; background:var(--teal-700);"></div></div>
                      </div>
                    </div>
                    <div class="svc-foot">
                      <span class="tag-subtle tabular"><strong>${cmp.volunteers}</strong>/${cmp.quota} relawan warga</span>
                      ${
                        isStaffOnly
                          ? `<span class="tag-subtle">Relawan khusus Warga</span>`
                          : isFull
                            ? `<button type="button" class="btn btn-outline btn-sm" disabled>Kuota Penuh</button>`
                            : `<button type="button" class="btn ${joined ? "btn-teal" : "btn-primary"} btn-sm" data-join-cmp="${esc(cmp.id)}">${joined ? "Terdaftar Relawan" : "Daftar Relawan"}</button>`
                      }
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>

        <div class="section-head">
          <h2>Arsip Bukti Tuntas Terbuka (${tuntasList.length})</h2>
          <span class="tag-subtle">Dapat disanggah warga dalam [BATAS SANGGAH] bila belum sesuai</span>
        </div>
        <div class="grid-cards">
          ${tuntasList
            .map(
              (r) => `
              <article class="panel">
                ${
                  r.beforePhoto && r.afterPhoto
                    ? `<div style="display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); aspect-ratio:16/8;">
                         <div style="position:relative; overflow:hidden;"><img src="${esc(r.beforePhoto)}" alt="Kondisi sebelum ${esc(r.id)}" width="360" height="180" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" /><span class="compare-label compare-label-left">Sebelum</span></div>
                         <div style="position:relative; overflow:hidden;"><img src="${esc(r.afterPhoto)}" alt="Kondisi sesudah ${esc(r.id)}" width="360" height="180" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" /><span class="compare-label compare-label-right">Sesudah</span></div>
                       </div>`
                    : ""
                }
                <div style="padding:var(--s-4); display:flex; flex-direction:column; gap:8px;">
                  <div class="ledger-top">
                    <span class="dossier-code">${esc(r.id)}</span>
                    ${renderStatusBadge(r.status)}
                    <span class="tag-subtle">&middot; ${esc(r.assignedTo)}</span>
                  </div>
                  <h3 style="font-size:var(--text-base);">${esc(r.title)}</h3>
                  <div class="svc-foot">
                    <span class="tag-subtle">${esc(r.district)}</span>
                    <a href="#laporan/${esc(r.id)}" class="btn btn-outline btn-sm">Periksa Slider &amp; Jejak Audit</a>
                  </div>
                </div>
              </article>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    document.querySelectorAll("[data-join-cmp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-join-cmp");
        const cmp = (state.campaigns || []).find((x) => x.id === id);
        if (!cmp) return;
        const curU = getUser();
        if (curU.role === "admin" || curU.role === "petugas") {
          showToast("Pendaftaran relawan kampanye khusus untuk akun Warga & Komunitas.");
          return;
        }
        requireLoginOrRun("mendaftar sebagai relawan kampanye", () => {
          state.joinedCampaignIds = state.joinedCampaignIds || [];
          const already = state.joinedCampaignIds.includes(id);
          if (!already && cmp.volunteers >= cmp.quota) {
            showToast(`Kuota relawan untuk ${cmp.title} sudah penuh (${cmp.volunteers}/${cmp.quota}).`, "warning");
            return;
          }
          openWaGroupJoinModal({
            already,
            entityLabel: "Relawan Kampanye",
            title: cmp.title,
            subtitle: `${cmp.district} · ${cmp.organizer}`,
            description: cmp.summary,
            photo: cmp.photo || "",
            waUrl: cmp.waGroupUrl || `https://chat.whatsapp.com/CivoraAksi${cmp.id.replace(/[^A-Za-z0-9]/g, "")}`,
            groupName: `Relawan ${cmp.district}`,
            statsText: `${cmp.volunteers}/${cmp.quota} relawan terdaftar`,
            onJoin: () => {
              if (!state.joinedCampaignIds.includes(id)) {
                state.joinedCampaignIds.push(id);
                cmp.volunteers += 1;
              }
              addAudit(`Warga masuk grup WA & mendaftar relawan ${cmp.title}.`);
              addNotification(`Terkonfirmasi sebagai relawan "${cmp.title}" (${cmp.district}) melalui Grup WhatsApp.`, "#aksi");
              saveState();
              updateChrome();
              showToast(`Terdaftar relawan: ${cmp.title}. Notifikasi telah dikirim.`);
              renderRoute();
            },
            onLeave: () => {
              openConfirmModal({
                title: "Batalkan pendaftaran relawan?",
                subtitle: `${cmp.district} · ${cmp.organizer}`,
                detailLabel: cmp.title,
                confirmLabel: "Ya, Batalkan",
                confirmClass: "btn-danger-solid",
                onConfirm: () => {
                  state.joinedCampaignIds = state.joinedCampaignIds.filter((x) => x !== id);
                  cmp.volunteers = Math.max(0, cmp.volunteers - 1);
                  addNotification(`Pendaftaran relawan "${cmp.title}" dibatalkan.`, "#aksi");
                  saveState();
                  updateChrome();
                  showToast("Pendaftaran relawan dibatalkan.");
                  renderRoute();
                }
              });
            }
          });
        });
      });
    });
  }

  /* ========================================================================
     VIEW 5E: SEBARAN & ANALITIK WILAYAH (#analitik)
     Research Basis: Every chart/table answers a concrete operational question
     ======================================================================== */
