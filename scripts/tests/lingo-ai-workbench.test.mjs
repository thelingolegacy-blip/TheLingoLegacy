import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../../studio/lingo-ai/index.html', import.meta.url), 'utf8');

test('workbench exposes all five approved modes', () => {
  for (const mode of ['ASK', 'BUILD', 'ENGINEER', 'GAME STUDIO', 'COMMAND']) {
    assert.match(html, new RegExp('data-mode="' + mode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
  }
});

test('workbench is explicitly local-only and non-production', () => {
  assert.match(html, /LOCAL DEMO ONLY/);
  assert.match(html, /NO PRODUCTION ACCESS/);
  assert.match(html, /NO NETWORK/);
  assert.match(html, /PROTECTED BOUNDARY/);
});

test('workbench contains portfolio and game workspace choices', () => {
  for (const name of ["LINGOslots", "LINGOarcade", "LINGOlibrary", "That's My Lingo", "Tricias Escape", "KottonsCode", "New \/ future game project"]) {
    assert.ok(html.includes(name), 'missing workspace/project option: ' + name);
  }
});

test('workbench does not include network, persistence, or command execution APIs', () => {
  for (const forbidden of ['fetch(', 'XMLHttpRequest', 'localStorage', 'sessionStorage', 'WebSocket', 'eval(', 'new Function', 'child_process', 'navigator.clipboard']) {
    assert.ok(!html.includes(forbidden), 'unexpected capability token: ' + forbidden);
  }
});

test('workbench labels responses as local demo contracts', () => {
  assert.match(html, /Local demonstration response contract/);
  assert.match(html, /No repository, shell, CI runner, secret, or Cloudflare connection is active/);
});
