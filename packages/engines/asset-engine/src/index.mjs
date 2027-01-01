export const ENGINE = Object.freeze({
  "engineId": "asset",
  "package": "@lingo/asset-engine",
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

export function registerAsset(asset = {}) {
  if (!asset.assetId) return { ok: false, code: "ASSET_ID_REQUIRED" };
  return { ok: true, published: false, assetId: asset.assetId };
}
