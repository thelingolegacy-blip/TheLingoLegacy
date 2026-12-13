import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCommercialCreditGrant,
  buildCommercialCreditSpend,
  createPromotionCampaignDraft,
  evaluatePromotionPublication,
  buildFreePromotionEntry,
  buildPromotionDrawManifest,
  evaluateCasinoPartnerReadiness,
  projectThreeTrackAdminStatus
} from "./three-track-services.mjs";

test("commercial grants require verified sandbox settlement and remain non-redeemable", () => {
  const denied = buildCommercialCreditGrant({
    accountId:"acct-1", units:100, correlationId:"req-1",
    settlement:{verified:true,provider:"test",reference:"pay-1",environment:"live"}
  });
  assert.equal(denied.ok,false);
  const granted = buildCommercialCreditGrant({
    accountId:"acct-1", units:100, correlationId:"req-2",
    settlement:{verified:true,provider:"test",reference:"pay-2",environment:"sandbox"}
  });
  assert.equal(granted.ok,true);
  assert.equal(granted.event.redeemable,false);
  assert.equal(granted.event.transferable,false);
  assert.equal(granted.event.wagerable,false);
});

test("commercial spend rejects invalid and over-balance requests", () => {
  assert.equal(buildCommercialCreditSpend({accountId:"a",units:2,availableUnits:1,productId:"theme",correlationId:"r"}).code,"INSUFFICIENT_COMMERCIAL_CREDITS");
  assert.equal(buildCommercialCreditSpend({accountId:"a",units:1.5,availableUnits:5,productId:"theme",correlationId:"r"}).ok,false);
  assert.equal(buildCommercialCreditSpend({accountId:"a",units:1,availableUnits:5,productId:"theme",correlationId:"r"}).ok,true);
});

const draftInput = {
  campaignId:"launch-001", title:"LINGO Launch Giveaway", sponsor:"THE LINGO LEGACY",
  startAt:"2027-01-01T00:00:00Z", endAt:"2027-01-31T23:59:59Z", timeZone:"America/New_York",
  eligibilitySummary:"Eligible adults in approved jurisdictions", freeEntryMethod:"Mail-in and web AMOE",
  prizeDescription:"LINGO merchandise bundle", approximateRetailValue:"$150"
};

test("promotion drafts are no-purchase and do not publish automatically", () => {
  const result = createPromotionCampaignDraft(draftInput);
  assert.equal(result.ok,true);
  assert.equal(result.campaign.status,"DRAFT");
  assert.equal(result.campaign.purchaseRequired,false);
  assert.equal(createPromotionCampaignDraft({...draftInput,purchaseImprovesOdds:true}).code,"PURCHASE_LINKED_PROMOTION_PROHIBITED");
});

test("promotion publication requires campaign-specific approvals and jurisdiction clearance", () => {
  const campaign = createPromotionCampaignDraft(draftInput).campaign;
  const approvals = {
    officialRulesApproved:true, eligibilityApproved:true, prizeFundingVerified:true,
    jurisdictionCounselApproved:true, operationsAccepted:true, publicationAuthorized:true
  };
  assert.equal(evaluatePromotionPublication({campaign,approvals}).code,"CAMPAIGN_APPROVAL_PACKET_INCOMPLETE");
  const approved = {...campaign,officialRulesVersion:"v1.0",jurisdictionStatus:"APPROVED"};
  assert.equal(evaluatePromotionPublication({campaign:approved,approvals}).ok,true);
  assert.equal(evaluatePromotionPublication({campaign:approved,approvals:{...approvals,prizeFundingVerified:false}}).ok,false);
});

test("free entries accept only explicitly free entry methods and eligible entrants", () => {
  const base={campaignId:"c1",entryId:"e1",entrantReference:"opaque-user-1",eligible:true,correlationId:"req-1"};
  assert.equal(buildFreePromotionEntry({...base,method:"FREE_ALTERNATE_METHOD"}).ok,true);
  assert.equal(buildFreePromotionEntry({...base,method:"PURCHASED_CREDIT"}).code,"ENTRY_METHOD_NOT_FREE_OR_NOT_ALLOWED");
  assert.equal(buildFreePromotionEntry({...base,method:"FREE_STANDARD_METHOD",eligible:false}).ok,false);
});

test("draw manifest is deterministic, sorted, and does not select winners", () => {
  const a=buildPromotionDrawManifest({campaignId:"c1",rulesVersion:"v1",entryIds:["e3","e1","e2"]});
  const b=buildPromotionDrawManifest({campaignId:"c1",rulesVersion:"v1",entryIds:["e2","e3","e1"]});
  assert.equal(a.ok,true);
  assert.equal(a.manifest.sha256,b.manifest.sha256);
  assert.deepEqual(a.manifest.entryIds,["e1","e2","e3"]);
  assert.equal(a.manifest.winnerSelectionPerformed,false);
  assert.equal(buildPromotionDrawManifest({campaignId:"c1",rulesVersion:"v1",entryIds:["e1","e1"]}).ok,false);
});

test("casino partner remains test-only and cannot request gaming-fund capabilities", () => {
  const partner={partnerId:"operator-1",legalEntityVerified:true,operatorLicenseVerified:true,contractVerified:true,jurisdictionApprovalVerified:true,securityReviewAccepted:true,environment:"test"};
  assert.equal(evaluateCasinoPartnerReadiness({partner}).ok,true);
  assert.equal(evaluateCasinoPartnerReadiness({partner,requestedCapabilities:["balance_write"]}).code,"LINGO_MUST_NOT_CUSTODY_OR_CONTROL_GAMING_FUNDS");
  assert.equal(evaluateCasinoPartnerReadiness({partner:{...partner,environment:"live"}}).code,"LIVE_PARTNER_INTEGRATION_NOT_ENABLED");
});

test("admin status projection exposes gate states but never balances or PII", () => {
  const view=projectThreeTrackAdminStatus({
    commercial:{status:"PREVIEW",enabled:true},
    casinoPartner:{status:"TEST_ONLY",enabled:false},
    promotions:{status:"DRAFT_ONLY",enabled:true},
    dualCurrency:{status:"RESEARCH_ONLY",enabled:false}
  });
  assert.equal(view.balancesIncluded,false);
  assert.equal(view.playerPiiIncluded,false);
  assert.equal(view.productionReleaseAuthorized,false);
  assert.equal(view.tracks.dualCurrencyResearch.pennsylvania,"DENY");
  assert.equal(view.tracks.dualCurrencyResearch.playerOperationsEnabled,false);
});
