(function () {
  "use strict";

  const core = window.LingoLaneZoneCore;
  const registry = window.LingoLaneZoneRegistry;
  const logistics = window.LingoLaneZoneLogistics;
  const civic = window.LingoLaneZoneCivic;
  const walletApi = window.LingoLaneZoneWallet;
  const ledger = core.createLedger();
  const wallet = walletApi.createWallet(ledger, core.recordExecution);
  wallet.issue("acct-resident-a", 40, "seed-issue-a");
  wallet.issue("acct-biz-atelier", 25, "seed-issue-biz");
  const live = document.getElementById("live");
  const welcome = document.getElementById("welcome");
  const stage = document.getElementById("stage");
  const nav = document.getElementById("district-nav");
  const motionBtn = document.getElementById("motion-toggle");
  const soundBtn = document.getElementById("sound-toggle");
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let motionPaused = reduced || localStorage.getItem("llz-motion") === "paused";
  let soundOn = false;
  let audioCtx = null;
  let tick = 0;
  let timer = null;

  function announce(text) { live.textContent = text; }

  function tone(freq) {
    if (!soundOn) return;
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.03;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  }

  function applyMotion() {
    document.body.classList.toggle("motion-paused", motionPaused || reduced);
    document.body.classList.toggle("motion-on", !motionPaused && !reduced);
    motionBtn.setAttribute("aria-pressed", motionPaused ? "true" : "false");
    motionBtn.textContent = motionPaused ? "Resume motion" : "Pause motion";
  }

  function districtName(id) {
    const d = core.districtById(id);
    return d ? d.name : id;
  }

  function renderNav(current) {
    nav.innerHTML = core.DISTRICTS.map(function (d) {
      const currentAttr = d.id === current ? ' aria-current="page"' : "";
      return '<li><a href="#' + d.id + '"' + currentAttr + ">" + d.name + "</a></li>";
    }).join("");
  }

  function record(kind, result, evidence, district) {
    const at = new Date().toISOString();
    return core.recordExecution(ledger, { kind: kind, start: at, finish: at, result: result, evidence: evidence, district: district });
  }

  function welcomeView() {
    const visit = JSON.parse(localStorage.getItem("llz-visit") || "null");
    const plan = core.onboardingPlan({ returning: !!(visit && visit.returning) });
    const suggested = visit && visit.suggested ? visit.suggested : "lighthouse";
    welcome.hidden = false;
    stage.hidden = true;
    welcome.innerHTML =
      '<p class="badge">LINGO Welcome Center</p>' +
      "<h1 id=\"welcome-title\">" + (plan.returning ? "Welcome back to LingoLaneZone" : "Welcome to LingoLaneZone") + "</h1>" +
      "<p>This city is the operations layer of LINGO. Districts connect by lanes and transit. Production stays gated, G02 stays locked, and checkout stays off.</p>" +
      '<div class="hero"><div>' +
      "<h2>Orientation</h2>" +
      "<ol><li>Start here for routing.</li><li>Use the Lighthouse for read-only gate health.</li><li>Sensitive districts stay closed on this public preview.</li></ol>" +
      (plan.returning ? "<p>Suggested return: <a href=\"#" + suggested + "\">" + districtName(suggested) + "</a></p>" :
        '<form id="onboard"><fieldset><legend>Pick interests</legend>' +
        core.INTERESTS.map(function (item) {
          return '<label><input type="checkbox" name="interest" value="' + item.id + '"> ' + item.label + "</label>";
        }).join("") +
        '<button type="submit" class="primary">Suggest a first district</button></fieldset></form>' +
        '<p id="suggest" class="muted"></p>') +
      '<label for="where">Where do I go for…</label>' +
      '<input id="where" name="where" type="text" autocomplete="off" placeholder="gate health, trains, shopping">' +
      '<p><button type="button" id="route-btn">Route me</button></p>' +
      '<p id="route-out" role="status"></p>' +
      "</div><div><img src=\"/lingolanezone/assets/lighthouse-command-beacon.webp\" alt=\"Owner-approved lighthouse visual foundation for the command beacon\" width=\"1280\" height=\"720\"></div></div>" +
      "<h2>District map</h2><div class=\"map-grid\" id=\"picker\"></div>";
    document.getElementById("picker").innerHTML = core.DISTRICTS.filter(function (d) { return d.id !== "welcome"; }).map(function (d) {
      return '<a class="button district-link" href="#' + d.id + '"><strong>' + d.name + "</strong><br><span class=\"muted\">" + d.summary + "</span></a>";
    }).join("");
    const form = document.getElementById("onboard");
    if (form) form.addEventListener("submit", function (event) {
      event.preventDefault();
      const picked = Array.prototype.map.call(form.querySelectorAll("input:checked"), function (el) { return el.value; });
      const district = core.suggestDistrict(picked);
      localStorage.setItem("llz-visit", JSON.stringify({ returning: true, suggested: district, interests: picked }));
      document.getElementById("suggest").innerHTML = 'Suggested first district: <a href="#' + district + '">' + districtName(district) + "</a>";
      record("onboarding", "PASS", "suggested " + district, "welcome");
      announce("Suggested district " + districtName(district));
      tone(420);
    });
    document.getElementById("route-btn").addEventListener("click", function () {
      const q = document.getElementById("where").value;
      const hit = core.routeHelp(q);
      document.getElementById("route-out").innerHTML = 'Go to <a href="#' + hit.district + '">' + districtName(hit.district) + "</a>";
      record("route-help", "PASS", q, "welcome");
      announce("Route to " + districtName(hit.district));
    });
    if (!visit) localStorage.setItem("llz-visit", JSON.stringify({ returning: true, suggested: "lighthouse" }));
  }

  function table(headers, rows) {
    return "<table><thead><tr>" + headers.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (row) { return "<tr>" + row.map(function (cell) { return "<td>" + cell + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table>";
  }

  function vehicleSvg(kind) {
    const alert = kind === "tow" ? '<circle cx="46" cy="6" r="3" fill="#f15b67"/>' : "";
    return '<svg viewBox="0 0 54 28" aria-hidden="true"><rect x="2" y="8" width="46" height="12" rx="3" fill="#2a2833" stroke="#f7c95f"/><circle cx="14" cy="22" r="3" fill="#777985"/><circle cx="38" cy="22" r="3" fill="#777985"/>' + alert + "</svg>";
  }

  function districtView(id) {
    const view = core.publicDistrictView(id, { id: "visitor-public", role: "visitor", lingoId: false, mfa: false });
    welcome.hidden = true;
    stage.hidden = false;
    if (!view.ok) {
      stage.innerHTML = "<h1>Unknown district</h1>";
      return;
    }
    let body = "<p class=\"badge\">" + view.district.name + "</p><h1>" + view.district.name + "</h1><p>" + view.detail + "</p>";
    if (view.sensitiveHidden) {
      body += "<p class=\"muted\">LanePass denied this public session. No vault, tunnel, or storage detail is shown.</p>";
      stage.innerHTML = body;
      record("district-view", "DENY", id, id);
      return;
    }
    if (id === "lighthouse") {
      const gates = core.reflectGates(window.__LLZ_GATES__ || null);
      const feed = logistics.lighthouseFeed(registry, ledger.entries, tick);
      const health = core.engineHealth();
      body += "<p class=\"muted\">Gate source: " + gates.source + ". This view never changes gate state.</p>";
      body += "<h2>G-gates, read only</h2>" + table(["Gate", "State"], Object.keys(gates.gates).map(function (k) { return [k, gates.gates[k]]; }));
      body += "<h2>Engine health</h2><p>Registry linked: " + health.registry + ". Logistics linked: " + health.logistics + ".</p>";
      body += "<h2>Logistics</h2><p>Welcome to Storage path: " + feed.samplePath.path.join(" → ") + " (" + feed.samplePath.distance + ").</p>";
      body += "<p>Checkpoint samples: " + feed.checkpointStats.count + ". SLA ratio: " + feed.sla.ratio.toFixed(2) + ".</p>";
      body += "<h2>Security status</h2><p>" + core.securityPanel().alerts[0].text + "</p><p>" + core.securityPanel().patrolCoverage + "</p>";
    }
    if (id === "billboards") {
      body += '<img src="/lingolanezone/assets/billboards-ad-network.webp" alt="Owner-approved billboard visual foundation" width="1280" height="720">';
      body += core.ADS.map(function (ad) {
        return '<article class="card"><span class="ad-label">Ad</span> <span class="sample">SAMPLE</span><h3>' + ad.headline + "</h3><p>" + ad.placement + "</p></article>";
      }).join("");
    }
    if (id === "sculptures") {
      body += '<img src="/lingolanezone/assets/sculptures-templates.webp" alt="Owner-approved sculpture visual foundation" width="1280" height="720">';
      body += table(["World", "Colors", "Use"], core.SCULPTURES.map(function (s) { return [s.world, s.colors, s.use]; }));
    }
    if (id === "mall") {
      const mall = core.mallCatalog();
      body += "<p>Checkout: off. Payments: off. No real brand is shown as a partner.</p>";
      body += "<h2>Retail</h2>" + table(["Storefront", "Status", "Link"], mall.retail.map(function (slot) {
        return [slot.name + " · SAMPLE", slot.status, slot.source ? '<a href="' + slot.source + '">Open preview</a>' : "Lease placeholder"];
      }));
      body += "<h2>Food courts</h2>" + mall.foodCourts.map(function (court) {
        return "<h3>" + court.name + "</h3><ul>" + court.stalls.map(function (stall) { return "<li>" + stall.name + " · " + stall.kind + "</li>"; }).join("") + "</ul>";
      }).join("");
    }
    if (id === "transit") {
      body += "<h2>Route list</h2>" + table(["Line", "Mode", "Headway", "Stops"], registry.LINES.map(function (line) {
        return [line.name, line.mode, String(line.headwayTicks), line.stops.join(", ")];
      }));
      body += "<h2>Fleet roster</h2>" + table(["Vehicle", "Kind", "Route", "Home"], registry.FLEET.map(function (v) {
        return [v.name, v.kind, v.route, v.home];
      }));
      body += '<div class="stage" id="fleet-stage" aria-hidden="true"></div>';
      body += "<h2>Transit Security Division</h2><p>RAZOR DRIPLET is planned. DriftShield is a new shield layer related to, and not a replacement for, LINGOshield. LINGOtrace correlates evidence and does not authorize.</p>";
      const path = logistics.shortestPath(registry, "welcome", "mall");
      body += "<p>Shortest path Welcome to Mall: " + path.path.join(" → ") + "</p>";
    }
    if (id === "bridge") {
      body += "<p>" + core.BRIDGE.note + "</p>";
      body += table(["Handoff", "Status", "Link"], core.BRIDGE.handoffs.map(function (h) {
        return [h.name, h.status, h.href ? '<a href="' + h.href + '">Open</a>' : "No public route"];
      }));
    }
    if (id === "news") {
      const items = core.newsFromLedger(ledger);
      body += items.length ? table(["Event", "Result", "Evidence"], items.map(function (n) { return [n.title, n.result, n.evidence || ""]; })) : "<p>No ledger events yet.</p>";
    }
    if (id === "lanewatch") {
      body += "<p>SAMPLE observation points feed LaneWatch. Restricted cameras stay hidden.</p><ul>" +
        core.securityPanel().camerasPublic.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul>";
    }
    if (id === "lanepass") {
      body += "<p>Public reads are allowed. Sensitive reads, deletion, checkout, and gate changes fail closed. MFA is LINGO ID only.</p>";
      body += '<p><a href="/lingo-id/">LINGO ID</a></p>';
    }
    if (id === "residential") {
      body += civic.RESIDENTIAL.spaces.map(function (space) {
        return '<article class="card"><span class="sample">SAMPLE</span><h3>' + space.label + "</h3><p>Private folder stays local to the preview. No address is stored.</p></article>";
      }).join("");
    }
    if (id === "community") {
      body += table(["Profile", "Opt-in"], civic.COMMUNITY.profiles.map(function (p) {
        const pub = civic.publicResident(p);
        return [pub.displayName, "yes"];
      }));
      body += "<h2>Groups and events</h2><p>" + civic.COMMUNITY.groups[0].name + " · " + civic.COMMUNITY.events[0].name + "</p>";
      body += "<p>" + civic.COMMUNITY.announcements[0].text + "</p>";
    }
    if (id === "commercial") {
      body += "<p>" + civic.COMMERCIAL.headquarters.name + ". Payroll and employee records are not in this city.</p>";
      body += table(["Workstation", "Role", "Responsibilities"], civic.COMMERCIAL.workstations.map(function (w) {
        return [w.id, w.role, w.responsibilities.join(", ")];
      }));
      const denied = civic.managerView({ id: "visitor-public", role: "visitor", lingoId: false });
      body += "<p>Manager view on this public session: " + denied.reason + ".</p>";
      body += table(["Project", "Deadline", "Progress", "Approval"], civic.COMMERCIAL.projects.map(function (p) {
        return [p.name, p.deadline, String(p.progress), p.approval];
      }));
    }
    if (id === "wallet") {
      const snap = wallet.snapshot();
      const recon = wallet.reconcile();
      body += "<p>Virtual Lingo Coins only. This district is not a bank. Payments, cash-out, deposits, withdrawals, lending, gift cards, redeemable rewards, wagering, and on-chain transfers stay blocked.</p>";
      body += "<p>Links: <a href=\"#mall\">Mall</a> · <a href=\"#commercial\">Commercial</a> · <a href=\"#lanevault\">LaneVault</a></p>";
      body += "<p>Reconciled: " + recon.ok + ". Trial balance: " + recon.trialBalance + ".</p>";
      body += table(["Account", "Type", "Virtual balance"], snap.accounts.map(function (acct) {
        return [acct.id, acct.type, String(snap.balances[acct.id]) + " VIRTUAL"];
      }));
      body += "<p><button type=\"button\" id=\"wallet-spend\">SAMPLE spend 5 virtual coins at Mall</button> ";
      body += "<button type=\"button\" id=\"wallet-cashout\">Try cash-out</button></p><p id=\"wallet-out\" role=\"status\"></p>";
    }
    if (id === "storage" || id === "tunnels" || id === "lanevault") {
      body += "<p>Restricted.</p>";
    }
    body += "<h2>Execution ledger</h2>" + table(["ID", "Kind", "Result", "Duration"], ledger.entries.slice(-8).map(function (e) {
      return [e.id, e.kind, e.result, String(e.durationMs) + " ms"];
    }));
    stage.innerHTML = body;
    if (id === "transit") paintFleet();
    if (id === "wallet") {
      const out = document.getElementById("wallet-out");
      document.getElementById("wallet-spend").addEventListener("click", function () {
        const result = wallet.spend("acct-resident-a", "acct-mall-loyalty", 5, "ui-spend-" + Date.now());
        out.textContent = result.ok ? "SAMPLE spend recorded. Balance " + wallet.balanceOf("acct-resident-a") + " VIRTUAL." : result.reason;
        announce(out.textContent);
      });
      document.getElementById("wallet-cashout").addEventListener("click", function () {
        const result = wallet.cashOut();
        out.textContent = "Cash-out blocked: " + result.reason;
        announce(out.textContent);
      });
    }
    record("district-view", "PASS", id, id);
  }

  function paintFleet() {
    const host = document.getElementById("fleet-stage");
    if (!host) return;
    host.innerHTML = registry.FLEET.map(function (vehicle, index) {
      const sim = core.simulateTrip(vehicle.id, tick + index);
      const left = 8 + ((sim.stopIndex || 0) * 11) % 80;
      return '<div class="vehicle" style="left:' + left + "%;top:" + (12 + (index % 4) * 28) + 'px" title="' + vehicle.name + '">' + vehicleSvg(vehicle.kind) + "</div>";
    }).join("");
  }

  function route() {
    const id = (location.hash || "#welcome").slice(1) || "welcome";
    renderNav(id);
    if (id === "welcome") welcomeView();
    else districtView(id);
    announce(districtName(id));
    tone(360);
    window.scrollTo(0, 0);
    window.setTimeout(function () { window.scrollTo(0, 0); }, 0);
    window.setTimeout(function () { window.scrollTo(0, 0); }, 60);
  }

  motionBtn.addEventListener("click", function () {
    motionPaused = !motionPaused;
    localStorage.setItem("llz-motion", motionPaused ? "paused" : "on");
    applyMotion();
  });
  soundBtn.addEventListener("click", function () {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundBtn.textContent = soundOn ? "Sound on" : "Sound off";
    if (soundOn) tone(480);
  });
  const menu = document.getElementById("district-menu");
  function syncMenu() {
    if (!menu) return;
    menu.open = window.matchMedia("(min-width: 860px)").matches;
  }
  syncMenu();
  window.addEventListener("resize", syncMenu);
  fetch("/api/v1/platform/gates", { method: "GET", cache: "no-store" }).then(function (res) {
    if (!res.ok) throw new Error("gates unavailable");
    return res.json();
  }).then(function (payload) {
    window.__LLZ_GATES__ = payload;
    if ((location.hash || "") === "#lighthouse") route();
  }).catch(function () {
    window.__LLZ_GATES__ = null;
  });
  window.addEventListener("hashchange", route);
  applyMotion();
  record("city-boot", "PASS", "preview boot", "welcome");
  route();
  if (!reduced) {
    timer = window.setInterval(function () {
      if (motionPaused) return;
      tick += 1;
      if ((location.hash || "#welcome") === "#transit") paintFleet();
    }, 1200);
  }
})();
