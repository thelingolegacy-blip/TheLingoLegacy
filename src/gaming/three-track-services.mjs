import { createHash } from "node:crypto";

const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonEmpty = value => typeof value === "string" && value.trim().length > 0;
const integer = value => Number.isSafeInteger(value);
const fail = (code, details = {}) => ({ ok: false, code, ...details });

/**
 * Domain-level commercial credit journal event.
 * The caller must supply a server-verified settlement reference; this module
 * does not verify payment signatures, persist events, or mutate balances.
 */
export function buildCommercialCreditGrant({
  accountId, units, currency = "LINGO_DEMO_CREDIT", settlement,
  actor = "system:verified-settlement", correlationId
} = {}) {
  if (!nonEmpty(accountId) || !integer(units) || units <= 0 || !nonEmpty(correlationId)) {
    return fail("INVALID_COMMERCIAL_GRANT");
  }
  if (!record(settlement) || settlement.verified !== true
    || !nonEmpty(settlement.provider) || !nonEmpty(settlement.reference)
    || settlement.environment !== "sandbox") {
    return fail("SETTLEMENT_NOT_VERIFIED_OR_NOT_SANDBOX");
  }
  if (currency !== "LINGO_DEMO_CREDIT") return fail("UNSUPPORTED_CREDIT_CLASS");
  return {
    ok: true,
    event: Object.freeze({
      schemaVersion: "lingo.commercial-credit-event.v1",
      eventType: "COMMERCIAL_DEMO_CREDIT_GRANTED",
      track: "commercial",
      ledgerDomain: "commercial_virtual_credit",
      accountId,
      units,
      currency,
      redeemable: false,
      transferable: false,
      wagerable: false,
      source: "verified_sandbox_settlement",
      providerReference: settlement.reference,
      actor,
      correlationId
    })
  };
}

export function buildCommercialCreditSpend({ accountId, units, availableUnits, productId, correlationId } = {}) {
  if (!nonEmpty(accountId) || !nonEmpty(productId) || !nonEmpty(correlationId)
    || !integer(units) || units <= 0 || !integer(availableUnits) || availableUnits < 0) {
    return fail("INVALID_COMMERCIAL_SPEND");
  }
  if (units > availableUnits) return fail("INSUFFICIENT_COMMERCIAL_CREDITS");
  return {
    ok: true,
    event: Object.freeze({
      schemaVersion: "lingo.commercial-credit-event.v1",
      eventType: "COMMERCIAL_DEMO_CREDIT_SPENT",
      track: "commercial",
      ledgerDomain: "commercial_virtual_credit",
      accountId,
      units,
      productId,
      redeemable: false,
      transferable: false,
      wagerable: false,
      correlationId
    })
  };
}

export function createPromotionCampaignDraft(input = {}) {
  if (!record(input) || !nonEmpty(input.campaignId) || !nonEmpty(input.title)
    || !nonEmpty(input.sponsor) || !nonEmpty(input.startAt) || !nonEmpty(input.endAt)
    || !nonEmpty(input.timeZone) || !nonEmpty(input.eligibilitySummary)
    || !nonEmpty(input.freeEntryMethod) || !nonEmpty(input.prizeDescription)
    || !nonEmpty(input.approximateRetailValue)) {
    return fail("INCOMPLETE_CAMPAIGN_DRAFT");
  }
  const start = Date.parse(input.startAt);
  const end = Date.parse(input.endAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return fail("INVALID_CAMPAIGN_WINDOW");
  }
  if (input.purchaseRequired === true || input.purchaseImprovesOdds === true
    || input.paidEntryAllowed === true) {
    return fail("PURCHASE_LINKED_PROMOTION_PROHIBITED");
  }
  return {
    ok: true,
    campaign: Object.freeze({
      schemaVersion: "lingo.promotion-campaign.v1",
      campaignId: input.campaignId,
      title: input.title,
      sponsor: input.sponsor,
      startAt: input.startAt,
      endAt: input.endAt,
      timeZone: input.timeZone,
      eligibilitySummary: input.eligibilitySummary,
      freeEntryMethod: input.freeEntryMethod,
      prizeDescription: input.prizeDescription,
      approximateRetailValue: input.approximateRetailValue,
      purchaseRequired: false,
      purchaseImprovesOdds: false,
      status: "DRAFT",
      jurisdictionStatus: "UNREVIEWED",
      officialRulesVersion: null,
      publicationApproval: null
    })
  };
}

const CAMPAIGN_APPROVALS = [
  "officialRulesApproved",
  "eligibilityApproved",
  "prizeFundingVerified",
  "jurisdictionCounselApproved",
  "operationsAccepted",
  "publicationAuthorized"
];

export function evaluatePromotionPublication({ campaign, approvals } = {}) {
  if (!record(campaign) || campaign.status !== "DRAFT") return fail("CAMPAIGN_NOT_DRAFT");
  if (campaign.purchaseRequired !== false || campaign.purchaseImprovesOdds !== false) {
    return fail("PURCHASE_LINKED_PROMOTION_PROHIBITED");
  }
  if (!record(approvals) || CAMPAIGN_APPROVALS.some(key => approvals[key] !== true)
    || !nonEmpty(campaign.officialRulesVersion)
    || !nonEmpty(campaign.jurisdictionStatus)
    || campaign.jurisdictionStatus !== "APPROVED") {
    return fail("CAMPAIGN_APPROVAL_PACKET_INCOMPLETE");
  }
  return { ok: true, status: "ELIGIBLE_FOR_SEPARATE_PUBLICATION_ACTION" };
}

