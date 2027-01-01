export const ENGINE = Object.freeze({
  "engineId": "identity",
  "package": "@lingo/identity-engine",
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

export function describePrincipal(input = {}) {
  if (!input.id || typeof input.id !== "string") return { ok: false, code: "IDENTITY_REQUIRED" };
  return { ok: true, principal: { id: input.id, authenticated: false, source: "local-preview" } };
}
