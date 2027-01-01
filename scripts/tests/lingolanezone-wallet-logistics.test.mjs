import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const registry = require("../../lingolanezone/registry.js");
const logistics = require("../../lingolanezone/logistics.js");
const civic = require("../../lingolanezone/civic.js");
const walletApi = require("../../lingolanezone/wallet.js");
const core = require("../../lingolanezone/core.js");

test("shortest path is deterministic and wallet links to mall, commercial, and vault", () => {
  const a = logistics.shortestPath(registry, "welcome", "wallet");
  const b = logistics.shortestPath(registry, "welcome", "wallet");
  assert.deepEqual(a, b);
  assert.equal(a.ok, true);
  assert.equal(logistics.shortestPath(registry, "wallet", "mall").distance, 2);
  assert.equal(logistics.shortestPath(registry, "wallet", "commercial").distance, 2);
  assert.equal(logistics.shortestPath(registry, "wallet", "lanevault").distance, 2);
});

test("schedules, dispatch, load, and sla are deterministic", () => {
  const line = registry.LINES[0];
  assert.deepEqual(logistics.schedule(line, 8), logistics.schedule(line, 8));
  assert.equal(logistics.schedule(line, 8).departureDue, true);
  const job = logistics.dispatch(registry, { id: "job-stuck", kind: "stuck", district: "tunnels" });
  assert.equal(job.vehicle, "veh-tow-1");
  assert.equal(job.roadside, true);
  const load = logistics.loadFactor(10, 32);
  assert.equal(load.overloaded, false);
  assert.equal(logistics.loadFactor(40, 32).overloaded, true);
  const ledger = core.createLedger();
  core.runTrip(ledger, "veh-bus-1", 3, { id: "visitor-1", role: "visitor" }, "2027-01-01T00:00:00.000Z");
  const stats = logistics.checkpointStats(ledger.entries);
  assert.equal(stats.count, 3);
  assert.equal(stats.minMs, 400);
  const sla = logistics.sla(ledger.entries, 500);
  assert.equal(sla.ratio, 1);
});

test("civic engines expose sample data and keep payroll out", () => {
  const health = civic.health();
  assert.equal(health.residential, true);
  assert.equal(health.community, true);
  assert.equal(health.commercial, true);
  assert.equal(health.payrollExcluded, true);
  assert.equal(health.forbiddenPresent, false);
  assert.ok(civic.RESIDENTIAL.spaces.every((space) => !("address" in space) && !("homeAddress" in space)));
  assert.match(civic.COMMUNITY.announcements[0].text, /No personal contact/);
  const manager = civic.managerView({ id: "m", role: "manager", lingoId: true });
  assert.equal(manager.view.deadlines[0].deadline, "preview");
  assert.equal(civic.COMMERCIAL.sharedFolders[0].visibility, "department");
  assert.equal(civic.managerView({ id: "v", role: "visitor" }).allow, false);
  assert.equal(civic.managerView({ id: "m", role: "manager", lingoId: true }).allow, true);
  assert.equal(civic.workstationFor({ id: "w", role: "worker", lingoId: true }).allow, true);
});

