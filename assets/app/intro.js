"use strict";
/* ==========================================================================
   CIVORA — Intro Curtain with Shared-Element FLIP C-Pin Handoff
   Sequence:
     1. Curtain & brand draw in (0–2800ms)
     2. Wordmark/tagline/bar slide & fade out; navy curtains open left/right
     3. Intro C-Pin smoothly flies & scales directly into the Hero 3D C-Pin
        slot on #beranda, crossfading into the floating 3D emblem
   ========================================================================== */

  let introTimers = [];
  let activeFlyer = null;

  function clearIntroFlyer() {
    if (activeFlyer && activeFlyer.parentNode) {
      activeFlyer.parentNode.removeChild(activeFlyer);
    }
    activeFlyer = null;
    const heroVis = document.querySelector(".drb-hero-visual");
    if (heroVis) {
      heroVis.classList.remove("is-awaiting-intro");
    }
  }

  function finishIntro() {
    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
    clearIntroFlyer();
    const intro = document.getElementById("intro");
    document.documentElement.classList.remove("intro-lock");
    if (intro) {
      intro.classList.remove("is-open", "is-handoff");
      intro.hidden = true;
    }
    try { sessionStorage.setItem("civora_intro_seen", "1"); } catch (_) {}
  }

  function playIntroCurtain(force) {
    const intro = document.getElementById("intro");
    if (!intro) return;
    if (!force) {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishIntro();
        return;
      }
      try {
        if (sessionStorage.getItem("civora_intro_seen") === "1") {
          finishIntro();
          return;
        }
      } catch (_) {}
    }

    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
    clearIntroFlyer();

    intro.classList.remove("is-open", "is-handoff");
    intro.hidden = false;
    document.documentElement.classList.add("intro-lock");
    const clone = intro.cloneNode(true);
    intro.parentNode.replaceChild(clone, intro);
    const skip = clone.querySelector("#intro-skip-btn");
    if (skip) skip.addEventListener("click", finishIntro);

    // Pre-mark hero 3D C-Pin so it waits cleanly for the flying C-Pin to land
    const heroVis = document.querySelector(".drb-hero-visual");
    if (heroVis) heroVis.classList.add("is-awaiting-intro");

    // Step 2 (2800ms): Fade out wordmark/tagline/bar + open curtains + launch FLIP C-Pin
    introTimers.push(setTimeout(() => {
      const markEl = clone.querySelector(".intro-mark");
      const targetImg = document.querySelector(".drb-cpin-3d-img");
      const fromRect = markEl ? markEl.getBoundingClientRect() : null;
      const toRect = targetImg ? targetImg.getBoundingClientRect() : null;

      clone.classList.add("is-handoff");

      if (markEl && fromRect && toRect && toRect.width > 0 && toRect.height > 0) {
        const flyer = document.createElement("div");
        flyer.className = "cpin-flyer";
        flyer.setAttribute("aria-hidden", "true");
        flyer.style.left = `${fromRect.left}px`;
        flyer.style.top = `${fromRect.top}px`;
        flyer.style.width = `${fromRect.width}px`;
        flyer.style.height = `${fromRect.height}px`;
        flyer.innerHTML = `
          <svg viewBox="0 0 100 100" width="100%" height="100%">
            <path d="M76.05 28.14 A34 34 0 1 0 76.05 71.86" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" />
            <path fill-rule="evenodd" fill="#F2994A" d="M50 70 C50 70 37 56 37 46 A13 13 0 0 1 63 46 C63 56 50 70 50 70Z M50 41 a5 5 0 1 0 0.01 0Z" />
            <circle cx="84" cy="50" r="6" fill="#3CC7BC" />
          </svg>
        `;
        document.body.appendChild(flyer);
        activeFlyer = flyer;
        markEl.style.opacity = "0";

        // Open curtains slightly after wordmark begins sliding away
        introTimers.push(setTimeout(() => {
          clone.classList.add("is-open");
        }, 180));

        // Calculate exact center-to-center delta & scale to land on the 3D C-Pin
        const fromCx = fromRect.left + fromRect.width / 2;
        const fromCy = fromRect.top + fromRect.height / 2;
        const toCx = toRect.left + toRect.width / 2;
        const toCy = toRect.top + toRect.height / 2;
        const dx = toCx - fromCx;
        const dy = toCy - fromCy;
        const targetVisualSize = Math.min(toRect.width, toRect.height) * 0.72;
        const scale = Math.max(0.5, targetVisualSize / Math.max(1, fromRect.width));

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (activeFlyer !== flyer) return;
            flyer.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
          });
        });

        // Crossfade smoothly into the real floating 3D C-Pin as it approaches
        introTimers.push(setTimeout(() => {
          const hv = document.querySelector(".drb-hero-visual");
          if (hv) hv.classList.remove("is-awaiting-intro");
          if (activeFlyer === flyer) flyer.classList.add("is-fading");
        }, 980));
      } else {
        clone.classList.add("is-open");
        if (heroVis) heroVis.classList.remove("is-awaiting-intro");
      }
    }, 2800));

    // Step 3 (4700ms): Clean up completely
    introTimers.push(setTimeout(finishIntro, 4700));
  }
