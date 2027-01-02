export const ENGINE = Object.freeze({
  "engineId": "event",
  "package": "@lingo/event-engine",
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

export function acceptEvent(event = {}) {
  if (!event.type) return { ok: false, code: "EVENT_TYPE_REQUIRED" };
  return { ok: true, persisted: false, type: event.type };
}
