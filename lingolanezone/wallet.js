/* Universal Legacy Wallet preview engine.
   Virtual Lingo Coins only. Not a bank. Real money stays hard-blocked.
   Simulation ledger: append-only, double-entry, server-authoritative in this process. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LingoLaneZoneWallet = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const UNIT = "LINGO_COIN_VIRTUAL";
  const BLOCKED = Object.freeze([
    "payment", "cash-out", "cashout", "transfer-out", "gift-card", "redeem", "redeemable-reward", "wager", "wagering",
    "deposit", "withdrawal", "withdraw", "lending", "lend", "credit", "mainnet", "on-chain", "onchain"
  ]);

  function createWallet(evidenceLedger, recordExecution) {
    const accounts = new Map();
    const transactions = [];
    const idempotency = new Map();
    let seq = 0;

    function openAccount(id, owner, type) {
      if (accounts.has(id)) return accounts.get(id);
      const account = { id: id, owner: owner, type: type, unit: UNIT, status: "open" };
      accounts.set(id, account);
      return account;
    }

    openAccount("acct-treasury", "system", "issuance");
    openAccount("acct-resident-a", "sample-lingo-id-a", "resident");
    openAccount("acct-resident-b", "sample-lingo-id-b", "resident");
    openAccount("acct-biz-atelier", "biz-sample-atelier", "commercial");
    openAccount("acct-biz-press", "biz-sample-press", "commercial");
    openAccount("acct-mall-loyalty", "mall-loyalty", "merchant");
    openAccount("acct-escrow", "lanevault", "escrow");

    function balanceOf(accountId) {
      let sum = 0;
      transactions.forEach(function (tx) {
        tx.postings.forEach(function (p) {
          if (p.account === accountId) sum += p.amount;
        });
      });
      return sum;
    }

    function audit(kind, result, evidence, started) {
      if (!evidenceLedger || !recordExecution) return null;
      const finish = new Date().toISOString();
      return recordExecution(evidenceLedger, {
        kind: kind,
        actor: "wallet-sim",
        start: started,
        finish: finish,
        result: result,
        evidence: evidence,
        district: "wallet"
      });
    }

    function blocked(action) {
      const started = new Date().toISOString();
      const result = { ok: false, blocked: true, reason: "unauthorized-" + action, unit: UNIT, realMoney: false };
      audit("wallet-block", "DENY", result.reason, started);
      return result;
    }

    function post(input) {
      const started = new Date().toISOString();
      const action = input && input.action;
      if (BLOCKED.indexOf(action) !== -1) return blocked(action);
      if (input && input.simulateCrash === true) {
        audit("wallet-crash", "FAIL", "crash-before-commit", started);
        return { ok: false, committed: false, reason: "crash-before-commit" };
      }
      if (!input || !input.idempotencyKey) return { ok: false, reason: "idempotency-key-required" };
      if (idempotency.has(input.idempotencyKey)) {
        return { ok: true, replay: true, transaction: idempotency.get(input.idempotencyKey) };
      }
      if (input.clientBalance != null || input.clientAmount != null) {
        return { ok: false, reason: "client-supplied-balance-rejected" };
      }
      const postings = input.postings || [];
      if (postings.length < 2) return { ok: false, reason: "double-entry-required" };
      let sum = 0;
      for (let i = 0; i < postings.length; i++) {
        const p = postings[i];
        if (!accounts.has(p.account)) return { ok: false, reason: "unknown-account" };
        if (!Number.isInteger(p.amount) || p.amount === 0) return { ok: false, reason: "integer-amount-required" };
        if (p.unit && p.unit !== UNIT) return { ok: false, reason: "unit-mismatch" };
        sum += p.amount;
      }
      if (sum !== 0) return { ok: false, reason: "unbalanced-postings" };

      const next = {};
      accounts.forEach(function (_acct, id) { next[id] = balanceOf(id); });
      postings.forEach(function (p) { next[p.account] += p.amount; });
      const overdraft = Object.keys(next).some(function (id) {
        const type = accounts.get(id).type;
        return type !== "issuance" && next[id] < 0;
      });
      if (overdraft) return { ok: false, reason: "insufficient-virtual-balance" };

      seq += 1;
      const tx = Object.freeze({
        id: "ltx-" + String(seq).padStart(6, "0"),
        idempotencyKey: input.idempotencyKey,
        action: action,
        unit: UNIT,
        postings: postings.map(function (p) { return Object.freeze({ account: p.account, amount: p.amount, unit: UNIT }); }),
        reverses: input.reverses || null,
        recordedAt: started
      });
      transactions.push(tx);
      idempotency.set(input.idempotencyKey, tx);
      audit("wallet-" + action, "PASS", tx.id, started);
      return { ok: true, replay: false, transaction: tx };
    }

    function move(action, from, to, amount, key) {
      if (!Number.isInteger(amount) || amount <= 0) return { ok: false, reason: "positive-integer-required" };
      return post({
        action: action,
        idempotencyKey: key,
        postings: [{ account: from, amount: -amount }, { account: to, amount: amount }]
      });
    }

    function issue(to, amount, key) { return move("issue", "acct-treasury", to, amount, key); }
    function earn(to, amount, key) { return move("earn", "acct-treasury", to, amount, key); }
    function spend(from, merchant, amount, key) { return move("spend", from, merchant, amount, key); }
    function commercialTransfer(from, to, amount, key) {
      const a = accounts.get(from);
      const b = accounts.get(to);
      if (!a || !b || a.type !== "commercial" || b.type !== "commercial") return { ok: false, reason: "commercial-accounts-only" };
      return move("commercial-transfer", from, to, amount, key);
    }
    function hold(from, amount, key) { return move("hold", from, "acct-escrow", amount, key); }
    function releaseHold(to, amount, key) { return move("release-hold", "acct-escrow", to, amount, key); }

    function reverse(txId, key) {
      const original = transactions.find(function (tx) { return tx.id === txId; });
      if (!original) return { ok: false, reason: "unknown-transaction" };
      if (transactions.some(function (tx) { return tx.reverses === txId; })) return { ok: false, reason: "already-reversed" };
      return post({
        action: "reversal",
        idempotencyKey: key,
        reverses: txId,
        postings: original.postings.map(function (p) { return { account: p.account, amount: -p.amount }; })
      });
    }

    function reconcile() {
      const balances = {};
      let trial = 0;
      accounts.forEach(function (_acct, id) {
        balances[id] = balanceOf(id);
        trial += balances[id];
      });
      const unbalanced = transactions.filter(function (tx) {
        return tx.postings.reduce(function (s, p) { return s + p.amount; }, 0) !== 0;
      });
      return {
        ok: trial === 0 && unbalanced.length === 0,
        trialBalance: trial,
        balances: balances,
        transactions: transactions.length,
        unbalanced: unbalanced.length
      };
    }

    function journal() {
      return transactions.map(function (tx) {
        return {
          id: tx.id,
          idempotencyKey: tx.idempotencyKey,
          action: tx.action,
          unit: tx.unit,
          postings: tx.postings.map(function (p) { return { account: p.account, amount: p.amount, unit: p.unit }; }),
          reverses: tx.reverses,
          recordedAt: tx.recordedAt
        };
      });
    }

    function rebuild(entries) {
      transactions.length = 0;
      idempotency.clear();
      seq = 0;
      (entries || []).forEach(function (entry) {
        const result = post({
          action: entry.action,
          idempotencyKey: entry.idempotencyKey,
          reverses: entry.reverses,
          postings: entry.postings
        });
        if (!result.ok) throw new Error("journal-rebuild-failed:" + result.reason);
      });
      return reconcile();
    }

    function snapshot() {
      return {
        unit: UNIT,
        label: "VIRTUAL",
        realMoney: false,
        districtName: "Universal Legacy Wallet",
        accounts: Array.from(accounts.values()),
        balances: reconcile().balances,
        transactions: transactions.slice()
      };
    }

    return {
      UNIT: UNIT,
      openAccount: openAccount,
      balanceOf: balanceOf,
      post: post,
      issue: issue,
      earn: earn,
      spend: spend,
      commercialTransfer: commercialTransfer,
      hold: hold,
      releaseHold: releaseHold,
      reverse: reverse,
      reconcile: reconcile,
      snapshot: snapshot,
      journal: journal,
      rebuild: rebuild,
      payment: function () { return blocked("payment"); },
      cashOut: function () { return blocked("cash-out"); },
      transferOut: function () { return blocked("transfer-out"); },
      giftCard: function () { return blocked("gift-card"); },
      redeem: function () { return blocked("redeem"); },
      wager: function () { return blocked("wager"); },
      deposit: function () { return blocked("deposit"); },
      withdrawal: function () { return blocked("withdrawal"); },
      lend: function () { return blocked("lending"); },
      credit: function () { return blocked("credit"); },
      mainnet: function () { return blocked("mainnet"); },
      onchain: function () { return blocked("on-chain"); }
    };
  }

  const paymentAdapter = Object.freeze({
    enabled: false,
    provider: null,
    keysPresent: false,
    call: function () {
      return { ok: false, blocked: true, reason: "payment-provider-disabled" };
    }
  });

  return { UNIT: UNIT, BLOCKED: BLOCKED, createWallet: createWallet, paymentAdapter: paymentAdapter };
});
