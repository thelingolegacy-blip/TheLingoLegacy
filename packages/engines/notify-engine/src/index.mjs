export const ENGINE = Object.freeze({
  "engineId": "notify",
  "package": "@lingo/notify-engine",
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

export function queueNotice(notice = {}) {
  if (!notice.title) return { ok: false, code: "TITLE_REQUIRED" };
  return { ok: true, delivered: false, channel: "local-preview", title: String(notice.title) };
}
