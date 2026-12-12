"use strict";
  window.addEventListener("keydown", (e) => {
    const intro = document.getElementById("intro");
    if (e.key === "Escape" && intro && !intro.hidden) {
      finishIntro();
    }
  });

  document.querySelectorAll("[data-scroll-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-sec");
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const demoBtn = document.getElementById("open-demo-mode-btn");
  if (demoBtn) demoBtn.addEventListener("click", openDemoModeModal);

  const syncTopbarScroll = () => {
    const tb = document.querySelector(".topbar");
    if (!tb) return;
    tb.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", syncTopbarScroll, { passive: true });
  window.addEventListener("hashchange", () => {
    renderRoute();
    syncTopbarScroll();
  });
  window.addEventListener("DOMContentLoaded", () => {
    const hasHash = Boolean(window.location.hash && window.location.hash !== "#");
    if (!hasHash) window.location.hash = "#beranda";
    renderRoute();
    syncTopbarScroll();
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") {
      finishIntro();
      openDemoModeModal();
    } else if (parseHash().name === "beranda") {
      playIntroCurtain(false);
    }
  });