test("virtual wallet ledger stays balanced, idempotent, and reconciled", () => {
  const ledger = core.createLedger();
  const wallet = walletApi.createWallet(ledger, core.recordExecution);
  const first = wallet.issue("acct-resident-a", 40, "k-issue");
  const replay = wallet.issue("acct-resident-a", 40, "k-issue");
  assert.equal(first.ok, true);
  assert.equal(replay.replay, true);
  assert.equal(wallet.balanceOf("acct-resident-a"), 40);
  assert.equal(wallet.earn("acct-resident-a", 10, "k-earn").ok, true);
  assert.equal(wallet.spend("acct-resident-a", "acct-mall-loyalty", 5, "k-spend").ok, true);
  wallet.issue("acct-biz-atelier", 20, "k-biz");
  assert.equal(wallet.commercialTransfer("acct-biz-atelier", "acct-biz-press", 7, "k-xfer").ok, true);
  assert.equal(wallet.commercialTransfer("acct-resident-a", "acct-biz-press", 1, "k-bad").ok, false);
  assert.equal(wallet.hold("acct-resident-a", 8, "k-hold").ok, true);
  assert.equal(wallet.releaseHold("acct-resident-a", 8, "k-release").ok, true);
  const spendId = wallet.snapshot().transactions.find((tx) => tx.action === "spend").id;
  assert.equal(wallet.reverse(spendId, "k-rev").ok, true);
  const recon = wallet.reconcile();
  assert.equal(recon.ok, true);
  assert.equal(recon.trialBalance, 0);
  assert.ok(wallet.journal().every((tx) => tx.postings.reduce((sum, posting) => sum + posting.amount, 0) === 0));
  assert.equal(wallet.balanceOf("acct-resident-a"), 50);
  assert.equal(wallet.post({ action: "issue", idempotencyKey: "k-client", clientBalance: 999, postings: [{ account: "acct-treasury", amount: -1 }, { account: "acct-resident-a", amount: 1 }] }).reason, "client-supplied-balance-rejected");
  assert.equal(wallet.post({ action: "issue", idempotencyKey: "k-unbal", postings: [{ account: "acct-treasury", amount: -1 }, { account: "acct-resident-a", amount: 2 }] }).reason, "unbalanced-postings");
  assert.ok(ledger.entries.some((e) => e.kind === "wallet-issue" && e.result === "PASS"));
  assert.equal(core.correlateTrace(ledger.entries[0]).authorizes, false);
});

test("real-money wallet actions fail closed", () => {
  const wallet = walletApi.createWallet(core.createLedger(), core.recordExecution);
  const blocked = [
    wallet.payment(), wallet.cashOut(), wallet.transferOut(), wallet.giftCard(), wallet.redeem(), wallet.wager(),
    wallet.deposit(), wallet.withdrawal(), wallet.lend(), wallet.credit(), wallet.mainnet(), wallet.onchain()
  ];
  for (const result of blocked) {
    assert.equal(result.ok, false);
    assert.equal(result.blocked, true);
    assert.equal(result.realMoney, false);
  }
  assert.equal(walletApi.paymentAdapter.enabled, false);
  assert.equal(walletApi.paymentAdapter.call().blocked, true);
  assert.equal(wallet.post({ action: "cash-out", idempotencyKey: "nope", postings: [] }).blocked, true);
  assert.equal(wallet.post({ action: "deposit", idempotencyKey: "nope-2", postings: [] }).blocked, true);
  assert.equal(wallet.post({ action: "on-chain", idempotencyKey: "nope-3", postings: [] }).blocked, true);
});

test("wallet rejects replay side effects, survives crash, and rebuilds from the journal", () => {
  const ledger = core.createLedger();
  const wallet = walletApi.createWallet(ledger, core.recordExecution);
  assert.equal(wallet.issue("acct-resident-a", 12, "dup-key").ok, true);
  const replay = wallet.issue("acct-resident-a", 12, "dup-key");
  assert.equal(replay.replay, true);
  assert.equal(wallet.balanceOf("acct-resident-a"), 12);
  const crash = wallet.post({
    action: "earn",
    idempotencyKey: "crash-key",
    simulateCrash: true,
    postings: [{ account: "acct-treasury", amount: -3 }, { account: "acct-resident-a", amount: 3 }]
  });
  assert.equal(crash.committed, false);
  assert.equal(wallet.balanceOf("acct-resident-a"), 12);
  assert.equal(wallet.reconcile().trialBalance, 0);

  const saved = wallet.journal();
  const restarted = walletApi.createWallet(core.createLedger(), core.recordExecution);
  const rebuilt = restarted.rebuild(saved);
  assert.equal(rebuilt.ok, true);
  assert.equal(restarted.balanceOf("acct-resident-a"), 12);
  assert.equal(restarted.reconcile().trialBalance, 0);
  assert.ok(ledger.entries.some((entry) => entry.kind === "wallet-crash" && entry.result === "FAIL"));
});
