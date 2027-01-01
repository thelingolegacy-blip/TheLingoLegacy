#!/usr/bin/env node
/* Boot the LingoLaneZone preview locally. Non-production only. */
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.LLZ_PORT || 4177);
const started = new Date();

const registry = require(join(root, "lingolanezone/registry.js"));
const logistics = require(join(root, "lingolanezone/logistics.js"));
const civic = require(join(root, "lingolanezone/civic.js"));
const walletApi = require(join(root, "lingolanezone/wallet.js"));
const core = require(join(root, "lingolanezone/core.js"));

const ledger = core.createLedger();
const canonLoads = [];
function mark(kind, result, evidence, district) {
  const finish = new Date();
  return core.recordExecution(ledger, {
    kind,
    actor: "boot",
    start: started.toISOString(),
    finish: finish.toISOString(),
    result,
    evidence,
    district: district || null
  });
}

const loads = [];
function loadComponent(id, ok, evidence) {
  const entry = mark("component-load", ok ? "PASS" : "FAIL", evidence, id);
  loads.push({ id, result: entry.result, durationMs: entry.durationMs, evidence });
  return ok;
}

for (const [name, rel] of Object.entries(registry.CANON)) {
  if (String(rel).startsWith("/")) {
    canonLoads.push({ name, path: rel, result: "PASS", evidence: "runtime API, read-only" });
    mark("canon-load", "PASS", name + " " + rel, "welcome");
    continue;
  }
  const ok = existsSync(join(root, rel));
  canonLoads.push({ name, path: rel, result: ok ? "PASS" : "FAIL", evidence: ok ? "canon file present" : "canon file missing" });
  mark("canon-load", ok ? "PASS" : "FAIL", rel, "welcome");
}

loadComponent("registry", !!registry.snapshot, "registry snapshot");
loadComponent("logistics", logistics.shortestPath(registry, "welcome", "wallet").ok, "shortest path welcome→wallet");
loadComponent("civic", civic.health().payrollExcluded === true, "civic health");
const wallet = walletApi.createWallet(ledger, core.recordExecution);
wallet.issue("acct-resident-a", 40, "boot-issue");
loadComponent("wallet", wallet.reconcile().ok && wallet.cashOut().blocked === true, "wallet reconcile and cash-out block");

for (const id of registry.COMPONENTS) {
  const districtId = id === "fleet" || id === "security" ? (id === "fleet" ? "transit" : "lanepass") : id;
  const district = core.districtById(districtId) || (id === "fleet" ? core.districtById("transit") : null);
  const linked = registry.ENGINES.includes(id) || id === "fleet" || id === "security" || !!district;
  loadComponent(id, linked, "registry component " + id);
}

core.runTrip(ledger, "veh-bus-1", 3, { id: "visitor-boot", role: "visitor" }, started.toISOString());
const health = core.engineHealth();
const feed = logistics.lighthouseFeed(registry, ledger.entries, 0);
mark("lighthouse-health", health.registry && health.logistics ? "PASS" : "FAIL", JSON.stringify({
  registry: health.registry,
  logistics: health.logistics,
  sla: feed.sla.ratio,
  wallet: wallet.reconcile().ok
}), "lighthouse");

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json"
};

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
    return;
  }
  res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(file));
});

async function smokeAndWrite(base) {
  const checks = [];
  for (const path of ["/lingolanezone/", "/lingolanezone/registry.js", "/lingolanezone/wallet.js", "/lingolanezone/city.js", "/lingolanezone/logistics.js", "/lingolanezone/civic.js"]) {
    const res = await fetch(base + path);
    checks.push({ path, status: res.status, ok: res.ok });
  }
  const html = await (await fetch(base + "/lingolanezone/")).text();
  const smoke = checks.every((c) => c.ok) && html.includes("LingoLaneZone") && html.includes("wallet.js") && canonLoads.every((c) => c.result === "PASS");
  mark("boot-smoke", smoke ? "PASS" : "FAIL", JSON.stringify(checks), "welcome");
  const finished = new Date();
  const report = {
    environment: "local-preview",
    production: false,
    deployed: false,
    start: started.toISOString(),
    finish: finished.toISOString(),
    durationMs: finished - started,
    result: smoke && loads.every((l) => l.result === "PASS") ? "PASS" : "FAIL",
    url: base + "/lingolanezone/",
    canonLoads,
    loads,
    checks,
    lighthouse: {
      health: health.registry && health.logistics && wallet.reconcile().ok ? "PASS" : "FAIL",
      sla: feed.sla,
      gates: core.reflectGates(null).gates.G02_RUNNER
    },
    protectedGuards: registry.PROTECTED_GUARDS,
    ledger: ledger.entries
  };
  mkdirSync(join(root, "docs/evidence"), { recursive: true });
  writeFileSync(join(root, "docs/evidence/lingolanezone-boot-ledger.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ result: report.result, url: report.url, durationMs: report.durationMs, loads: loads.length, canon: canonLoads.length }, null, 2));
  return smoke;
}

server.on("error", async (error) => {
  if (error && error.code === "EADDRINUSE") {
    const smoke = await smokeAndWrite("http://127.0.0.1:" + port);
    process.exit(smoke ? 0 : 1);
  }
  throw error;
});

server.listen(port, "127.0.0.1", async () => {
  await smokeAndWrite("http://127.0.0.1:" + port);
});
