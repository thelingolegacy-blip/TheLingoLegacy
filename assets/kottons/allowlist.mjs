/** KottonsCode child-facing allowlist. Adult-guided, no accounts, no data collection. */

export const KOTTONS_ALLOWED_PATHS = Object.freeze([
  "/kottons-code/",
  "/kottons-code/book-1/",
  "/kottons-code/coloring-pages/",
  "/kottons-code/educators/",
  "/kottons-code/games/",
  "/kottons-code/app-wireframes/",
  "/kottons-code/episodes/sunny-key/",
  "/kottons-code/episodes/blue-clue-trail/",
  "/privacy/",
]);

export const KOTTONS_PARENT_GATED_PATHS = Object.freeze([
  "/contact/",
  "/terms/",
]);

export const KOTTONS_BLOCKED_PREFIXES = Object.freeze([
  "/lingotalent",
  "/thats-my-lingo",
  "/casino",
  "/live-casino-studio",
  "/studio-sites/lingoslots",
  "/spades-is-my-lingo",
  "/admin-command-center",
  "/economy-command-center",
  "/app/",
  "/studio-production",
  "/universe",
]);

export const KOTTONS_BLOCKED_HOSTS = Object.freeze([
  "youtube.com",
  "www.youtube.com",
  "tiktok.com",
  "www.tiktok.com",
  "stripe.com",
  "checkout.stripe.com",
]);

export function normalizePath(href, base = "https://thelingolegacy.com") {
  if (!href || typeof href !== "string") return { kind: "invalid" };
  const trimmed = href.trim();
  if (trimmed.startsWith("#") || trimmed.startsWith("mailto:")) {
    return { kind: trimmed.startsWith("mailto:") ? "mailto" : "hash", value: trimmed };
  }
  try {
    const url = new URL(trimmed, base);
    return {
      kind: url.origin === new URL(base).origin ? "internal" : "external",
      path: url.pathname.endsWith("/") || url.pathname.includes(".") ? url.pathname : `${url.pathname}/`,
      host: url.hostname.toLowerCase(),
      href: url.href,
    };
  } catch {
    return { kind: "invalid" };
  }
}

export function classifyKottonsHref(href) {
  const parsed = normalizePath(href);
  if (parsed.kind === "hash") return { decision: "allow", reason: "in-page" };
  if (parsed.kind === "mailto") return { decision: "parent-gate", reason: "mailto requires an adult" };
  if (parsed.kind === "invalid") return { decision: "block", reason: "invalid href" };
  if (parsed.kind === "external") {
    if (KOTTONS_BLOCKED_HOSTS.includes(parsed.host) || parsed.host.endsWith(".youtube.com") || parsed.host.endsWith(".tiktok.com")) {
      return { decision: "block", reason: "external social or payment host is not child-safe" };
    }
    return { decision: "parent-gate", reason: "outbound link requires an adult" };
  }
  const path = parsed.path;
  if (KOTTONS_BLOCKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix))) {
    return { decision: "block", reason: "blocked mature or unrelated world" };
  }
  if (KOTTONS_ALLOWED_PATHS.includes(path)) return { decision: "allow", reason: "allowlisted kids route" };
  if (KOTTONS_PARENT_GATED_PATHS.includes(path)) return { decision: "parent-gate", reason: "settings or outbound destination" };
  if (path.startsWith("/kottons-code/")) return { decision: "allow", reason: "kids world path" };
  return { decision: "block", reason: "outside the kids allowlist" };
}

export function isKottonsHrefAllowed(href) {
  return classifyKottonsHref(href).decision === "allow";
}
