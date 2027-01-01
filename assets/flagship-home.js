(() => {
  const search = document.querySelector("[data-realm-search]");
  const cards = [...document.querySelectorAll("[data-realm-card]")];
  const filters = [...document.querySelectorAll("[data-realm-filter]")];
  const empty = document.querySelector("[data-no-results]");
  const count = document.querySelector("[data-result-count]");
  const motionToggle = document.querySelector("[data-motion-toggle]");
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let audioCtx = null;
  let soundOn = false;

  const apply = () => {
    if (!cards.length) return;
    const query = (search?.value || "").trim().toLowerCase();
    const active = filters.find((item) => item.getAttribute("aria-pressed") === "true")?.dataset.realmFilter || "all";
    let visible = 0;
    for (const card of cards) {
      const categoryMatch = active === "all" || card.dataset.category === active;
      const textMatch = !query || (card.dataset.search + " " + card.textContent).toLowerCase().includes(query);
      const show = categoryMatch && textMatch;
      card.hidden = !show;
      if (show) visible += 1;
    }
    if (empty) empty.hidden = visible !== 0;
    if (count) count.textContent = visible + (visible === 1 ? " destination" : " destinations");
  };

  const toneFor = (el) => {
    if (el.classList.contains("world-btn--kotton")) return [620, 0.08, "triangle"];
    if (el.classList.contains("world-btn--tml")) return [523, 0.1, "square"];
    if (el.classList.contains("world-btn--slots") || el.classList.contains("world-btn--arcade")) return [440, 0.09, "sine"];
    if (el.classList.contains("world-btn--library")) return [392, 0.09, "sine"];
    if (el.classList.contains("world-btn--lane")) return [349, 0.08, "triangle"];
    return [480, 0.07, "sine"];
  };

  const playTone = (el) => {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      const [freq, duration, type] = toneFor(el);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration + 0.02);
    } catch {
      /* Visuals remain available if audio cannot start. */
    }
  };

  const setMotionPaused = (paused) => {
    document.documentElement.dataset.motionPaused = paused ? "true" : "false";
    const buttons = document.querySelectorAll("[data-motion-toggle], .ll-motion-toggle");
    buttons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(paused));
      btn.textContent = paused ? "Resume motion" : "Pause motion";
    });
  };

  const ensureMotionControl = () => {
    if (document.querySelector("[data-motion-toggle], .ll-motion-toggle")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ll-motion-toggle";
    btn.dataset.motionToggle = "";
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "Pause motion";
    document.body.append(btn);
  };

  search?.addEventListener("input", apply);
  filters.forEach((filter) => filter.addEventListener("click", () => {
    filters.forEach((item) => item.setAttribute("aria-pressed", String(item === filter)));
    apply();
  }));

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-motion-toggle]");
    if (toggle) {
      const paused = document.documentElement.dataset.motionPaused !== "true";
      setMotionPaused(paused);
      return;
    }
    const worldBtn = event.target.closest(".world-btn, .button");
    if (worldBtn) playTone(worldBtn);
  });

  document.addEventListener("pointerenter", (event) => {
    const worldBtn = event.target.closest?.(".world-btn");
    if (worldBtn) playTone(worldBtn);
  }, true);

  const syncSound = () => {
    const audioToggle = document.querySelector(".ll-audio-toggle");
    soundOn = audioToggle?.getAttribute("aria-pressed") === "true";
  };
  document.addEventListener("click", () => {
    window.setTimeout(syncSound, 0);
  });

  if (reduced) setMotionPaused(true);
  ensureMotionControl();
  apply();
})();