export function buildFreePromotionEntry({ campaignId, entryId, entrantReference, method, eligible, correlationId } = {}) {
  if (![campaignId, entryId, entrantReference, method, correlationId].every(nonEmpty)) {
    return fail("INVALID_FREE_ENTRY");
  }
  if (eligible !== true) return fail("ENTRANT_NOT_VERIFIED_ELIGIBLE");
  if (method !== "FREE_ALTERNATE_METHOD" && method !== "FREE_STANDARD_METHOD") {
    return fail("ENTRY_METHOD_NOT_FREE_OR_NOT_ALLOWED");
  }
  return {
    ok: true,
    entry: Object.freeze({
      schemaVersion: "lingo.promotion-entry.v1",
      track: "traditional_promotion",
      ledgerDomain: "promotion_entry",
      campaignId,
      entryId,
      entrantReference,
      method,
      purchaseInfluence: false,
      value: 0,
      status: "ELIGIBLE_PENDING_CAMPAIGN_WINDOW_AND_LIMIT_CHECK",
      correlationId
    })
  };
}

/**
 * Creates a reproducible draw input manifest only. Winner selection must be
 * performed by a separately approved draw service with a CSPRNG, witness,
 * signed run record, eligibility recheck, and campaign-specific controls.
 */
export function buildPromotionDrawManifest({ campaignId, rulesVersion, entryIds } = {}) {
  if (!nonEmpty(campaignId) || !nonEmpty(rulesVersion) || !Array.isArray(entryIds)
    || entryIds.length === 0 || !entryIds.every(nonEmpty)
    || new Set(entryIds).size !== entryIds.length) {
    return fail("INVALID_DRAW_INPUT");
  }
  const canonicalEntryIds = [...entryIds].sort();
  const payload = JSON.stringify({
    schemaVersion: "lingo.promotion-draw-input.v1",
    campaignId,
    rulesVersion,
    entryIds: canonicalEntryIds
  });
  return {
    ok: true,
    manifest: Object.freeze({
      schemaVersion: "lingo.promotion-draw-input.v1",
      campaignId,
      rulesVersion,
      entryCount: canonicalEntryIds.length,
      entryIds: Object.freeze(canonicalEntryIds),
      sha256: createHash("sha256").update(payload).digest("hex"),
      winnerSelectionPerformed: false,
      status: "INPUT_MANIFEST_ONLY"
    })
  };
}

const FORBIDDEN_PARTNER_CAPABILITIES = new Set([
  "deposit", "withdrawal", "wager", "balance_write", "cashout", "player_funds_custody"
]);

export function evaluateCasinoPartnerReadiness({ partner, requestedCapabilities = [] } = {}) {
  if (!record(partner) || !nonEmpty(partner.partnerId)) return fail("PARTNER_RECORD_INVALID");
  if (!Array.isArray(requestedCapabilities) || requestedCapabilities.some(x => !nonEmpty(x))) {
    return fail("PARTNER_CAPABILITIES_INVALID");
  }
  if (requestedCapabilities.some(capability => FORBIDDEN_PARTNER_CAPABILITIES.has(capability))) {
    return fail("LINGO_MUST_NOT_CUSTODY_OR_CONTROL_GAMING_FUNDS");
  }
  const required = [
    partner.legalEntityVerified === true,
    partner.operatorLicenseVerified === true,
    partner.contractVerified === true,
    partner.jurisdictionApprovalVerified === true,
    partner.securityReviewAccepted === true
  ];
  if (!required.every(Boolean)) return fail("PARTNER_EVIDENCE_INCOMPLETE");
  if (partner.environment !== "test") return fail("LIVE_PARTNER_INTEGRATION_NOT_ENABLED");
  return {
    ok: true,
    status: "TEST_CONTRACT_ELIGIBLE_ONLY",
    partnerId: partner.partnerId,
    operatorRemainsSystemOfRecord: true,
    lingoCustodyPermitted: false
  };
}

export function projectThreeTrackAdminStatus({ commercial = {}, casinoPartner = {}, promotions = {}, dualCurrency = {} } = {}) {
  const normalize = value => ({
    status: nonEmpty(value.status) ? value.status : "UNKNOWN",
    enabled: value.enabled === true,
    approvalEvidence: Array.isArray(value.approvalEvidence) ? value.approvalEvidence.filter(nonEmpty) : []
  });
  return Object.freeze({
    schemaVersion: "lingo.three-track-admin-status.v1",
    environment: "NON_PRODUCTION",
    tracks: Object.freeze({
      commercial: Object.freeze(normalize(commercial)),
      casinoPartner: Object.freeze(normalize(casinoPartner)),
      traditionalPromotions: Object.freeze(normalize(promotions)),
      dualCurrencyResearch: Object.freeze({
        ...normalize(dualCurrency),
        playerOperationsEnabled: false,
        pennsylvania: "DENY"
      })
    }),
    balancesIncluded: false,
    playerPiiIncluded: false,
    productionReleaseAuthorized: false
  });
}
