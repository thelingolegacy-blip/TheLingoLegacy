import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const pagePath = new URL('../../worlds/index.html', import.meta.url);
const html = fs.readFileSync(fileURLToPath(pagePath), 'utf8');
const realmCards = [...html.matchAll(/<article class="realm-card"[\s\S]*?<h3>(.*?)<\/h3>[\s\S]*?<\/article>/g)];
const realmTitles = realmCards.map(match => match[1]);
const formerHousePattern = new RegExp('Ava' + 'lon', 'i');
const forbiddenRoutes = /href="\/(?:studio|terms|studio-sites|thats-my-lingo|casino|kottons-code|library|loyalty-lane-cycles|studio\/lingo-ai)[^"]*"/;

test('wildcard homepage contains exactly one complete HTML document', () => {
  const home = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  assert.equal((home.match(/<!doctype\s+html\s*>/gi) || []).length, 1);
  assert.equal((home.match(/<html(?:\s[^>]*)?>/gi) || []).length, 1);
  assert.equal((home.match(/<\/html\s*>/gi) || []).length, 1);
  assert.equal((home.match(/<body(?:\s[^>]*)?>/gi) || []).length, 1);
  assert.equal((home.match(/<\/body\s*>/gi) || []).length, 1);
});

test('wildcard homepage uses the canonical portfolio and route-safety rules', () => {
  const home = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const cards = [...home.matchAll(/<article class="realm-card"[\s\S]*?<h3>(.*?)<\/h3>[\s\S]*?<\/article>/g)].map(match => match[1]);
  assert.deepEqual(cards, ['LINGOlegacy','LINGOlane','LINGOslots','LINGOarcade','LINGOlibrary','LINGOmedia','LINGOworld','LegacyXclub','LINGOtalent']);
  assert.match(home, /world-btn world-btn--talent" href="\/lingotalent\/">Enter LINGOtalent/);
  assert.doesNotMatch(home, /href="\/(?:studio\/(?!runtime)|terms|casino|loyalty-lane-cycles|lingoarcade\/|lane\/)/);
  assert.match(home, /href="https:\/\/thelingolegacy\.com\/"/);
  assert.doesNotMatch(home, /href="\/"/);
  assert.match(home, /href="\/contact\/"/);
  assert.match(home, /mailto:hello@thelingolegacy\.com/);
  assert.match(home, /World Builder & Simulation/);
  assert.match(home, /Game Live Operations/);
  assert.match(home, /Workforce & HR\/payroll/);
  assert.match(home, /KottonsCode/);
  assert.match(home, /href="\/loyalty-lane-apparel\/"/);
  assert.match(home, /href="\/studio-sites\/lingoslots\/"/);
  assert.match(home, /href="\/studio-sites\/lingoarcade\/"/);
  assert.match(home, /href="\/thats-my-lingo\/"/);
  assert.match(home, /href="\/kottons-code\/"/);
  assert.match(home, /href="\/library\/"/);
  assert.match(home, /href="\/media\/"/);
  assert.match(home, /Play the demo ↓/);
  assert.match(home, /Spin Now/);
  assert.match(home, /Explore the worlds ↗/);
  assert.match(home, /Let’s Explore!/);
  assert.match(home, /Collection ↓/);
  assert.match(home, /Privacy · owner review pending/);
  assert.match(home, /Terms availability unverified/);
  assert.match(home, /No live operational, payroll, guest, property or utility records are exposed/);
  assert.match(home, /flagship public-discovery candidate/);
  assert.doesNotMatch(home, /public discovery experience and selected previews are available/);
  assert.doesNotMatch(home, /LINGOarena|LINGOreads|Duolingo|Kotton’s Code/);
  assert.doesNotMatch(home, /[⭐★✦]/);
  assert.match(home, /studio\/runtime\/studio-runtime\.js/);
  assert.match(home, /studio\/runtime\/studio-surface\.js/);
  assert.match(home, /data-lingo-surface="legacy-hq"/);
  assert.match(home, /\/assets\/flagship-home\.css/);
  assert.match(home, /\/assets\/flagship-home\.js/);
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

test('directory destinations open working preview routes while Contact stays available', () => {
  assert.doesNotMatch(html, /href="\/(?:studio\/(?!runtime)|terms|casino|loyalty-lane-cycles|lingoarcade\/|lane\/)/);
  assert.match(html, /href="\/contact\/"/);
  assert.match(html, /href="\/studio-sites\/lingoslots\/"/);
  assert.match(html, /href="\/studio-sites\/lingoarcade\/"/);
  assert.match(html, /href="\/thats-my-lingo\/"/);
  assert.match(html, /href="\/kottons-code\/"/);
  assert.match(html, /href="\/library\/"/);
  assert.match(html, /href="\/loyalty-lane-apparel\/"/);
  assert.match(html, /href="\/community\/"/);
  assert.match(html, /Privacy · owner review pending/);
  assert.match(html, /Terms availability unverified/);
});


test('Dusse is recorded as a separate independent brand, not a ninth public portfolio', () => {
  const section = html.match(/<section class="section" id="independent-brands">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(section, 'missing independent Dusse identity section');
  assert.match(section, /THE PRESTIGIOUS HOUSE OF D’USSE/);
  assert.match(section, /Founder:<\/strong> Zavione/);
  assert.match(section, /Debut:<\/strong> November 7, 2021/);
  assert.match(section, /route is not verified/);
  assert.match(section, /does not imply incorporation, nonprofit or charitable status/);
  assert.doesNotMatch(html, formerHousePattern);
  assert.equal(realmTitles.length, 8);
  assert.ok(!realmTitles.includes('THE PRESTIGIOUS HOUSE OF D’USSE'));
});

test('House of D’USSE naming is canonical across active public and payload surfaces', () => {
  const files = [
    '../../docs/brand/the-prestigious-house-of-dusse.md',
    '../../config/payload/matrix.json',
    '../../drop/index.html',
    '../../payload-matrix/index.html',
    '../../full-entity-simulcast/index.html',
  ];
  for (const relativePath of files) {
    const content = fs.readFileSync(new URL(relativePath, import.meta.url), 'utf8');
    assert.match(content, /THE PRESTIGIOUS HOUSE OF D’USSE/, relativePath);
    assert.doesNotMatch(content, /THE PRESTIGIOUS HOUSE OF DUSSE|Dusse House/, relativePath);
  }
});

test('full-entity simulcast remains a planning-only preview, not an active broadcast', () => {
  const page = fs.readFileSync(new URL('../../full-entity-simulcast/index.html', import.meta.url), 'utf8');
  assert.match(page, /No live broadcast, location tracking, SMS, payment, or external posting is active/);
  assert.match(page, /Proposed campaign slots are shown for planning only/);
  assert.doesNotMatch(page, /All entities broadcasting together|Broadcasting simultaneously|Fully monetized|Fire the Simulcast/);
});
