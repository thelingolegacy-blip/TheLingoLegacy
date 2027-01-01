import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const visitor = { id: "visitor-1", role: "visitor", lingoId: false, mfa: false };
const operator = { id: "op-1", role: "operator", lingoId: true, mfa: true };
const vault = { id: "vault-1", role: "vault-custodian", lingoId: true, mfa: true };
const approver = { id: "store-1", role: "storage-approver", lingoId: true, mfa: true };
const admin = { id: "admin-1", role: "admin", lingoId: true, mfa: true, adminGate: true };

const registry = require("../../lingolanezone/registry.js");
require("../../lingolanezone/logistics.js");
require("../../lingolanezone/civic.js");
require("../../lingolanezone/wallet.js");
const core = require("../../lingolanezone/core.js");

test("city route and districts include welcome, mall, transit, civic districts, and wallet", () => {
  assert.equal(core.ROUTE, "/lingolanezone/");
  const ids = core.DISTRICTS.map((d) => d.id);
  for (const id of ["welcome", "lighthouse", "lanewatch", "lanevault", "lanepass", "billboards", "sculptures", "tunnels", "storage", "news", "bridge", "mall", "transit", "community", "residential", "commercial", "wallet"]) {
    assert.ok(ids.includes(id), id);
  }
  assert.equal(registry.COMPONENTS.length, 16);
  assert.equal(core.civicStatus().payroll, "excluded");
  assert.equal(core.FLAGS.productionMutation, false);
  assert.equal(core.FLAGS.checkout, false);
});

test("ledger records start, finish, duration, result, and evidence", () => {
  const ledger = core.createLedger();
  const entry = core.recordExecution(ledger, {
    kind: "build-phase",
    start: "2027-01-01T00:00:00.000Z",
    finish: "2027-01-01T00:00:01.250Z",
    result: "PASS",
    evidence: "unit"
  });
  assert.equal(entry.durationMs, 1250);
  assert.equal(entry.result, "PASS");
  assert.equal(ledger.entries.length, 1);
  const trace = core.correlateTrace(entry);
  assert.equal(trace.authorizes, false);
  assert.equal(trace.executes, false);
});

test("access control fails closed and hides sensitive districts", () => {
  assert.equal(core.evaluateAccess({}).allow, false);
  assert.equal(core.evaluateAccess({ identity: visitor, resource: "storage", action: "read" }).allow, false);
  assert.equal(core.evaluateAccess({ identity: { id: "x", role: "unknown" }, resource: "lighthouse" }).allow, false);
  assert.equal(core.evaluateAccess({ identity: visitor, resource: "lighthouse", action: "read" }).allow, true);
  assert.equal(core.evaluateAccess({ identity: operator, resource: "tunnels", action: "read" }).allow, true);
  assert.equal(core.evaluateAccess({ identity: operator, resource: "lanevault", action: "read" }).allow, false);
  assert.equal(core.evaluateAccess({ identity: vault, resource: "lanevault", action: "read" }).allow, true);
  assert.equal(core.evaluateAccess({ identity: { ...admin, adminGate: false }, resource: "storage", action: "read" }).allow, false);
  assert.equal(core.evaluateAccess({ identity: admin, resource: "gates", action: "mutate-gate" }).reason, "gates-are-read-only");
  assert.equal(core.evaluateAccess({ identity: visitor, resource: "mall", action: "checkout" }).reason, "checkout-disabled");

  const hidden = core.publicDistrictView("lanevault", visitor);
  assert.equal(hidden.sensitiveHidden, true);
  assert.match(hidden.detail, /stay hidden/);
  assert.equal(hidden.district.summary, undefined);
});

test("every access attempt can be written to the ledger", () => {
  const ledger = core.createLedger();
  const request = { identity: visitor, resource: "storage", action: "read" };
  const decision = core.evaluateAccess(request);
  const entry = core.auditAccess(ledger, request, decision);
  assert.equal(entry.result, "DENY");
  assert.equal(entry.kind, "access-attempt");
});

test("storage deletion requires two distinct approvals and still does not delete", () => {
  const ledger = core.createLedger();
  const denied = core.requestDeletion(ledger, { identity: approver, approvals: [{ id: "a2", approved: true }] });
  assert.equal(denied.deleted, false);
  assert.equal(denied.decision.reason, "two-person-approval-required");

  const queued = core.requestDeletion(ledger, {
    identity: approver,
    approvals: [{ id: "a2", approved: true }, { id: "a3", approved: true }]
  });
  assert.equal(queued.deleted, false);
  assert.equal(queued.queued, true);
  assert.equal(ledger.entries.every((e) => e.kind === "access-attempt"), true);
});

