"use strict";
  function renderCommunitiesView(main) {
    const u = getUser();
    const isStaffOnly = u.role === "petugas" || u.role === "admin";
    const list = state.communities || DATA.COMMUNITIES;

    main.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div>
            <h1>Komunitas Lapangan Kota Semarang</h1>
            <p>Pengurus RT/RW dan relawan wilayah yang menjadi penghubung verifikasi lapangan antara warga dan dinas teknis Kota Semarang.</p>
          </div>
          <a href="#peta" class="btn btn-outline btn-sm">Pantau Peta Laporan</a>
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
  }

  /* ========================================================================
     VIEW 5D: KAMPANYE & BUKTI TUNTAS (#aksi)
     ======================================================================== */
