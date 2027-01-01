/* LingoLaneZone city registry — single source of truth for districts, routes, roles, and flags.
   Non-production preview configuration. Production mutation stays locked. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LingoLaneZoneRegistry = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CANON = Object.freeze({
    readme: "README.md",
    governance: "docs/AGENT-LEADERSHIP-GOVERNANCE.md",
    designSystem: "studio-sites/DESIGN-SYSTEM-AND-ASSET-BLUEPRINT.md",
    brand: "docs/UNIFIED-BRAND-FRAMEWORK.md",
    routes: "studio/routes.json",
    surfaces: "studio/surface-contracts.json",
    gatesApi: "/api/v1/platform/gates",
    razor: "docs/lingocloud/driplets/registry.json",
    dripgrid: "ops/driplets/dripgrid/inventory.json",
    lingotrace: "skills/lingo/SKILL.md",
    portfolio: "static-site/portfolio.json"
  });

  const FLAGS = Object.freeze({
    environment: "preview",
    productionMutation: false,
    changeFreeze: true,
    failClosed: true,
    g02Locked: true,
    checkout: false,
    payments: false,
    payrollInCity: false,
    employeeRecordsInCity: false,
    previewSimulations: true,
    sampleData: true,
    localLedger: true,
    localAutomationSim: true,
    automation: false,
    integrations: false,
    previewIntegrationsReadOnly: true,
    soundDefault: false,
    liveTelemetry: false,
    mfaProvider: "lingo-id"
  });

  const PROTECTED_GUARDS = Object.freeze([
    { id: "g02", class: "protected", state: "FAIL / UNVERIFIED", change: "untouched" },
    { id: "change-freeze", class: "protected", state: "ACTIVE", change: "untouched" },
    { id: "fail-closed", class: "protected", state: "ACTIVE", change: "untouched" },
    { id: "production-deploy", class: "protected", state: "BLOCKED", change: "untouched" },
    { id: "checkout", class: "protected", state: "DISABLED", change: "untouched" },
    { id: "gate-mutation", class: "protected", state: "READ ONLY", change: "untouched" }
  ]);

  const ROLES = Object.freeze([
    "visitor", "resident", "business", "worker", "manager",
    "operator", "admin", "vault-custodian", "storage-approver", "security"
  ]);

  const DISTRICTS = Object.freeze([
    { id: "welcome", name: "LINGO Welcome Center", kind: "hub", summary: "Front door, onboarding, and district routing.", sensitive: false, public: true, engine: "welcome" },
    { id: "lighthouse", name: "Lighthouse", kind: "command", summary: "Command beacon. Read-only health of districts, engines, and G-gates.", sensitive: false, public: true, engine: "lighthouse" },
    { id: "lanewatch", name: "LaneWatch", kind: "outpost", summary: "Monitoring outpost. Camera observations roll up here.", sensitive: false, public: true, engine: "security" },
    { id: "lanevault", name: "LaneVault", kind: "outpost", summary: "Secure records vault. Deny by default.", sensitive: true, public: false, engine: "security" },
    { id: "lanepass", name: "LanePass", kind: "outpost", summary: "Access and authorization gate.", sensitive: false, public: true, engine: "security" },
    { id: "billboards", name: "Billboards", kind: "district", summary: "Brand-safe ad network with clear Ad labels.", sensitive: false, public: true, engine: "billboards" },
    { id: "sculptures", name: "Sculptures", kind: "district", summary: "Reusable templates and backgrounds for LINGO worlds.", sensitive: false, public: true, engine: "sculptures" },
    { id: "tunnels", name: "Lingo Tunnels", kind: "district", summary: "Underground job and data wiring. Elevated access.", sensitive: true, public: false, engine: "tunnels" },
    { id: "storage", name: "Lingo Storage", kind: "district", summary: "Retention, recycle, and approved cleanup.", sensitive: true, public: false, engine: "storage" },
    { id: "news", name: "Lingo News", kind: "district", summary: "Changelog, releases, and incidents from ledger evidence.", sensitive: false, public: true, engine: "news" },
    { id: "bridge", name: "Bridge", kind: "district", summary: "Read-only handoffs to other LINGO worlds and environments.", sensitive: false, public: true, engine: "bridge" },
    { id: "mall", name: "LINGO Mall", kind: "district", summary: "Commerce district with retail storefronts and food courts. Checkout off.", sensitive: false, public: true, engine: "mall" },
    { id: "transit", name: "Transit District", kind: "district", summary: "Stations, checkpoints, fleet, logistics, and Transit Security Division.", sensitive: false, public: true, engine: "transit" },
    { id: "residential", name: "Residential District", kind: "district", summary: "SAMPLE personal spaces, preferences, and household services. No real addresses.", sensitive: false, public: true, engine: "residential" },
    { id: "community", name: "Community District", kind: "district", summary: "SAMPLE resident profiles, groups, events, and announcements.", sensitive: false, public: true, engine: "community" },
    { id: "commercial", name: "Commercial District", kind: "district", summary: "SAMPLE headquarters, workstations, and manager views. No payroll.", sensitive: false, public: true, engine: "commercial" },
    { id: "wallet", name: "Universal Legacy Wallet", kind: "district", summary: "Virtual Lingo Coins simulation. Not a bank. Real money is off.", sensitive: false, public: true, engine: "wallet" }
  ]);

  const COMPONENTS = Object.freeze([
    "lighthouse", "billboards", "sculptures", "tunnels", "storage", "news", "bridge",
    "welcome", "mall", "transit", "fleet", "security", "residential", "commercial", "community", "wallet"
  ]);

  const CHECKPOINTS = Object.freeze([
    { id: "cp-welcome", name: "Welcome Center stop", district: "welcome" },
    { id: "cp-train", name: "LINGO Train Station", district: "transit", station: true, mode: "train" },
    { id: "cp-bus", name: "LINGO Bus Station", district: "transit", station: true, mode: "bus" },
    { id: "cp-mall", name: "Mall stop", district: "mall" },
    { id: "cp-lighthouse", name: "Lighthouse stop", district: "lighthouse" },
    { id: "cp-billboards", name: "Billboards stop", district: "billboards" },
    { id: "cp-sculptures", name: "Sculptures stop", district: "sculptures" },
    { id: "cp-tunnels", name: "Tunnels checkpoint", district: "tunnels", restricted: true },
    { id: "cp-storage", name: "Storage checkpoint", district: "storage", restricted: true },
    { id: "cp-news", name: "News stop", district: "news" },
    { id: "cp-bridge", name: "Bridge stop", district: "bridge" },
    { id: "cp-residential", name: "Residential stop", district: "residential" },
    { id: "cp-community", name: "Community stop", district: "community" },
    { id: "cp-commercial", name: "Commercial stop", district: "commercial" },
    { id: "cp-wallet", name: "Wallet stop", district: "wallet" },
    { id: "cp-vault", name: "LaneVault checkpoint", district: "lanevault", restricted: true },
    { id: "cp-watch", name: "LaneWatch stop", district: "lanewatch" },
    { id: "cp-pass", name: "LanePass stop", district: "lanepass" }
  ]);

  const EDGES = Object.freeze([
    ["welcome", "transit", 2], ["welcome", "mall", 3], ["welcome", "lighthouse", 4],
    ["transit", "mall", 2], ["transit", "residential", 3], ["transit", "community", 3],
    ["transit", "commercial", 3], ["mall", "commercial", 2], ["mall", "community", 3],
    ["lighthouse", "lanewatch", 2], ["lighthouse", "lanepass", 2], ["lighthouse", "news", 3],
    ["lanepass", "lanevault", 2], ["lanewatch", "billboards", 2], ["billboards", "sculptures", 2],
    ["sculptures", "bridge", 3], ["bridge", "news", 2], ["news", "tunnels", 3],
    ["tunnels", "storage", 2], ["storage", "lanevault", 3], ["residential", "community", 2],
    ["commercial", "bridge", 4], ["mall", "lighthouse", 3],
    ["wallet", "mall", 2], ["wallet", "commercial", 2], ["wallet", "lanevault", 2]
  ]);

  const LINES = Object.freeze([
    { id: "train-gold", name: "Gold Line", mode: "train", headwayTicks: 4, capacity: 80, slaTicks: 6, stops: ["cp-welcome", "cp-train", "cp-mall", "cp-lighthouse", "cp-bridge", "cp-news", "cp-train", "cp-welcome"] },
    { id: "train-purple", name: "Purple Line", mode: "train", headwayTicks: 5, capacity: 60, slaTicks: 7, stops: ["cp-train", "cp-sculptures", "cp-billboards", "cp-commercial", "cp-mall", "cp-train"] },
    { id: "bus-loop", name: "City Bus Loop", mode: "bus", headwayTicks: 3, capacity: 32, slaTicks: 5, stops: ["cp-welcome", "cp-bus", "cp-mall", "cp-wallet", "cp-residential", "cp-community", "cp-watch", "cp-pass", "cp-bus", "cp-welcome"] },
    { id: "bus-service", name: "Service Bus", mode: "bus", headwayTicks: 6, capacity: 16, slaTicks: 8, stops: ["cp-bus", "cp-storage", "cp-tunnels", "cp-vault", "cp-bus"] },
    { id: "patrol-ring", name: "Patrol Ring", mode: "patrol", headwayTicks: 4, capacity: 4, slaTicks: 6, stops: ["cp-pass", "cp-watch", "cp-lighthouse", "cp-mall", "cp-welcome", "cp-pass"] }
  ]);

  const FLEET = Object.freeze([
    { id: "veh-train-1", name: "Gold Line train", kind: "train", route: "train-gold", hazardLight: false, role: "passenger", capacity: 80, home: "transit" },
    { id: "veh-train-2", name: "Purple Line train", kind: "train", route: "train-purple", hazardLight: false, role: "passenger", capacity: 60, home: "transit" },
    { id: "veh-bus-1", name: "City loop bus", kind: "bus", route: "bus-loop", hazardLight: false, role: "passenger", capacity: 32, home: "transit" },
    { id: "veh-bus-2", name: "Service bus", kind: "bus", route: "bus-service", hazardLight: false, role: "service", capacity: 16, home: "transit" },
    { id: "veh-car-1", name: "Lane car", kind: "car", route: "bus-loop", hazardLight: false, role: "visitor", capacity: 4, home: "transit" },
    { id: "veh-tow-1", name: "Recovery tow truck", kind: "tow", route: "patrol-ring", hazardLight: true, role: "recovery", capacity: 2, home: "transit" },
    { id: "veh-clean-1", name: "Storage cleanup truck", kind: "cleanup", route: "bus-service", hazardLight: false, role: "cleanup", capacity: 8, home: "storage" },
    { id: "veh-util-1", name: "Tunnels utility van", kind: "utility", route: "bus-service", hazardLight: false, role: "maintenance", capacity: 3, home: "tunnels" },
    { id: "veh-deliv-1", name: "Mall delivery van", kind: "delivery", route: "bus-loop", hazardLight: false, role: "delivery", capacity: 10, home: "mall" },
    { id: "veh-patrol-1", name: "Patrol vehicle", kind: "patrol", route: "patrol-ring", hazardLight: false, role: "patrol", capacity: 4, home: "transit" }
  ]);

  const ENGINES = Object.freeze([
    "welcome", "lighthouse", "security", "billboards", "sculptures", "tunnels", "storage",
    "news", "bridge", "mall", "transit", "fleet", "logistics", "residential", "community", "commercial", "wallet", "ledger"
  ]);

  function snapshot() {
    return {
      version: "1.0.0",
      route: "/lingolanezone/",
      canon: CANON,
      flags: FLAGS,
      protectedGuards: PROTECTED_GUARDS,
      roles: ROLES,
      districts: DISTRICTS,
      components: COMPONENTS,
      checkpoints: CHECKPOINTS,
      edges: EDGES,
      lines: LINES,
      fleet: FLEET,
      engines: ENGINES
    };
  }

  return {
    CANON: CANON,
    FLAGS: FLAGS,
    PROTECTED_GUARDS: PROTECTED_GUARDS,
    ROLES: ROLES,
    DISTRICTS: DISTRICTS,
    COMPONENTS: COMPONENTS,
    CHECKPOINTS: CHECKPOINTS,
    EDGES: EDGES,
    LINES: LINES,
    FLEET: FLEET,
    ENGINES: ENGINES,
    snapshot: snapshot
  };
});
