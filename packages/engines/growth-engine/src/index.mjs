export const ENGINE = Object.freeze({
  "engineId": "growth",
  "package": "@lingo/growth-engine",
  "state": "staged",
  "enabled": false,
  "production": false,
  "realMoney": false,
  "rule": "Shared engine target; consumers must not independently reimplement authoritative shared logic."
});

export function getEngineState() {
  return { ...ENGINE, enabled: false, production: false };
}

export function assertDisabled() {
  if (ENGINE.enabled || ENGINE.production) {
    throw new Error(ENGINE.engineId + " must remain staged and disabled");
  }
  return true;
}

export function previewCampaign(campaign = {}) {
  return { ok: true, live: false, ads: false, id: campaign.id || null };
}
