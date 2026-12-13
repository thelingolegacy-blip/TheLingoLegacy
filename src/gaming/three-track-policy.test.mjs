import test from "node:test";
import assert from "node:assert/strict";
import {
  canTransferBetweenLedgers,
  evaluateThreeTrackOperation,
  ledgerDomainAllowed,
} from "./three-track-policy.mjs";

test("ledger domains are restricted to their own track", () => {
  assert.equal(ledgerDomainAllowed("commercial", "commercial_virtual_credit"), true);
  assert.equal(ledgerDomainAllowed("commercial", "promotion_entry"), false);
  assert.equal(ledgerDomainAllowed("casino_partner", "operator_gaming_funds_reference"), true);
  assert.equal(ledgerDomainAllowed("casino_partner", "commercial_virtual_credit"), false);
  assert.equal(ledgerDomainAllowed("traditional_promotion", "promotion_entry"), true);
  assert.equal(ledgerDomainAllowed("dual_currency_research", "synthetic_research_fixture"), true);
});

test("cross-ledger transfers are always denied", () => {
  assert.equal(canTransferBetweenLedgers("commercial", "commercial_virtual_credit", "traditional_promotion", "promotion_entry"), false);
  assert.equal(canTransferBetweenLedgers("commercial", "commercial_virtual_credit", "casino_partner", "operator_gaming_funds_reference"), false);
  assert.equal(canTransferBetweenLedgers("casino_partner", "operator_gaming_funds_reference", "commercial", "commercial_virtual_credit"), false);
});

test("unknown tracks, operations, malformed flags, and jurisdictions fail closed", () => {
  assert.equal(evaluateThreeTrackOperation({ track: "unknown", operation: "browse_catalog" }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "dual_currency_research", operation: "research" }).reason, "UNKNOWN_JURISDICTION_DENIED");
  assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation: "browse_catalog" }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation: "browse_catalog", flags: null }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation: "paid_checkout", flags: null, approvals: null }).allowed, false);
});

test("commercial preview is flag-gated and value bridges are prohibited", () => {
  assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation: "demo_play", flags: { commercialPreviewEnabled: true } }).allowed, true);
  for (const operation of ["cashout", "withdraw", "redeem_for_cash", "transfer_to_casino", "transfer_to_promotion", "convert_to_prize"]) {
    assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation, flags: { commercialPreviewEnabled: true, paidCheckoutEnabled: true } }).allowed, false);
  }
});

test("paid checkout requires every independent approval", () => {
  const flags = { paidCheckoutEnabled: true };
  assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation: "paid_checkout", flags }).allowed, false);
  const approvals = {
    provider_permitted_use: true,
    legal_review: true,
    finance_review: true,
    security_acceptance: true,
    release_authorization: true,
  };
  assert.equal(evaluateThreeTrackOperation({ track: "commercial", operation: "paid_checkout", flags, approvals }).allowed, true);
});

test("casino partner module permits only explicitly enabled test contracts", () => {
  assert.equal(evaluateThreeTrackOperation({ track: "casino_partner", operation: "partner_test_contract" }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "casino_partner", operation: "partner_test_contract", flags: { partnerTestEnabled: true } }).allowed, true);
  assert.equal(evaluateThreeTrackOperation({ track: "casino_partner", operation: "live_wager", flags: { partnerTestEnabled: true } }).allowed, false);
});

test("traditional promotion is draft-only until its complete approval packet exists", () => {
  assert.equal(evaluateThreeTrackOperation({ track: "traditional_promotion", operation: "draft_campaign", flags: { promotionDraftEnabled: true } }).allowed, true);
  assert.equal(evaluateThreeTrackOperation({ track: "traditional_promotion", operation: "publish_campaign", flags: { promotionPublishEnabled: true } }).allowed, false);
  const approvals = {
    official_rules: true,
    eligibility_review: true,
    prize_funding: true,
    jurisdiction_legal_review: true,
    operations_acceptance: true,
    publication_authorization: true,
  };
  assert.equal(evaluateThreeTrackOperation({ track: "traditional_promotion", operation: "publish_campaign", flags: { promotionPublishEnabled: true }, approvals }).allowed, true);
  for (const operation of ["purchase_entry", "paid_entry", "paid_credit_entry", "casino_linked_entry"]) {
    assert.equal(evaluateThreeTrackOperation({ track: "traditional_promotion", operation, flags: { promotionPublishEnabled: true }, approvals }).allowed, false);
  }
});

test("dual-currency research is non-operational and Pennsylvania is denied", () => {
  assert.equal(evaluateThreeTrackOperation({ track: "dual_currency_research", operation: "research", jurisdiction: "PA", flags: { researchEnabled: true } }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "dual_currency_research", operation: "research", jurisdiction: "Pennsylvania", flags: { researchEnabled: true } }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "dual_currency_research", operation: "play", jurisdiction: "NJ", flags: { researchEnabled: true } }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "dual_currency_research", operation: "purchase_currency", jurisdiction: "NJ", flags: { researchEnabled: true } }).allowed, false);
  assert.equal(evaluateThreeTrackOperation({ track: "dual_currency_research", operation: "research", jurisdiction: "NJ", flags: { researchEnabled: true } }).allowed, true);
});
