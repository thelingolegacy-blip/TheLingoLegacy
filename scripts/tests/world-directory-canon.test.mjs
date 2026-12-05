import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const pagePath = new URL('../../worlds/index.html', import.meta.url);
const html = fs.readFileSync(fileURLToPath(pagePath), 'utf8');
const realmCards = [...html.matchAll(/<article class="realm-card"[\s\S]*?<h3>(.*?)<\/h3>[\s\S]*?<\/article>/g)];
const realmTitles = realmCards.map(match => match[1]);
const forbiddenRoutes = /href="\/(?:studio|terms|studio-sites|thats-my-lingo|casino|kottons-code|library|loyalty-lane-cycles|studio\/lingo-ai)[^"]*"/;

test('wildcard homepage uses the canonical portfolio and route-safety rules', () => {
  const home = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const cards = [...home.matchAll(/<article class="realm-card"[\s\S]*?<h3>(.*?)<\/h3>[\s\S]*?<\/article>/g)].map(match => match[1]);
  assert.deepEqual(cards, ['LINGOlegacy','LINGOlane','LINGOslots','LINGOarcade','LINGOlibrary','LINGOmedia','LINGOworld','LegacyXclub']);
  assert.doesNotMatch(home, forbiddenRoutes);
  assert.match(home, /href="https:\/\/thelingolegacy\.com\/"/);
  assert.doesNotMatch(home, /href="\/"/);
  assert.match(home, /href="\/contact\/"/);
  assert.match(home, /mailto:hello@thelingolegacy\.com/);
  assert.match(home, /World Builder & Simulation/);
  assert.match(home, /Game Live Operations/);
  assert.match(home, /Workforce & HR\/payroll/);
  assert.match(home, /KottonsCode/);
  assert.match(home, /Apparel storefront: inventory\/privacy review pending/);
  assert.match(home, /Cycle route: not yet verified/);
  assert.match(home, /Privacy · owner review pending/);
  assert.match(home, /Terms availability unverified/);
  assert.match(home, /No live operational, payroll, guest, property or utility records are exposed/);
  assert.match(home, /flagship public-discovery candidate/);
  assert.doesNotMatch(home, /public discovery experience and selected previews are available/);
  assert.doesNotMatch(home, /LINGOarena|LINGOreads|Duolingo|Kotton’s Code/);
});

test('directory exposes exactly the eight canonical public portfolios', () => {
  assert.deepEqual(realmTitles, [
    'LINGOlegacy',
    'LINGOlane',
    'LINGOslots',
    'LINGOarcade',
    'LINGOlibrary',
    'LINGOmedia',
    'LINGOworld',
    'LegacyXclub',
  ]);
  assert.doesNotMatch(realmTitles.join(' '), /[⭐★✦]/);
  assert.match(html, /href="https:\/\/thelingolegacy\.com\/"/);
  assert.doesNotMatch(html, /href="\/"/);
  assert.match(html, /href="\/contact\/"/);
  assert.match(html, /Preview · uncertified/);
  assert.doesNotMatch(html, /Live · uncertified/);
  assert.doesNotMatch(html, /LINGOarena|LINGOreads|Duolingo/);
  assert.match(html, /KottonsCode/);
  assert.doesNotMatch(html, /Kotton’s Code/);
});

test('internal services remain out of the public portfolio card list', () => {
  for (const name of ['LINGOstudio','LINGOcore','LINGOidentity','LINGOwallet','LINGOshield','LINGOcampus']) {
    assert.ok(!realmTitles.includes(name), name + ' must not be a peer public portfolio');
  }
  assert.match(html, /LINGOtravel · LINGOcampus/);
  assert.match(html, /LINGOshield · LINGOlounge · LINGOdonations/);
});

test('LINGOworld operations domains are separately presented', () => {
  const section = html.match(/<section class="section" id="world-operations">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, 'missing LINGOworld operations section');
  assert.equal((section.match(/<article class="architecture-card"/g) || []).length, 8);
  assert.match(html, /organizers promoters managers residential property homes hotels hospitality roads transportation infrastructure street lighting water distribution flow wastewater drainage sewer flow/);
  for (const name of ['Workforce Operations','HR & Payroll','Residential Property','Hotels & Hospitality','Roads & Transportation','Street & Road Lighting','Water Distribution & Flow Monitoring','Wastewater, Drainage & Sewer Flow']) {
    assert.match(section, new RegExp(name));
  }
  assert.match(section, /tenant and jurisdiction boundaries/);
  assert.match(section, /No live payroll, property, guest, road, lighting or utility records are exposed/);
});

