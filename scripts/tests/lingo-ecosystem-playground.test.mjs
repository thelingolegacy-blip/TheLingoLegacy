import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../../ecosystem-playground/index.html", import.meta.url), "utf8");

test("playground exposes Admin, Live and Mobile views", () => {
  for (const label of ["Admin View", "Live View", "Mobile View"]) assert.ok(html.includes(label), label);
  for (const id of ['id="view-admin"', 'id="view-live"', 'id="view-mobile"']) assert.ok(html.includes(id), id);
});

test("canonical MR. LINGO asset is reserved, not replaced", () => {
  assert.match(html, /MR\. LINGO — CANONICAL AVATAR SLOT/);
  assert.match(html, /CANONICAL ASSET CONNECTION PENDING/);
  assert.doesNotMatch(html, /https?:\/\/[^"' ]+\.(png|jpe?g|webp)/i);
});

test("integration registry discloses disconnected or simulated status", () => {
  for (const name of ["GitHub", "LINGOforge", "LINGOcloud", "Cloudflare Edge", "LINGO CLI", "Supabase", "Firebase", "Flutter"]) {
    assert.ok(html.includes(name), name);
  }
  assert.match(html, /SIMULATED \/ UNVERIFIED/);
  assert.match(html, /They do not contact GitHub, Cloudflare, Firebase, Supabase or production services/);
});

test("WORLDWALK demo includes named street, traffic states and guarded vehicle movement", () => {
  assert.match(html, /LOYALTY LANE/);
  for (const signal of ["red", "amber", "green"]) assert.ok(html.includes('data-signal="'+signal+'"'));
  assert.match(html, /green signal required/);
});

test("demo controls and reduced-motion support are present", () => {
  assert.match(html, /data-view=/);
  assert.match(html, /run-check/);
  assert.match(html, /AskLingo demo/);
  assert.match(html, /prefers-reduced-motion:reduce/);
  assert.match(html, /role-aware presentation only/);
});

test("the prototype clearly disclaims production authority and native app release", () => {
  assert.match(html, /NON-PRODUCTION DEMO/);
  assert.match(html, /No production services activated/);
  assert.match(html, /Native iOS, Android and LG webOS builds/);
  assert.match(html, /no actual authority granted/);
});
