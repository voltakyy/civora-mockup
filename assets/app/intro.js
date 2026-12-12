"use strict";
  let introTimers = [];
  function finishIntro() {
    introTimers.forEach((t) => clearTimeout(t));
    introTimers = [];
    const intro = document.getElementById("intro");
    document.documentElement.classList.remove("intro-lock");
    if (intro) {
      intro.classList.remove("is-open");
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
    // Reset animations cleanly on replay
    intro.classList.remove("is-open");
    intro.hidden = false;
    document.documentElement.classList.add("intro-lock");
    const clone = intro.cloneNode(true);
    intro.parentNode.replaceChild(clone, intro);
    const skip = clone.querySelector("#intro-skip-btn");
    if (skip) skip.addEventListener("click", finishIntro);

    introTimers.push(setTimeout(() => {
      clone.classList.add("is-open");
    }, 3400));
    introTimers.push(setTimeout(finishIntro, 4750));
  }