test('world-engine and live-operations capabilities are listed as shared systems', () => {
  const section = html.match(/<section class="section" id="engines">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, 'missing shared engine section');
  assert.match(section, /World Builder & Simulation/);
  assert.match(section, /Game Live Operations/);
});

test('unverified and privacy-sensitive destinations remain gated while Contact stays available', () => {
  assert.doesNotMatch(html, forbiddenRoutes);
  assert.match(html, /href="\/contact\/"/);
  assert.match(html, /Game routes pending public-surface verification/);
  assert.match(html, /Arcade destinations pending route and privacy QA/);
  assert.match(html, /Library destinations pending privacy review/);
  assert.match(html, /Apparel storefront: inventory\/privacy review pending/);
  assert.match(html, /Cycle route: not yet verified/);
  assert.match(html, /Privacy · owner review pending/);
  assert.match(html, /Terms availability unverified/);
});


test('House of D’USSE is recorded consistently across public and supporting surfaces', () => {
  const drop = fs.readFileSync(new URL('../../drop/index.html', import.meta.url), 'utf8');
  const simulcast = fs.readFileSync(new URL('../../full-entity-simulcast/index.html', import.meta.url), 'utf8');
  assert.match(drop, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.match(simulcast, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.doesNotMatch(drop, /THE PRESTIGIOUS HOUSE OF DUSSE/);
  assert.doesNotMatch(simulcast, /THE PRESTIGIOUS HOUSE OF DUSSE/);
  assert.match(simulcast, /PREVIEW ONLY · ALL ACTIVATION DISABLED/);
  assert.ok(!simulcast.includes('Dusse'));
  const brandCanon = fs.readFileSync(new URL('../../docs/brand/the-prestigious-house-of-dusse.md', import.meta.url), 'utf8');
  const payloadDoc = fs.readFileSync(new URL('../../docs/lingo-payload-url-matrix.md', import.meta.url), 'utf8');
  const releaseDoc = fs.readFileSync(new URL('../../docs/studio-release-system.md', import.meta.url), 'utf8');
  const kottonsDoc = fs.readFileSync(new URL('../../docs/kottons-code-digital-system.md', import.meta.url), 'utf8');
  const archiveDoc = fs.readFileSync(new URL('../../docs/archive/house-of-avalon/README.md', import.meta.url), 'utf8');
  const payloadPage = fs.readFileSync(new URL('../../payload-matrix/index.html', import.meta.url), 'utf8');
  const payloadConfig = JSON.parse(fs.readFileSync(new URL('../../config/payload/matrix.json', import.meta.url), 'utf8'));
  const staticSimulcast = fs.readFileSync(new URL('../../static-site/full-entity-simulcast/index.html', import.meta.url), 'utf8');
  assert.ok(brandCanon.includes('Canonical public name:** THE PRESTIGIOUS HOUSE OF D’USSE'));
  assert.match(payloadDoc, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.match(releaseDoc, /THE PRESTIGIOUS HOUSE OF D’USSE identity/);
  assert.match(kottonsDoc, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.ok(archiveDoc.includes('Current house identity:** THE PRESTIGIOUS HOUSE OF D’USSE'));
  assert.match(archiveDoc, /House of Avalon source material as a separate historical record/);
  assert.match(payloadPage, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.match(payloadPage, /D’USSE House Registry Payload/);
  const houseSystem = payloadConfig.systems.find(system => system.id === 'dusse-house');
  assert.equal(houseSystem.name, 'THE PRESTIGIOUS HOUSE OF D’USSE');
  assert.ok(houseSystem.payloads.every(payload => payload.label.startsWith('D’USSE House ')));
  assert.match(staticSimulcast, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.doesNotMatch(staticSimulcast, /THE PRESTIGIOUS HOUSE OF DUSSE/);
  const section = html.match(/<section class="section" id="independent-brands">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, 'missing independent House of D’USSE identity section');
  assert.match(section, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.match(section, /Founder:<\/strong> Zavione/);
  assert.match(section, /Debut:<\/strong> November 7, 2021/);
  assert.match(section, /route is not verified/);
  assert.match(section, /does not imply incorporation, nonprofit or charitable status/);
  assert.match(section, /House of Avalon remains a separate historical archive/);
  assert.equal(realmTitles.length, 8);
  assert.ok(!realmTitles.includes('THE PRESTIGIOUS HOUSE OF D’USSE'));
  assert.match(section, /House of Avalon remains a separate historical archive and is not current brand guidance/);
  assert.doesNotMatch(section, /<h[1-6][^>]*>[^<]*House of Avalon/i);
});
