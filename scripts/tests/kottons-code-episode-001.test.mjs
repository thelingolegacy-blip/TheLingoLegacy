import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const screenplay = readFileSync(
  new URL('../../docs/kottons-code/episode-001-the-first-clue.md', import.meta.url),
  'utf8',
);

test('Episode 001 contains fourteen numbered scenes', () => {
  const scenes = [...screenplay.matchAll(/^## SCENE (\d+) —/gm)].map((match) => Number(match[1]));
  assert.deepEqual(scenes, Array.from({ length: 14 }, (_, index) => index + 1));
});

test('The five Codes are introduced and only WORD is unlocked', () => {
  for (const code of ['WORD', 'HEART', 'FRIENDSHIP', 'DREAM', 'LEGACY']) {
    assert.match(screenplay, new RegExp('\\b' + code + '\\b'));
  }
  assert.match(screenplay, /First Code unlocked:\*\* WORD/);
  assert.match(screenplay, /Only WORD awakens in this episode/);
  assert.match(screenplay, /HEART is teased at the end/);
});

test('Kotton visual canon is present', () => {
  assert.match(screenplay, /white-to-cream Maltese/);
  assert.match(screenplay, /teal bandana/);
  assert.match(screenplay, /amber Code glyph/);
});

test('Animal and human story worlds are kept separate in scene blocks', () => {
  const blocks = screenplay.split(/(?=^## SCENE \d+ —)/m).slice(1);
  const animalBlocks = blocks.filter((block) => /^## SCENE \d+ —[^\n]*ANIMAL WORLD|^## SCENE \d+ —[^\n]*LOYALTY LANE|^## SCENE \d+ —[^\n]*OLD TREE|^## SCENE \d+ —[^\n]*VALLEY RIVER|^## SCENE \d+ —[^\n]*MEMORY FOREST|^## SCENE \d+ —[^\n]*MEMORY TREE/i.test(block.split('\n')[0]));
  for (const block of animalBlocks) {
    assert.doesNotMatch(block, /\b(?:ZAVIONE|JALEEL|QUA|ZAY ZAY|AZORA)\s*:/);
  }
  assert.ok(animalBlocks.length >= 8, 'Expected the animal-world story to remain the primary narrative.');
});

test('Hollow Keeper accountability is retained', () => {
  assert.match(screenplay, /does not excuse taking others' property or trapping memories/);
  assert.match(screenplay, /repair journey begins/);
  assert.match(screenplay, /Nothing is magically fixed yet/);
});

test('Kids and family production and release gates are explicit', () => {
  assert.match(screenplay, /CH 09 — LINGO KIDS & FAMILY/);
  assert.match(screenplay, /No real-money gameplay, purchases, or wagering/);
  assert.match(screenplay, /child-safety review/);
  assert.match(screenplay, /human release authorization/);
  assert.match(screenplay, /not an animation render, final audio master, or public release/);
});
