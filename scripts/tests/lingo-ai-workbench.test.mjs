import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../../studio/lingo-ai/index.html', import.meta.url), 'utf8');

test('staging workbench exposes all five approved modes', () => {
  for (const mode of ['ASK', 'BUILD', 'ENGINEER', 'GAME STUDIO', 'COMMAND']) {
    assert.match(html, new RegExp('data-mode="' + mode + '"'));
  }
});

test('staging workbench clearly identifies its protected environment', () => {
  assert.match(html, /STAGING · ACCESS PROTECTED/);
  assert.match(html, /NO PRODUCTION ACCESS/);
  assert.match(html, /STAGING API · SAME ORIGIN/);
  assert.match(html, /WORKERS AI · FREE QUOTA/);
  assert.match(html, /No prompt history was saved/);
});

test('staging workbench connects only to its same-origin askLINGO endpoint', () => {
  assert.match(html, /fetch\('\/api\/v1\/ask-lingo\/query'/);
  assert.match(html, /credentials: 'same-origin'/);
  assert.match(html, /'content-type': 'application\/json'/);
});

test('staging workbench contains portfolio and game workspace choices', () => {
  for (const name of ["LINGOslots", "LINGOarcade", "LINGOlibrary", "That's My Lingo", "Tricias Escape", "KottonsCode", "New / future game project"]) {
    assert.ok(html.includes(name), 'missing workspace/project option: ' + name);
  }
});

test('staging workbench does not expose storage, sockets, shell, or dynamic code execution', () => {
  for (const forbidden of ['localStorage', 'sessionStorage', 'WebSocket', 'eval(', 'new Function', 'child_process', 'navigator.clipboard']) {
    assert.ok(!html.includes(forbidden), 'unexpected capability token: ' + forbidden);
  }
});
