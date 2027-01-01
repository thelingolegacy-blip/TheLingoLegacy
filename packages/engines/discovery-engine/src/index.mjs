export const ENGINE = Object.freeze({
  "engineId": "discovery",
  "package": "@lingo/discovery-engine",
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

export function listWorlds(worlds = []) {
  return { ok: true, live: false, worlds: Array.isArray(worlds) ? worlds.slice(0, 50) : [] };
}
