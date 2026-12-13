const TRACKS = new Set(["commercial", "casino_partner", "traditional_promotion", "dual_currency_research"]);
const LEDGER_BY_TRACK = Object.freeze({
  commercial: new Set(["commercial_virtual_credit", "commercial_entitlement", "customer_payment_reference"]),
  casino_partner: new Set(["operator_gaming_funds_reference"]),
  traditional_promotion: new Set(["promotion_entry", "promotion_prize_liability"]),
  dual_currency_research: new Set(["synthetic_research_fixture"]),
});

const REQUIRED_APPROVALS = Object.freeze({
  paid_commercial_checkout: ["provider_permitted_use", "legal_review", "finance_review", "security_acceptance", "release_authorization"],
  casino_partner_live: ["operator_license", "partner_contract", "jurisdiction_approval", "game_certification", "security_acceptance", "release_authorization"],
  traditional_promotion_publish: ["official_rules", "eligibility_review", "prize_funding", "jurisdiction_legal_review", "operations_acceptance", "publication_authorization"],
});

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const PENNSYLVANIA_CODES = new Set(["PA", "PENNSYLVANIA", "US-PA", "USA-PA"]);
const hasApprovals = (approvals, required) =>
  isRecord(approvals) && required.every(key => approvals[key] === true);

export function ledgerDomainAllowed(track, ledgerDomain) {
  return TRACKS.has(track) &&
    typeof ledgerDomain === "string" &&
    LEDGER_BY_TRACK[track].has(ledgerDomain);
}

export function canTransferBetweenLedgers(sourceTrack, sourceDomain, targetTrack, targetDomain) {
  if (!ledgerDomainAllowed(sourceTrack, sourceDomain) || !ledgerDomainAllowed(targetTrack, targetDomain)) {
    return false;
  }
  return false;
}

export function evaluateThreeTrackOperation({
  track,
  operation,
  jurisdiction,
  flags = {},
  approvals = {},
} = {}) {
  if (!TRACKS.has(track) || typeof operation !== "string") {
    return { allowed: false, reason: "INVALID_OR_UNKNOWN_TRACK_OPERATION" };
  }
  flags = isRecord(flags) ? flags : {};
  approvals = isRecord(approvals) ? approvals : {};

  if (track === "dual_currency_research") {
    if (operation !== "research") {
      return { allowed: false, reason: "DUAL_CURRENCY_PLAYER_OPERATIONS_PROHIBITED" };
    }
    if (typeof jurisdiction !== "string" || !jurisdiction.trim()) {
      return { allowed: false, reason: "UNKNOWN_JURISDICTION_DENIED" };
    }
    if (PENNSYLVANIA_CODES.has(jurisdiction.trim().toUpperCase())) {
      return { allowed: false, reason: "PENNSYLVANIA_DUAL_CURRENCY_DENIED" };
    }
    return { allowed: flags.researchEnabled === true, reason: flags.researchEnabled === true ? "RESEARCH_ONLY" : "RESEARCH_DISABLED" };
  }

  if (track === "commercial") {
    if (operation === "browse_catalog" || operation === "demo_play") {
      return { allowed: flags.commercialPreviewEnabled === true, reason: flags.commercialPreviewEnabled === true ? "PREVIEW_ENABLED" : "PREVIEW_DISABLED" };
    }
    if (operation === "paid_checkout") {
      const ok = flags.paidCheckoutEnabled === true &&
        hasApprovals(approvals, REQUIRED_APPROVALS.paid_commercial_checkout);
      return { allowed: ok, reason: ok ? "APPROVED_CHECKOUT_GATE" : "PAID_CHECKOUT_NOT_APPROVED" };
    }
    if (["cashout", "withdraw", "redeem_for_cash", "transfer_to_casino", "transfer_to_promotion", "convert_to_prize"].includes(operation)) {
      return { allowed: false, reason: "COMMERCIAL_CREDIT_VALUE_BRIDGE_PROHIBITED" };
    }
    return { allowed: false, reason: "UNKNOWN_COMMERCIAL_OPERATION_DENIED" };
  }

  if (track === "casino_partner") {
    if (operation !== "partner_test_contract") {
      return { allowed: false, reason: "CASINO_LIVE_OPERATIONS_NOT_IMPLEMENTED" };
    }
    const ok = flags.partnerTestEnabled === true;
    return { allowed: ok, reason: ok ? "PARTNER_TEST_ONLY" : "PARTNER_TEST_DISABLED" };
  }

  if (track === "traditional_promotion") {
    if (operation === "draft_campaign") {
      return { allowed: flags.promotionDraftEnabled === true, reason: flags.promotionDraftEnabled === true ? "CAMPAIGN_DRAFT_ONLY" : "CAMPAIGN_DRAFT_DISABLED" };
    }
    if (operation === "publish_campaign") {
      const ok = flags.promotionPublishEnabled === true &&
        hasApprovals(approvals, REQUIRED_APPROVALS.traditional_promotion_publish);
      return { allowed: ok, reason: ok ? "CAMPAIGN_APPROVED" : "CAMPAIGN_PUBLICATION_NOT_APPROVED" };
    }
    if (["purchase_entry", "paid_entry", "paid_credit_entry", "casino_linked_entry"].includes(operation)) {
      return { allowed: false, reason: "PURCHASE_OR_CASINO_LINKED_ENTRY_PROHIBITED" };
    }
    return { allowed: false, reason: "UNKNOWN_PROMOTION_OPERATION_DENIED" };
  }

  return { allowed: false, reason: "DEFAULT_DENY" };
}
