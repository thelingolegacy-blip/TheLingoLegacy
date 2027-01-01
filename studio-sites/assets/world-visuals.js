(() => {
  const worldIconBase = document.querySelector('script[src*="world-visuals.js"]')?.src.replace(/world-visuals\.js.*$/, "world-icons.svg") || "/assets/world-icons.svg";
  const KEY = "lingo-studio-audio";
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const world = document.body?.dataset.lingoWorld || "legacy";
  let audioCtx = null;
  let soundOn = false;

  const tones = {
    legacy: [480, 0.07, "sine"],
    lane: [349, 0.08, "triangle"],
    slots: [440, 0.09, "sine"],
    tml: [523, 0.1, "triangle"],
    arcade: [392, 0.09, "sine"],
    library: [330, 0.09, "sine"],
    kotton: [620, 0.08, "triangle"],
    media: [294, 0.09, "sine"],
    ai: [554, 0.07, "sine"],
    community: [415, 0.08, "triangle"],
    studio: [466, 0.08, "sine"],
    worlds: [480, 0.07, "sine"]
  };

  const readSound = () => {
    try { return window.localStorage.getItem(KEY) === "on"; } catch { return false; }
  };
  const writeSound = (on) => {
    try { window.localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* Session only. */ }
  };

  const playTone = () => {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      const [freq, duration, type] = tones[world] || tones.legacy;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.05, audioCtx.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration + 0.02);
    } catch {
      /* Visuals stay available if audio cannot start. */
    }
  };

  const setMotionPaused = (paused) => {
    document.documentElement.dataset.motionPaused = paused ? "true" : "false";
    document.querySelectorAll("[data-motion-toggle], .ll-motion-toggle, .studio-motion-control, .world-motion-toggle").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(paused));
      btn.textContent = paused ? "Resume motion" : "Pause motion";
    });
  };

  const syncSoundButtons = () => {
    document.querySelectorAll(".world-sound-toggle, [data-sound], .ll-audio-toggle").forEach((btn) => {
      if (btn.classList.contains("ll-audio-toggle")) return;
      btn.setAttribute("aria-pressed", String(soundOn));
      if (btn.hasAttribute("data-sound")) btn.textContent = soundOn ? "Sound: On" : "Sound: Off";
      else if (btn.classList.contains("world-sound-toggle")) btn.textContent = soundOn ? "Sound on" : "Sound off";
    });
  };

  const ensureBackdrop = () => {
    if (document.querySelector(".world-backdrop")) return;
    const layer = document.createElement("div");
    layer.className = "world-backdrop";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = "<i class=\"a\"></i><i class=\"b\"></i><i class=\"c\"></i>";
    document.body.prepend(layer);
  };

  const ensureSound = () => {
    if (document.querySelector(".world-sound-toggle, [data-sound], .ll-audio-toggle, [data-studio-audio], #soundToggle")) {
      syncSoundButtons();
      return;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "world-sound-toggle";
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "Sound off";
    document.body.append(btn);
  };

  const ensureMotion = () => {
    if (document.querySelector("[data-motion-toggle], .ll-motion-toggle, .studio-motion-control")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "world-motion-toggle";
    btn.dataset.motionToggle = "";
    btn.setAttribute("aria-pressed", reduced ? "true" : "false");
    btn.textContent = reduced ? "Resume motion" : "Pause motion";
    document.body.append(btn);
  };

  const hideDuplicateOsSound = () => {
    const osSound = document.querySelector("[data-os-toggle-sound]");
    if (osSound && document.querySelector(".world-sound-toggle, [data-sound], .ll-audio-toggle, #soundToggle")) osSound.hidden = true;
  };

  soundOn = readSound();
  if (reduced) setMotionPaused(true);
  ensureBackdrop();
  ensureSound();
  ensureMotion();
  syncSoundButtons();
  hideDuplicateOsSound();
  window.setTimeout(hideDuplicateOsSound, 300);

  document.addEventListener("click", (event) => {
    const soundBtn = event.target.closest(".world-sound-toggle");
    if (soundBtn) {
      soundOn = !soundOn;
      writeSound(soundOn);
      syncSoundButtons();
      if (soundOn) playTone();
      return;
    }
    if (event.target.closest("[data-sound], .ll-audio-toggle, [data-studio-audio]")) {
      window.setTimeout(() => {
        const studioBtn = document.querySelector("[data-sound], .ll-audio-toggle, [data-studio-audio]");
        const label = studioBtn?.textContent || "";
        if (/sound:\s*off|sound off/i.test(label)) soundOn = false;
        else if (/sound:\s*on|sound on/i.test(label)) soundOn = true;
        else soundOn = studioBtn?.getAttribute("aria-pressed") === "true";
        studioBtn?.setAttribute("aria-pressed", String(soundOn));
        writeSound(soundOn);
      }, 0);
      return;
    }
    const motionBtn = event.target.closest("[data-motion-toggle], .world-motion-toggle");
    if (motionBtn && motionBtn.classList.contains("world-motion-toggle")) {
      setMotionPaused(document.documentElement.dataset.motionPaused !== "true");
      return;
    }
    const interactive = event.target.closest("a.button, button, .world-btn, .card, .tile, .btn");
    if (interactive && !document.body.classList.contains("lingo-flagship")) playTone();
  });

  document.addEventListener("pointerenter", (event) => {
    const interactive = event.target.closest?.("a.button, .world-btn, .card, .tile, .btn");
    if (interactive && !document.body.classList.contains("lingo-flagship")) playTone();
  }, true);

  window.LingoWorldVisuals = { playTone, version: "1.0.0" };
})();
