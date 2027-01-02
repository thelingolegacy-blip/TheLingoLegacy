export const ENGINE = Object.freeze({
  "engineId": "ai",
  "package": "@lingo/ai-engine",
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

export function previewAssist(prompt = "") {
  return { ok: true, providerInvoked: false, reply: "askLINGO remains disabled in this staged engine.", promptLength: String(prompt).length };
}