test("gates reflection is read-only and keeps the worker snapshot", () => {
  const reflected = core.reflectGates({
    gates: { G02_RUNNER: "FAIL / UNVERIFIED", G05_RELEASE_CANDIDATE: "BLOCKED" },
    fail_closed: true
  });
  assert.equal(reflected.readOnly, true);
  assert.equal(reflected.mutation, false);
  assert.equal(reflected.gates.G00_SOURCE_AUTHORITY, "PASS");
  assert.equal(reflected.gates.G02_RUNNER, "FAIL / UNVERIFIED");
  assert.equal(core.assertNoGateMutation("write").ok, false);
  assert.equal(core.FLAGS.productionMutation, false);
  assert.equal(core.FLAGS.checkout, false);
  assert.equal(core.FLAGS.automation, false);
  assert.equal(core.FLAGS.integrations, false);
});

test("ad review requires disclosure, SAMPLE labeling, and blocks unsafe claims", () => {
  for (const ad of core.ADS) {
    assert.equal(ad.label, "Ad");
    assert.equal(core.reviewCreative(ad).allow, true);
  }
  assert.equal(core.reviewCreative({ label: "Ad", creative: "SAMPLE", headline: "Guaranteed win", claims: [] }).allow, false);
  assert.equal(core.reviewCreative({ label: "Promo", creative: "SAMPLE", headline: "Hello", claims: [] }).allow, false);
  assert.equal(core.under18Filter({ label: "Ad", creative: "SAMPLE", headline: "Studio pack", claims: [], ageMin: 13, audience: "general" }, 12).show, false);
  assert.equal(core.under18Filter(core.ADS[0], 16).show, true);
});

test("transit simulation is deterministic and records checkpoint ledger entries", () => {
  const a = core.simulateTrip("veh-bus-1", 3);
  const b = core.simulateTrip("veh-bus-1", 3);
  assert.deepEqual(a, b);
  assert.equal(a.checkpoint, core.LINES.find((l) => l.id === "bus-loop").stops[3]);

  const ledger = core.createLedger();
  const trip = core.runTrip(ledger, "veh-bus-1", 4, visitor, "2027-01-01T00:00:00.000Z");
  assert.equal(trip.ok, true);
  assert.equal(trip.events.length, 4);
  assert.equal(trip.events[0].kind, "checkpoint-pass");
  assert.ok(trip.events[0].durationMs >= 0);
  assert.ok(trip.events[0].checkpoint);

  const towDenied = core.authorizeVehicle("veh-tow-1", visitor);
  assert.equal(towDenied.allow, false);
  const towAllowed = core.authorizeVehicle("veh-tow-1", operator);
  assert.equal(towAllowed.allow, true);
});

test("welcome routing, mall checkout lock, and bridge note stay explicit", () => {
  assert.equal(core.routeHelp("gate health").district, "lighthouse");
  assert.equal(core.routeHelp("trains").district, "transit");
  assert.equal(core.suggestDistrict(["commerce"]), "mall");
  assert.equal(core.onboardingPlan({ returning: false }).steps[0], "greeting");
  assert.equal(core.onboardingPlan({ returning: true }).returning, true);
  const mall = core.mallCatalog();
  assert.equal(mall.checkout, false);
  assert.ok(mall.retail.every((slot) => slot.buy === false && slot.partnerClaim === false));
  assert.ok(mall.foodCourts.length >= 2);
  assert.match(core.BRIDGE.note, /Bridged Gap/);
  assert.equal(core.SECURITY_DIVISION.razor.displayName, "RAZOR DRIPLET");
  assert.equal(core.SECURITY_DIVISION.driftShield.foundInRepo, false);
  assert.equal(core.SECURITY_DIVISION.lingotrace.role.includes("Does not execute"), true);
});

test("lowest-score districts have explicit tested contracts", () => {
  assert.equal(core.SCULPTURES.length, 5);
  assert.deepEqual(core.SCULPTURES.map((item) => item.colors), [
    "purple/gold", "orange/sky blue", "plum/copper", "rose/gold", "teal/silver"
  ]);
  const news = core.newsFromLedger(core.createLedger());
  assert.ok(news.length >= 2);
  assert.match(news[0].title, /SAMPLE/);
  const tunnels = core.publicDistrictView("tunnels", visitor);
  assert.equal(tunnels.sensitiveHidden, true);
  assert.match(tunnels.detail, /Public preview shows the lock only/);
  assert.equal(core.DISTRICTS, registry.DISTRICTS);
});

test("surface markup declares identity, runtime, welcome entry, and no star glyphs", () => {
  const html = readFileSync(new URL("../../lingolanezone/index.html", import.meta.url), "utf8");
  assert.match(html, /data-lingo-surface="lingolanezone"/);
  assert.match(html, /studio\/runtime\/studio-runtime\.js/);
  assert.match(html, /studio\/runtime\/studio-surface\.js/);
  assert.match(html, /id="welcome"/);
  assert.match(html, /prefers-reduced-motion/);
  assert.doesNotMatch(html, /[★☆✦✧✩✪✫✬✭✮✯]/);
  const css = readFileSync(new URL("../../lingolanezone/city.css", import.meta.url), "utf8");
  assert.match(css, /prefers-reduced-motion/);
  assert.doesNotMatch(css, /[★☆]/);
});
