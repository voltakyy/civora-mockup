"use strict";
/* ==========================================================================
   CIVORA — Intro Curtain with 4-Frame 3D Stop-Motion C-Pin FLIP Handoff
   All 4 frames are preloaded in GPU memory for silky-smooth zero-flicker
   crossfading as the emblem glides & rotates straight into the Hero slot:
     Frame 1 (civora-cpin-f1.jpg) -> Straight-on 0° satin matte
     Frame 2 (civora-cpin-f2.jpg) -> Gentle ~7-10° tilt, depth awakening
     Frame 3 (civora-cpin-f3.jpg) -> ~12° tilt with soft diagonal shimmer
     Frame 4 (civora-cpin-3d.jpg) -> Full glossy hero 3D C-Pin floating
   ========================================================================== */

  const CPIN_FRAMES = [
    "assets/img/civora-cpin-f1.jpg",
    "assets/img/civora-cpin-f2.jpg",
    "assets/img/civora-cpin-f3.jpg",
    "assets/img/civora-cpin-3d.jpg"
  ];

  // Warm browser image cache early for zero-stutter stop-motion
  (function preloadCpinFrames() {
    CPIN_FRAMES.forEach((src) => {
      const im = new Image();
      im.src = src;
      if (im.decode) im.decode().catch(() => {});
    });
  })();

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

    // Hold real hero 3D C-Pin hidden cleanly until the flying 3D C-Pin lands
    const heroVis = document.querySelector(".drb-hero-visual");
    if (heroVis) heroVis.classList.add("is-awaiting-intro");

    // 2600ms: Begin graceful handoff (text slides out -> curtains open -> 4-frame 3D glide)
    introTimers.push(setTimeout(() => {
      const markEl = clone.querySelector(".intro-mark");
      const targetImg = document.querySelector(".drb-cpin-3d-img");
      const fromRect = markEl ? markEl.getBoundingClientRect() : null;
      const toRect = targetImg ? targetImg.getBoundingClientRect() : null;

      clone.classList.add("is-handoff");

      if (markEl && fromRect && toRect && toRect.width > 0 && toRect.height > 0) {
        // Spawn flyer at EXACT hero dimensions, scaled down to match intro mark position
        const targetW = toRect.width;
        const targetH = toRect.height;
        const flyer = document.createElement("div");
        flyer.className = "cpin-flyer is-3d-frames";
        flyer.setAttribute("aria-hidden", "true");
        flyer.style.left = `${toRect.left}px`;
        flyer.style.top = `${toRect.top}px`;
        flyer.style.width = `${targetW}px`;
        flyer.style.height = `${targetH}px`;

        flyer.innerHTML = CPIN_FRAMES.map(
          (src, idx) => `<img src="${src}" alt="" class="cpin-frame ${idx === 0 ? "is-active" : ""}" data-frame="${idx}" decoding="sync" />`
        ).join("");

        // Initial FLIP transform: place flyer dead-center on the intro mark
        const fromCx = fromRect.left + fromRect.width / 2;
        const fromCy = fromRect.top + fromRect.height / 2;
        const toCx = toRect.left + toRect.width / 2;
        const toCy = toRect.top + toRect.height / 2;
        const startDx = fromCx - toCx;
        const startDy = fromCy - toCy;
        const startScale = Math.max(0.22, (fromRect.width * 1.38) / Math.max(1, targetW));

        flyer.style.transition = "none";
        flyer.style.transform = `translate3d(${startDx}px, ${startDy}px, 0) scale(${startScale})`;
        flyer.style.opacity = "0";
        document.body.appendChild(flyer);
        activeFlyer = flyer;

        // Crossfade intro SVG mark into 3D Frame 1 seamlessly
        requestAnimationFrame(() => {
          flyer.style.transition = "opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)";
          flyer.style.opacity = "1";
          markEl.style.transition = "opacity 280ms ease";
          markEl.style.opacity = "0";
        });

        const setFrame = (frameIdx) => {
          if (activeFlyer !== flyer) return;
          flyer.querySelectorAll(".cpin-frame").forEach((img, i) => {
            img.classList.toggle("is-active", i <= frameIdx);
          });
        };

        // 220ms: Open curtains + start silky FLIP glide to exact landing spot (0, 0, scale 1)
        introTimers.push(setTimeout(() => {
          clone.classList.add("is-open");
          flyer.style.transition = "transform 1380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease";
          flyer.style.transform = "translate3d(0px, 0px, 0) scale(1)";
        }, 220));

        // Frame 2 (~7-10° turn awakening)
        introTimers.push(setTimeout(() => setFrame(1), 500));

        // Frame 3 (~12° tilt with soft diagonal glass shimmer)
        introTimers.push(setTimeout(() => setFrame(2), 880));

        // Frame 4 (full glossy hero render)
        introTimers.push(setTimeout(() => setFrame(3), 1240));

        // Seamless pixel-identical handoff to real floating hero 3D C-Pin
        introTimers.push(setTimeout(() => {
          const hv = document.querySelector(".drb-hero-visual");
          if (hv) hv.classList.remove("is-awaiting-intro");
          if (activeFlyer === flyer) flyer.classList.add("is-fading");
        }, 1620));
      } else {
        clone.classList.add("is-open");
        if (heroVis) heroVis.classList.remove("is-awaiting-intro");
      }
    }, 2600));

    // Clean finish after glide & crossfade complete
    introTimers.push(setTimeout(finishIntro, 4750));
  }
