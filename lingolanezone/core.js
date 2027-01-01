/* LingoLaneZone testable core.
   Browser: window.LingoLaneZoneCore
   Node tests: createRequire(... )("./core.js")
   Read-only operations city. No gate mutation, no checkout, no production authority. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LingoLaneZoneCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const REG = (typeof globalThis !== "undefined" && globalThis.LingoLaneZoneRegistry) || null;
  const VERSION = "1.0.0";
  const ROUTE = "/lingolanezone/";

  const FLAGS = Object.freeze(REG ? REG.FLAGS : {
    automation: false,
    integrations: false,
    checkout: false,
    payments: false,
    soundDefault: false,
    liveTelemetry: false,
    mfaProvider: "lingo-id",
    productionMutation: false,
    previewSimulations: true,
    sampleData: true,
    changeFreeze: true,
    failClosed: true,
    g02Locked: true
  });

  /* Snapshot of worker.js RELEASE_GATES. Reflection only. Never written back. */
  const GATE_SNAPSHOT = Object.freeze({
    G00_SOURCE_AUTHORITY: "PASS",
    G01_REPOSITORY: "PASS",
    G02_RUNNER: "FAIL / UNVERIFIED",
    G03_CI_EXECUTION: "BLOCKED",
    G04_CERTIFICATION: "BLOCKED",
    G05_RELEASE_CANDIDATE: "BLOCKED",
    G06_DEPLOYMENT: "BLOCKED",
    G07_LIVE_VALIDATION: "BLOCKED",
    G08_SYNCHRONIZATION: "BLOCKED",
    G09_ACTIVATION: "BLOCKED",
    G10_POST_ACTIVATION: "BLOCKED",
    G11_ACCEPTANCE: "BLOCKED"
  });

  const SENSITIVE_DISTRICTS = Object.freeze(["storage", "tunnels", "lanevault"]);
  const ELEVATED_ROLES = Object.freeze(["operator", "admin", "vault-custodian", "storage-approver", "security"]);
  const KNOWN_ROLES = Object.freeze(REG ? REG.ROLES : ["visitor", "resident", "business", "worker", "manager", "operator", "admin", "vault-custodian", "storage-approver", "security"]);

  const DISTRICTS = Object.freeze(REG ? REG.DISTRICTS : [
    { id: "welcome", name: "LINGO Welcome Center", kind: "hub", summary: "Front door, onboarding, and district routing.", sensitive: false, public: true },
    { id: "lighthouse", name: "Lighthouse", kind: "command", summary: "Command beacon. Read-only health of districts and G-gates.", sensitive: false, public: true },
    { id: "lanewatch", name: "LaneWatch", kind: "outpost", summary: "Monitoring outpost. Camera observations roll up here.", sensitive: false, public: true },
    { id: "lanevault", name: "LaneVault", kind: "outpost", summary: "Secure records vault. Deny by default.", sensitive: true, public: false },
    { id: "lanepass", name: "LanePass", kind: "outpost", summary: "Access and authorization gate.", sensitive: false, public: true },
    { id: "billboards", name: "Billboards", kind: "district", summary: "Brand-safe ad network with clear Ad labels.", sensitive: false, public: true },
    { id: "sculptures", name: "Sculptures", kind: "district", summary: "Reusable templates and backgrounds for LINGO worlds.", sensitive: false, public: true },
    { id: "tunnels", name: "Lingo Tunnels", kind: "district", summary: "Underground job and data wiring. Elevated access.", sensitive: true, public: false },
    { id: "storage", name: "Lingo Storage", kind: "district", summary: "Retention, recycle, and approved cleanup.", sensitive: true, public: false },
    { id: "news", name: "Lingo News", kind: "district", summary: "Changelog, releases, and incidents from ledger evidence.", sensitive: false, public: true },
    { id: "bridge", name: "Bridge", kind: "district", summary: "Read-only handoffs to other LINGO worlds and environments.", sensitive: false, public: true },
    { id: "mall", name: "LINGO Mall", kind: "district", summary: "Commerce district with retail storefronts and food courts. Checkout off.", sensitive: false, public: true },
    { id: "transit", name: "Transit District", kind: "district", summary: "Stations, checkpoints, fleet, logistics, and Transit Security Division.", sensitive: false, public: true },
    { id: "residential", name: "Residential District", kind: "district", summary: "SAMPLE personal spaces.", sensitive: false, public: true },
    { id: "community", name: "Community District", kind: "district", summary: "SAMPLE community.", sensitive: false, public: true },
    { id: "commercial", name: "Commercial District", kind: "district", summary: "SAMPLE commercial workstations.", sensitive: false, public: true },
    { id: "wallet", name: "Universal Legacy Wallet", kind: "district", summary: "Virtual Lingo Coins simulation. Not a bank.", sensitive: false, public: true }
  ]);

  const ROUTING_HELP = Object.freeze([
    { ask: "city status or gate health", district: "lighthouse" },
    { ask: "monitoring or cameras", district: "lanewatch" },
    { ask: "secure records", district: "lanevault" },
    { ask: "access or authorization", district: "lanepass" },
    { ask: "ads or placements", district: "billboards" },
    { ask: "templates or backgrounds", district: "sculptures" },
    { ask: "jobs, pipelines, or queues", district: "tunnels" },
    { ask: "cleanup, retention, or recycle", district: "storage" },
    { ask: "changelog, releases, or incidents", district: "news" },
    { ask: "other worlds or environments", district: "bridge" },
    { ask: "shopping, food, or events", district: "mall" },
    { ask: "trains, buses, or vehicles", district: "transit" },
    { ask: "resident home or personal space", district: "residential" },
    { ask: "community group or event", district: "community" },
    { ask: "workstation or business desk", district: "commercial" },
    { ask: "virtual lingo coins or wallet", district: "wallet" },
    { ask: "where to start", district: "welcome" }
  ]);

  const INTERESTS = Object.freeze([
    { id: "operations", label: "Operations and gates", district: "lighthouse" },
    { id: "commerce", label: "Shopping and the Mall", district: "mall" },
    { id: "community", label: "Community and residents", district: "community" },
    { id: "business", label: "A workstation or business desk", district: "commercial" },
    { id: "transit", label: "Getting around the city", district: "transit" },
    { id: "creative", label: "Templates and worlds", district: "sculptures" },
    { id: "news", label: "News and releases", district: "news" }
  ]);

  const CHECKPOINTS = Object.freeze(REG ? REG.CHECKPOINTS : [
    { id: "cp-welcome", name: "Welcome Center stop", district: "welcome", station: false },
    { id: "cp-train", name: "LINGO Train Station", district: "transit", station: true, mode: "train" },
    { id: "cp-bus", name: "LINGO Bus Station", district: "transit", station: true, mode: "bus" },
    { id: "cp-mall", name: "Mall stop", district: "mall", station: false },
    { id: "cp-lighthouse", name: "Lighthouse stop", district: "lighthouse", station: false },
    { id: "cp-billboards", name: "Billboards stop", district: "billboards", station: false },
    { id: "cp-sculptures", name: "Sculptures stop", district: "sculptures", station: false },
    { id: "cp-tunnels", name: "Tunnels checkpoint", district: "tunnels", station: false, restricted: true },
    { id: "cp-storage", name: "Storage checkpoint", district: "storage", station: false, restricted: true },
    { id: "cp-news", name: "News stop", district: "news", station: false },
    { id: "cp-bridge", name: "Bridge stop", district: "bridge", station: false },
    { id: "cp-residential", name: "Residential stop", district: "residential", station: false },
    { id: "cp-commercial", name: "Commercial stop", district: "commercial", station: false },
    { id: "cp-vault", name: "LaneVault checkpoint", district: "lanevault", station: false, restricted: true },
    { id: "cp-watch", name: "LaneWatch stop", district: "lanewatch", station: false },
    { id: "cp-pass", name: "LanePass stop", district: "lanepass", station: false }
  ]);

  const LINES = Object.freeze(REG ? REG.LINES : [
    {
      id: "train-gold",
      name: "Gold Line",
      mode: "train",
      stops: ["cp-welcome", "cp-train", "cp-mall", "cp-lighthouse", "cp-bridge", "cp-news", "cp-train", "cp-welcome"]
    },
    {
      id: "train-purple",
      name: "Purple Line",
      mode: "train",
      stops: ["cp-train", "cp-sculptures", "cp-billboards", "cp-commercial", "cp-mall", "cp-train"]
    },
    {
      id: "bus-loop",
      name: "City Bus Loop",
      mode: "bus",
      stops: ["cp-welcome", "cp-bus", "cp-mall", "cp-residential", "cp-watch", "cp-pass", "cp-bus", "cp-welcome"]
    },
    {
      id: "bus-service",
      name: "Service Bus",
      mode: "bus",
      stops: ["cp-bus", "cp-storage", "cp-tunnels", "cp-vault", "cp-bus"]
    },
    {
      id: "patrol-ring",
      name: "Patrol Ring",
      mode: "patrol",
      stops: ["cp-pass", "cp-watch", "cp-lighthouse", "cp-mall", "cp-welcome", "cp-pass"]
    }
  ]);

  const FLEET = Object.freeze(REG ? REG.FLEET : [
    { id: "veh-train-1", name: "Gold Line train", kind: "train", route: "train-gold", hazardLight: false, role: "passenger" },
    { id: "veh-train-2", name: "Purple Line train", kind: "train", route: "train-purple", hazardLight: false, role: "passenger" },
    { id: "veh-bus-1", name: "City loop bus", kind: "bus", route: "bus-loop", hazardLight: false, role: "passenger" },
    { id: "veh-bus-2", name: "Service bus", kind: "bus", route: "bus-service", hazardLight: false, role: "service" },
    { id: "veh-car-1", name: "Lane car", kind: "car", route: "bus-loop", hazardLight: false, role: "visitor" },
    { id: "veh-tow-1", name: "Recovery tow truck", kind: "tow", route: "patrol-ring", hazardLight: true, role: "recovery" },
    { id: "veh-clean-1", name: "Storage cleanup truck", kind: "cleanup", route: "bus-service", hazardLight: false, role: "cleanup" },
    { id: "veh-util-1", name: "Tunnels utility van", kind: "utility", route: "bus-service", hazardLight: false, role: "maintenance" },
    { id: "veh-deliv-1", name: "Mall delivery van", kind: "delivery", route: "bus-loop", hazardLight: false, role: "delivery" },
    { id: "veh-patrol-1", name: "Patrol vehicle", kind: "patrol", route: "patrol-ring", hazardLight: false, role: "patrol" }
  ]);

  const ADS = Object.freeze([
    { id: "ad-slot-welcome", placement: "Welcome Center rail", label: "Ad", creative: "SAMPLE", headline: "SAMPLE: Loyalty Lane preview", audience: "general", ageMin: 0, claims: ["Preview only"], gambling: false, moneyCue: false },
    { id: "ad-slot-mall", placement: "Mall atrium", label: "Ad", creative: "SAMPLE", headline: "SAMPLE: Community stall night", audience: "general", ageMin: 13, claims: ["Event listing"], gambling: false, moneyCue: false },
    { id: "ad-slot-news", placement: "News footer", label: "Ad", creative: "SAMPLE", headline: "SAMPLE: Studio template pack", audience: "general", ageMin: 0, claims: ["Reusable backgrounds"], gambling: false, moneyCue: false }
  ]);

  const SCULPTURES = Object.freeze([
    { id: "sc-slots", world: "LINGOslots", colors: "purple/gold", use: "Template landmark" },
    { id: "sc-kottons", world: "KottonsCode", colors: "orange/sky blue", use: "Template landmark" },
    { id: "sc-dice", world: "Dice Shift Hotel", colors: "plum/copper", use: "Template landmark" },
    { id: "sc-loyalty", world: "Loyalty Lane", colors: "rose/gold", use: "Template landmark" },
    { id: "sc-community", world: "Community", colors: "teal/silver", use: "Template landmark" }
  ]);

  const MALL = Object.freeze({
    checkout: false,
    payments: false,
    retail: [
      { id: "slot-loyalty", name: "Loyalty Lane Apparel", source: "/loyalty-lane-apparel/", status: "preview", sample: true, partnerClaim: false },
      { id: "slot-lane", name: "Loyalty Lane", source: "/lane/", status: "registered surface", sample: true, partnerClaim: false },
      { id: "slot-drop", name: "Drop preview", source: "/drop/", status: "browse only", sample: true, partnerClaim: false },
      { id: "slot-shopify", name: "Shopify readiness", source: "/shopify-readiness/", status: "unconnected", sample: true, partnerClaim: false },
      { id: "slot-lease-a", name: "SAMPLE storefront A", source: null, status: "lease placeholder", sample: true, partnerClaim: false }
    ],
    foodCourts: [
      { id: "court-north", name: "North Food Court", stalls: [
        { id: "stall-community", name: "SAMPLE community table", kind: "community" },
        { id: "stall-event", name: "SAMPLE event stall", kind: "event" },
        { id: "stall-creator", name: "SAMPLE creator stall", kind: "creator" }
      ]},
      { id: "court-south", name: "South Food Court", stalls: [
        { id: "stall-hangout", name: "SAMPLE hangout", kind: "social" }
      ]}
    ]
  });

  const CIVIC_STATUS = Object.freeze({
    status: "implemented in preview with SAMPLE data, not deployed",
    doc: "docs/lingocity/COMMERCIAL-COMMUNITY-RESIDENTIAL-ARCHITECTURE.md",
    payroll: "excluded",
    employeeRecords: "excluded"
  });

  const BRIDGE = Object.freeze({
    note: "Bridge is a LingoLaneZone connector. Bridged Gap is a separate portfolio concept: a community connection initiative, classified as a related concept with no public route. The two are not the same.",
    handoffs: [
      { id: "hw-legacy", name: "LINGOlegacy", href: "/living-universe/", status: "read-only link" },
      { id: "hw-lane", name: "LINGOlane", href: "/loyalty-lane-apparel/", status: "read-only link" },
      { id: "hw-slots", name: "LINGOslots", href: "/thats-my-lingo/", status: "read-only link" },
      { id: "hw-arcade", name: "LINGOarcade", href: "/lingoarcade/", status: "read-only link" },
      { id: "hw-library", name: "LINGOlibrary", href: "/kottons-code/", status: "read-only link" },
      { id: "hw-talent", name: "LINGOtalent", href: "/lingotalent/", status: "placeholder until that surface is on main" },
      { id: "hw-world", name: "LINGOworld", href: null, status: "no single public route in this repo" },
      { id: "env-prod", name: "thelingolegacyv-5", href: null, status: "production Worker identity; mutation frozen" },
      { id: "env-liquidator", name: "lingo-liquidator-runtime-staging", href: null, status: "staging inventory name; runtime unverified" },
      { id: "env-exec", name: "lingo-execution-staging", href: null, status: "default-deny staging; no production route" }
    ]
  });

  const SECURITY_DIVISION = Object.freeze({
    name: "Transit Security Division",
    razor: {
      source: "docs/lingocloud/driplets/registry.json",
      displayName: "RAZOR DRIPLET",
      status: "planned",
      roleInCity: "Security component for identity, permission, and vehicle authorization checks. Runtime is not active."
    },
    driftShield: {
      name: "DriftShield",
      foundInRepo: false,
      relation: "New named shield layer for transit isolation and restricted-area protection. Closest existing concepts are LINGOshield under LINGOworld and DRIPSHIELD in the liquidator registry. DriftShield does not replace either."
    },
    lingotrace: {
      role: "Correlates timestamped evidence. Does not execute or authorize.",
      source: "skills/lingo/SKILL.md"
    },
    mfa: "LINGO ID gating only. No separate authenticator is built here.",
    integrationsEnabled: false
  });

  const GUARDS = Object.freeze([
    { id: "guard-welcome", post: "welcome", role: "security" },
    { id: "guard-train", post: "cp-train", role: "security" },
    { id: "guard-bus", post: "cp-bus", role: "security" },
    { id: "guard-storage", post: "storage", role: "security" },
    { id: "guard-vault", post: "lanevault", role: "security" },
    { id: "guard-tunnels", post: "tunnels", role: "security" }
  ]);

  const CAMERAS = Object.freeze([
    { id: "cam-welcome", feeds: "lanewatch", publicLabel: "SAMPLE observation point" },
    { id: "cam-mall", feeds: "lanewatch", publicLabel: "SAMPLE observation point" },
    { id: "cam-train", feeds: "lanewatch", publicLabel: "SAMPLE observation point" },
    { id: "cam-storage", feeds: "lanewatch", publicLabel: "SAMPLE restricted observation", sensitive: true }
  ]);

  function nowIso(clock) {
    return (clock || new Date()).toISOString();
  }

  function createLedger(seed) {
    return { version: 1, entries: Array.isArray(seed) ? seed.slice() : [] };
  }

  function recordExecution(ledger, input) {
    if (!ledger || !Array.isArray(ledger.entries)) throw new Error("ledger required");
    const start = input.start;
    const finish = input.finish;
    if (!start || !finish) throw new Error("start and finish required");
    const startMs = Date.parse(start);
    const finishMs = Date.parse(finish);
    if (!Number.isFinite(startMs) || !Number.isFinite(finishMs) || finishMs < startMs) {
      throw new Error("invalid execution window");
    }
    const entry = {
      id: input.id || ("exec-" + (ledger.entries.length + 1)),
      kind: input.kind || "execution",
      actor: input.actor || "city",
      start: start,
      finish: finish,
      durationMs: finishMs - startMs,
      result: input.result || "UNKNOWN",
      evidence: input.evidence || null,
      checkpoint: input.checkpoint || null,
      district: input.district || null
    };
    ledger.entries.push(entry);
    return entry;
  }

  function correlateTrace(entry) {
    return {
      correlator: "LINGOtrace",
      authorizes: false,
      executes: false,
      eventId: entry && entry.id,
      recordedAt: entry && entry.finish,
      note: "LINGOtrace correlates evidence only."
    };
  }

  function normalizeIdentity(identity) {
    if (!identity || typeof identity !== "object") return null;
    const role = typeof identity.role === "string" ? identity.role : "";
    const id = typeof identity.id === "string" ? identity.id.trim() : "";
    if (!id || !KNOWN_ROLES.includes(role)) return null;
    return {
      id: id,
      role: role,
      lingoId: identity.lingoId === true,
      mfa: identity.mfa === true,
      adminGate: identity.adminGate === true
    };
  }

  function districtById(id) {
    return DISTRICTS.find(function (d) { return d.id === id; }) || null;
  }

  function evaluateAccess(request) {
    const started = request && request.at ? request.at : nowIso();
    const identity = normalizeIdentity(request && request.identity);
    const resource = request && request.resource;
    const action = (request && request.action) || "read";
    const district = districtById(resource);
    const checkpoint = CHECKPOINTS.find(function (c) { return c.id === resource; });

    function deny(reason) {
      return {
        allow: false,
        failClosed: true,
        reason: reason,
        resource: resource || null,
        action: action,
        at: started,
        publicDetail: "Access denied."
      };
    }

    if (!resource) return deny("missing-resource");
    if (!identity) return deny("missing-or-unknown-identity");

    const sensitive = (district && district.sensitive) || (checkpoint && checkpoint.restricted) || SENSITIVE_DISTRICTS.includes(resource);
    const destructive = action === "delete" || action === "purge" || action === "mutate-gate" || action === "checkout";

    if (action === "mutate-gate") return deny("gates-are-read-only");
    if (action === "checkout" || action === "pay") return deny("checkout-disabled");

    if (!sensitive && !destructive && (action === "read" || action === "enter")) {
      return { allow: true, failClosed: true, reason: "public-read", resource: resource, action: action, at: started, publicDetail: "Allowed." };
    }

    if (!identity.lingoId) return deny("lingo-id-required");
    if (sensitive && !identity.mfa) return deny("lingo-id-mfa-required");
    if (sensitive && !ELEVATED_ROLES.includes(identity.role)) return deny("elevated-role-required");
    if (resource === "lanevault" && identity.role !== "vault-custodian" && identity.role !== "admin") return deny("vault-role-required");
    if ((resource === "storage" || resource === "cp-storage") && destructive && identity.role !== "storage-approver" && identity.role !== "admin") {
      return deny("storage-approver-required");
    }
    if (identity.role === "admin" && !identity.adminGate) return deny("admin-gate-required");

    if (destructive) {
      const approvals = Array.isArray(request.approvals) ? request.approvals : [];
      const unique = [];
      approvals.forEach(function (a) {
        if (a && typeof a.id === "string" && a.id && a.id !== identity.id && !unique.includes(a.id) && a.approved === true) unique.push(a.id);
      });
      if (unique.length < 2) return deny("two-person-approval-required");
    }

    if (sensitive || destructive || ELEVATED_ROLES.includes(identity.role)) {
      return { allow: true, failClosed: true, reason: "elevated-allow", resource: resource, action: action, at: started, publicDetail: "Allowed for elevated session." };
    }

    return deny("default-deny");
  }

  function auditAccess(ledger, request, decision) {
    const at = decision.at || nowIso();
    return recordExecution(ledger, {
      kind: "access-attempt",
      actor: (request.identity && request.identity.id) || "anonymous",
      start: at,
      finish: at,
      result: decision.allow ? "ALLOW" : "DENY",
      evidence: decision.reason,
      district: request.resource,
      checkpoint: request.resource && String(request.resource).indexOf("cp-") === 0 ? request.resource : null
    });
  }

  function publicDistrictView(districtId, identity) {
    const district = districtById(districtId);
    if (!district) return { ok: false, reason: "unknown-district" };
    if (!district.sensitive) {
      return { ok: true, district: district, detail: district.summary, sensitiveHidden: false };
    }
    const decision = evaluateAccess({ identity: identity, resource: districtId, action: "read" });
    if (!decision.allow) {
      return {
        ok: true,
        district: { id: district.id, name: district.name, sensitive: true },
        detail: "Restricted area. Public preview shows the lock only. Pipeline, vault, and storage contents stay hidden.",
        sensitiveHidden: true,
        access: decision.reason
      };
    }
    return { ok: true, district: district, detail: district.summary, sensitiveHidden: false };
  }

  function reflectGates(payload) {
    const source = payload && payload.gates && typeof payload.gates === "object" ? payload.gates : GATE_SNAPSHOT;
    const gates = {};
    Object.keys(GATE_SNAPSHOT).forEach(function (key) {
      gates[key] = typeof source[key] === "string" ? source[key] : GATE_SNAPSHOT[key];
    });
    return {
      readOnly: true,
      mutation: false,
      fail_closed: payload && payload.fail_closed === false ? true : true,
      mutation_freeze: true,
      lkg: "PROTECTED",
      gates: gates,
      source: payload && payload.gates ? "api-or-caller" : "local-snapshot"
    };
  }

  function assertNoGateMutation(action) {
    if (action && action !== "read") {
      return { ok: false, reason: "gates-are-read-only" };
    }
    return { ok: true, action: "read" };
  }

  const BLOCKED_AD = [/gambl/i, /casino cash/i, /real money/i, /guaranteed win/i, /risk[- ]free/i, /cure/i, /miracle/i];

  function reviewCreative(creative) {
    const reasons = [];
    if (!creative || creative.label !== "Ad") reasons.push("missing-ad-label");
    if (!creative || (creative.creative !== "SAMPLE" && creative.sample !== true)) reasons.push("unlabeled-sample");
    const text = [creative && creative.headline, creative && creative.body, creative && (creative.claims || []).join(" ")].join(" ");
    BLOCKED_AD.forEach(function (re) { if (re.test(text)) reasons.push("blocked-claim"); });
    if (creative && creative.gambling) reasons.push("gambling-cue");
    if (creative && creative.moneyCue) reasons.push("real-money-cue");
    if (creative && creative.audience === "under-18" ) reasons.push("under-18-targeting-blocked");
    if (creative && Number(creative.ageMin) < 0) reasons.push("invalid-age");
    const allow = reasons.length === 0;
    return { allow: allow, reasons: reasons, disclosure: "Ad" };
  }

  function under18Filter(creative, viewerAge) {
    const review = reviewCreative(creative);
    if (!review.allow) return { show: false, reason: review.reasons[0] };
    if (typeof viewerAge === "number" && viewerAge < 18 && creative.ageMin > viewerAge) {
      return { show: false, reason: "age-filter" };
    }
    if (typeof viewerAge === "number" && viewerAge < 18 && creative.audience === "adult") {
      return { show: false, reason: "under-18-filter" };
    }
    return { show: true, reason: "ok" };
  }

  const RETENTION = Object.freeze([
    { id: "stale-workflow-sample", kind: "stale-workflow", ageDays: 45, state: "recycle" },
    { id: "old-preview-sample", kind: "old-preview", ageDays: 20, state: "recycle" },
    { id: "expired-data-sample", kind: "expired-data", ageDays: 90, state: "recycle" },
    { id: "active-preview-sample", kind: "preview", ageDays: 2, state: "active" }
  ]);

  function retentionPlan(items) {
    return (items || RETENTION).map(function (item) {
      const expired = item.ageDays >= 14 && item.state !== "active";
      return {
        id: item.id,
        kind: item.kind,
        action: expired ? "hold-for-approval" : "keep",
        destructive: false
      };
    });
  }

  function requestDeletion(ledger, request) {
    const decision = evaluateAccess({
      identity: request.identity,
      resource: "storage",
      action: "delete",
      approvals: request.approvals,
      at: request.at
    });
    auditAccess(ledger, { identity: request.identity, resource: "storage", action: "delete" }, decision);
    if (!decision.allow) {
      return { deleted: false, decision: decision };
    }
    return {
      deleted: false,
      queued: true,
      decision: decision,
      note: "Approval recorded. Destructive deletion stays disabled until a separate owner authorization."
    };
  }

  function lineById(id) {
    return LINES.find(function (line) { return line.id === id; }) || null;
  }

  function vehicleById(id) {
    return FLEET.find(function (v) { return v.id === id; }) || null;
  }

  function simulateTrip(vehicleId, tick) {
    const vehicle = vehicleById(vehicleId);
    if (!vehicle) return { ok: false, reason: "unknown-vehicle" };
    const line = lineById(vehicle.route);
    if (!line) return { ok: false, reason: "unknown-route" };
    const t = Number.isFinite(tick) ? Math.abs(Math.floor(tick)) : 0;
    const index = t % line.stops.length;
    const checkpoint = line.stops[index];
    return {
      ok: true,
      vehicle: vehicle.id,
      kind: vehicle.kind,
      route: line.id,
      tick: t,
      stopIndex: index,
      checkpoint: checkpoint,
      hazardLight: vehicle.hazardLight === true
    };
  }

  function authorizeVehicle(vehicleId, identity) {
    const vehicle = vehicleById(vehicleId);
    if (!vehicle) return { allow: false, reason: "unknown-vehicle", failClosed: true };
    if (vehicle.role === "passenger" || vehicle.role === "visitor") {
      return { allow: true, reason: "public-transit", failClosed: true };
    }
    const decision = evaluateAccess({ identity: identity, resource: "transit", action: "operate" });
    if (!identity || !normalizeIdentity(identity)) return { allow: false, reason: "missing-or-unknown-identity", failClosed: true };
    if (!identity.lingoId) return { allow: false, reason: "lingo-id-required", failClosed: true };
    if (!ELEVATED_ROLES.includes(identity.role) && identity.role !== "operator") {
      return { allow: false, reason: "vehicle-authorization-denied", failClosed: true };
    }
    if (identity.role === "admin" && !identity.adminGate) return { allow: false, reason: "admin-gate-required", failClosed: true };
    return { allow: true, reason: "authorized-service-vehicle", failClosed: true, vehicle: vehicle.id, note: decision.reason };
  }

  function runTrip(ledger, vehicleId, ticks, identity, clockStart) {
    const vehicle = vehicleById(vehicleId);
    const auth = authorizeVehicle(vehicleId, identity || { id: "visitor-public", role: "visitor", lingoId: false, mfa: false });
    const startBase = Date.parse(clockStart || "2027-01-01T00:00:00.000Z");
    const events = [];
    if (!auth.allow) {
      const at = new Date(startBase).toISOString();
      const entry = recordExecution(ledger, {
        kind: "vehicle-trip",
        actor: vehicleId,
        start: at,
        finish: at,
        result: "DENY",
        evidence: auth.reason,
        district: "transit"
      });
      return { ok: false, auth: auth, events: [entry] };
    }
    const count = Math.max(1, ticks || 1);
    for (let i = 0; i < count; i++) {
      const sim = simulateTrip(vehicleId, i);
      const start = new Date(startBase + i * 1000).toISOString();
      const finish = new Date(startBase + i * 1000 + 400).toISOString();
      const entry = recordExecution(ledger, {
        kind: "checkpoint-pass",
        actor: vehicleId,
        start: start,
        finish: finish,
        result: "PASS",
        evidence: vehicle.kind + " passed " + sim.checkpoint,
        checkpoint: sim.checkpoint,
        district: "transit"
      });
      events.push(entry);
    }
    return { ok: true, auth: auth, events: events, vehicle: vehicle.id };
  }

  function recoverFailedJob(ledger, job, identity) {
    const at = (job && job.at) || nowIso();
    if (!job || job.state !== "failed" && job.state !== "stuck") {
      return { recovered: false, reason: "job-not-failed" };
    }
    const decision = evaluateAccess({ identity: identity, resource: "tunnels", action: "read", at: at });
    auditAccess(ledger, { identity: identity, resource: "tunnels" }, decision);
    if (!decision.allow) return { recovered: false, reason: decision.reason };
    const entry = recordExecution(ledger, {
      kind: "liquidator-recovery",
      actor: "tow",
      start: at,
      finish: at,
      result: "QUEUED",
      evidence: "Failed job queued for recovery. Liquidator runtime is not activated.",
      district: "transit"
    });
    return { recovered: false, queued: true, entry: entry, note: "Recovery is recorded, not executed against production." };
  }

  function routeHelp(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return { district: "welcome", reason: "empty-query" };
    const hit = ROUTING_HELP.find(function (row) { return q.indexOf(row.ask) !== -1 || row.ask.indexOf(q) !== -1; });
    if (hit) return { district: hit.district, reason: "matched" };
    const district = DISTRICTS.find(function (d) { return d.name.toLowerCase().indexOf(q) !== -1 || d.id.indexOf(q) !== -1; });
    if (district) return { district: district.id, reason: "name" };
    return { district: "welcome", reason: "no-match" };
  }

  function suggestDistrict(interestIds) {
    const ids = Array.isArray(interestIds) ? interestIds : [];
    for (let i = 0; i < INTERESTS.length; i++) {
      if (ids.includes(INTERESTS[i].id)) return INTERESTS[i].district;
    }
    return "lighthouse";
  }

  function onboardingPlan(visit) {
    const returning = !!(visit && visit.returning);
    return {
      returning: returning,
      steps: returning
        ? ["orientation", "resume"]
        : ["greeting", "what-the-city-is", "interests", "suggested-district"],
      production: "gated",
      checkout: false
    };
  }

  function mallCatalog() {
    return {
      checkout: FLAGS.checkout,
      payments: FLAGS.payments,
      retail: MALL.retail.map(function (slot) {
        return Object.assign({}, slot, { buy: false, price: null, sampleLabel: "SAMPLE" });
      }),
      foodCourts: MALL.foodCourts
    };
  }

  function civicStatus() {
    return CIVIC_STATUS;
  }

  function engineHealth() {
    const civic = (typeof globalThis !== "undefined" && globalThis.LingoLaneZoneCivic) || null;
    const logistics = (typeof globalThis !== "undefined" && globalThis.LingoLaneZoneLogistics) || null;
    const reg = REG;
    const engines = {};
    (reg && reg.ENGINES ? reg.ENGINES : []).forEach(function (name) { engines[name] = "linked"; });
    return {
      registry: !!reg,
      logistics: !!logistics,
      civic: civic ? civic.health() : { missing: true },
      engines: engines,
      flags: FLAGS,
      productionMutation: false
    };
  }

  function securityPanel() {
    return {
      alerts: [{ id: "alert-g02", level: "watch", text: "G02 remains FAIL / UNVERIFIED. Production gated." }],
      incidents: [],
      patrolCoverage: "SAMPLE patrol ring defined; live patrol not activated",
      camerasPublic: CAMERAS.filter(function (c) { return !c.sensitive; }).map(function (c) { return c.publicLabel; }),
      sensitiveCamerasHidden: true
    };
  }

  const NEWS_SEED = Object.freeze([
    { id: "news-sample-1", title: "SAMPLE changelog", result: "PREVIEW", at: "preview", evidence: "LingoLaneZone preview opened. Production remains gated." },
    { id: "news-sample-2", title: "SAMPLE incident watch", result: "WATCH", at: "preview", evidence: "G02 remains FAIL / UNVERIFIED. No gate was changed." }
  ]);

  function newsFromLedger(ledger) {
    const entries = (ledger && ledger.entries) || [];
    const live = entries.slice(-12).reverse().map(function (entry) {
      return {
        id: entry.id,
        title: entry.kind,
        result: entry.result,
        at: entry.finish,
        evidence: entry.evidence
      };
    });
    return NEWS_SEED.concat(live);
  }

  function flags() {
    return FLAGS;
  }

  function cityManifest() {
    return {
      version: VERSION,
      route: ROUTE,
      districts: DISTRICTS,
      checkpoints: CHECKPOINTS,
      lines: LINES,
      fleet: FLEET,
      flags: FLAGS,
      security: SECURITY_DIVISION,
      bridgeNote: BRIDGE.note
    };
  }

  return {
    VERSION: VERSION,
    ROUTE: ROUTE,
    FLAGS: FLAGS,
    GATE_SNAPSHOT: GATE_SNAPSHOT,
    DISTRICTS: DISTRICTS,
    ROUTING_HELP: ROUTING_HELP,
    INTERESTS: INTERESTS,
    CHECKPOINTS: CHECKPOINTS,
    LINES: LINES,
    FLEET: FLEET,
    ADS: ADS,
    SCULPTURES: SCULPTURES,
    MALL: MALL,
    CIVIC_STATUS: CIVIC_STATUS,
    BRIDGE: BRIDGE,
    SECURITY_DIVISION: SECURITY_DIVISION,
    GUARDS: GUARDS,
    CAMERAS: CAMERAS,
    RETENTION: RETENTION,
    createLedger: createLedger,
    recordExecution: recordExecution,
    correlateTrace: correlateTrace,
    evaluateAccess: evaluateAccess,
    auditAccess: auditAccess,
    publicDistrictView: publicDistrictView,
    reflectGates: reflectGates,
    assertNoGateMutation: assertNoGateMutation,
    reviewCreative: reviewCreative,
    under18Filter: under18Filter,
    retentionPlan: retentionPlan,
    requestDeletion: requestDeletion,
    simulateTrip: simulateTrip,
    authorizeVehicle: authorizeVehicle,
    runTrip: runTrip,
    recoverFailedJob: recoverFailedJob,
    routeHelp: routeHelp,
    suggestDistrict: suggestDistrict,
    onboardingPlan: onboardingPlan,
    mallCatalog: mallCatalog,
    civicStatus: civicStatus,
    engineHealth: engineHealth,
    securityPanel: securityPanel,
    newsFromLedger: newsFromLedger,
    flags: flags,
    cityManifest: cityManifest,
    districtById: districtById
  };
});
