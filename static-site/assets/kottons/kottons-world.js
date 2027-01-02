(() => {
  const ALLOWED = new Set([
    "/kottons-code/",
    "/kottons-code/book-1/",
    "/kottons-code/coloring-pages/",
    "/kottons-code/educators/",
    "/kottons-code/games/",
    "/kottons-code/app-wireframes/",
    "/kottons-code/episodes/sunny-key/",
    "/kottons-code/episodes/blue-clue-trail/",
  ]);
  const PARENT_GATED = new Set(["/contact/", "/terms/", "/privacy/"]);
  const BLOCKED_PREFIXES = [
    "/lingotalent", "/thats-my-lingo", "/casino", "/live-casino-studio",
    "/studio-sites/lingoslots", "/spades-is-my-lingo", "/admin-command-center",
    "/economy-command-center", "/app/", "/studio-production", "/universe",
  ];
  const BLOCKED_HOSTS = ["youtube.com", "www.youtube.com", "tiktok.com", "www.tiktok.com", "stripe.com"];

  const adultKey = "kc-adult-session";
  const soundKey = "kc-sound";
  const motionKey = "kc-motion";
  let audioCtx = null;
  let lastFocus = null;
  let gateOpen = false;

  function classify(href) {
    if (!href) return "block";
    if (href.startsWith("#")) return "allow";
    if (href.startsWith("mailto:")) return "parent-gate";
    let url;
    try { url = new URL(href, location.origin); } catch { return "block"; }
    if (url.origin !== location.origin) {
      const host = url.hostname.toLowerCase();
      if (BLOCKED_HOSTS.includes(host) || host.endsWith(".youtube.com") || host.endsWith(".tiktok.com")) return "block";
      return "parent-gate";
    }
    const path = url.pathname.endsWith("/") || url.pathname.includes(".") ? url.pathname : `${url.pathname}/`;
    if (BLOCKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix))) return "block";
    if (ALLOWED.has(path) || path.startsWith("/kottons-code/")) return "allow";
    if (PARENT_GATED.has(path)) return "parent-gate";
    return "block";
  }

  function adultReady() {
    return sessionStorage.getItem(adultKey) === "yes";
  }

  function focusable(gate) {
    return [...gate.querySelectorAll("button, input, [href], select, textarea, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => !el.disabled);
  }

  function setPageInert(inert) {
    const gate = document.getElementById("kc-parent-gate");
    [...document.body.children].forEach((el) => {
      if (el === gate) return;
      if (inert) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  }

  function trapFocus(event) {
    if (!gateOpen) return;
    const gate = document.getElementById("kc-parent-gate");
    if (!gate) return;
    if (event.key === "Escape") {
      event.preventDefault();
      gate.querySelector("[data-kc-gate-cancel]")?.click();
      return;
    }
    if (event.key !== "Tab") return;
    const items = focusable(gate);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (!gate.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }

  function ensureGate() {
    let gate = document.getElementById("kc-parent-gate");
    if (gate) return gate;
    gate = document.createElement("div");
    gate.id = "kc-parent-gate";
    gate.className = "kc-gate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "kc-gate-title");
    gate.innerHTML = `
      <form class="kc-gate-card" data-kc-gate-form>
        <h2 id="kc-gate-title">Parent or educator check</h2>
        <p>KottonsCode is adult-guided. A grown-up answers this question before settings or outside links open. No account is created and nothing is saved to a server.</p>
        <label for="kc-gate-answer">What is 7 + 5?</label>
        <input id="kc-gate-answer" name="answer" inputmode="numeric" autocomplete="off" required>
        <p class="kc-status" data-kc-gate-status role="status" aria-live="polite"></p>
        <div class="kc-actions">
          <button class="kc-btn" type="submit">Continue</button>
          <button class="kc-btn sky" type="button" data-kc-gate-cancel>Go back</button>
        </div>
      </form>`;
    document.body.appendChild(gate);
    return gate;
  }

  function askAdult() {
    if (adultReady()) return Promise.resolve(true);
    const gate = ensureGate();
    const form = gate.querySelector("[data-kc-gate-form]");
    const status = gate.querySelector("[data-kc-gate-status]");
    const input = gate.querySelector("#kc-gate-answer");
    lastFocus = document.activeElement;
    gate.dataset.open = "true";
    gateOpen = true;
    setPageInert(true);
    document.addEventListener("keydown", trapFocus);
    input.value = "";
    status.textContent = "";
    input.focus();
    return new Promise((resolve) => {
      const finish = (ok) => {
        gate.dataset.open = "false";
        gateOpen = false;
        setPageInert(false);
        document.removeEventListener("keydown", trapFocus);
        form.removeEventListener("submit", onSubmit);
        gate.querySelector("[data-kc-gate-cancel]").removeEventListener("click", onCancel);
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
        resolve(ok);
      };
      const onSubmit = (event) => {
        event.preventDefault();
        if (String(input.value).trim() === "12") {
          sessionStorage.setItem(adultKey, "yes");
          finish(true);
        } else {
          status.textContent = "Please ask a parent or educator to try again.";
        }
      };
      const onCancel = () => finish(false);
      form.addEventListener("submit", onSubmit);
      gate.querySelector("[data-kc-gate-cancel]").addEventListener("click", onCancel);
    });
  }

  function beep(freq) {
    if (sessionStorage.getItem(soundKey) !== "on") return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.04;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  }

  function applyMotion() {
    const paused = sessionStorage.getItem(motionKey) === "paused" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.classList.toggle("kc-motion-paused", paused);
    const btn = document.querySelector("[data-kc-motion]");
    if (btn) {
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.textContent = paused ? "Motion paused" : "Pause motion";
    }
  }

  function applySound() {
    const on = sessionStorage.getItem(soundKey) === "on";
    const btn = document.querySelector("[data-kc-sound]");
    if (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Sound on" : "Sound off";
    }
  }

  function openAfterGate(link, event) {
    const href = link.href;
    const newTab = event.type === "auxclick" || event.button === 1 || event.metaKey || event.ctrlKey || link.target === "_blank";
    if (newTab) window.open(href, "_blank", "noopener");
    else location.href = href;
  }

  async function guardLink(event) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const link = event.target.closest("a[href]");
    if (!link) return;
    const decision = classify(link.getAttribute("href"));
    if (decision === "allow") return;
    event.preventDefault();
    if (decision === "block") {
      const status = document.querySelector("[data-kc-live]");
      if (status) status.textContent = "That destination stays closed in the kids world.";
      return;
    }
    if (decision === "parent-gate" && await askAdult()) openAfterGate(link, event);
  }

  document.addEventListener("click", async (event) => {
    await guardLink(event);
    if (event.target.closest("[data-kc-sound]")) {
      if (!(await askAdult())) return;
      const next = sessionStorage.getItem(soundKey) === "on" ? "off" : "on";
      sessionStorage.setItem(soundKey, next);
      applySound();
      if (next === "on") beep(660);
    }
    if (event.target.closest("[data-kc-motion]")) {
      const next = document.body.classList.contains("kc-motion-paused") ? "on" : "paused";
      sessionStorage.setItem(motionKey, next);
      applyMotion();
    }
    if (event.target.closest("[data-kc-parent]")) {
      event.preventDefault();
      await askAdult();
    }
    if (event.target.closest("button, .kc-btn, .kc-choice")) beep(520);
  });

  document.addEventListener("auxclick", (event) => {
    guardLink(event);
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyMotion();
    applySound();
    document.querySelectorAll("[data-kc-game]").forEach((root) => {
      const status = root.querySelector("[data-kc-game-status]");
      root.addEventListener("click", (event) => {
        const choice = event.target.closest("[data-answer]");
        if (!choice) return;
        const ok = choice.dataset.answer === root.dataset.correct;
        status.textContent = ok ? root.dataset.success : root.dataset.retry;
        if (ok) beep(740);
      });
    });
  });
})();
