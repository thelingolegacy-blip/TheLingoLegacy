import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyKottonsHref } from "../../assets/kottons/allowlist.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (name.endsWith(".html")) files.push(full);
  }
  return files;
}

test("kids allowlist permits KottonsCode routes", () => {
  assert.equal(classifyKottonsHref("/kottons-code/").decision, "allow");
  assert.equal(classifyKottonsHref("/kottons-code/games/").decision, "allow");
});

test("kids allowlist parent-gates contact, privacy, and blocks mature worlds", () => {
  assert.equal(classifyKottonsHref("/contact/").decision, "parent-gate");
  assert.equal(classifyKottonsHref("/privacy/").decision, "parent-gate");
  assert.equal(classifyKottonsHref("mailto:hello@thelingolegacy.com").decision, "parent-gate");
  assert.equal(classifyKottonsHref("/lingotalent/").decision, "block");
  assert.equal(classifyKottonsHref("/thats-my-lingo/").decision, "block");
  assert.equal(classifyKottonsHref("/casino/").decision, "block");
  assert.equal(classifyKottonsHref("https://www.youtube.com/results?search_query=kotton").decision, "block");
  assert.equal(classifyKottonsHref("https://www.tiktok.com/search?q=kotton").decision, "block");
});

test("KottonsCode pages stay adult-guided and omit blocked destinations", () => {
  const pages = walk(path.join(root, "kottons-code"));
  assert.ok(pages.length >= 8);
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    assert.match(html, /kottons-world\.(css|js)/);
    assert.doesNotMatch(html, /lingotalent|thats-my-lingo|\/casino\/|youtube\.com|tiktok\.com|_vercel\/insights/i);
    assert.doesNotMatch(html, /Coming Soon|Test Sound|Test Visual Burst|lorem ipsum/i);
    assert.doesNotMatch(html, /[★⭐]/);
    assert.match(html, /no child (accounts|data)|adult-guided|grown-up|static story|local only|planning only/i);
  }
  const home = readFileSync(path.join(root, "kottons-code/index.html"), "utf8");
  assert.match(home, /does not claim COPPA compliance/);
  assert.match(home, /Independent child privacy and safety review is required/);
  assert.match(home, /data-lingo-surface="kottonscode"/);
  assert.match(home, /studio\/runtime\/studio-runtime\.js/);
});

test("KottonsCode runtime keeps parent-gate, focus trap, and middle-click guards", () => {
  const runtime = readFileSync(path.join(root, "assets/kottons/kottons-world.js"), "utf8");
  const css = readFileSync(path.join(root, "assets/kottons/kottons-world.css"), "utf8");
  assert.match(runtime, /PARENT_GATED = new Set\(\["\/contact\/", "\/terms\/", "\/privacy\/"\]\)/);
  assert.match(runtime, /addEventListener\("auxclick"/);
  assert.match(runtime, /setAttribute\("inert"/);
  assert.match(runtime, /event\.key === "Escape"/);
  assert.match(css, /\.kc-friends \{\s*position: static;/);
  assert.equal(
    readFileSync(path.join(root, "assets/kottons/kottons-world.js"), "utf8"),
    readFileSync(path.join(root, "static-site/assets/kottons/kottons-world.js"), "utf8"),
  );
});
