import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../..', import.meta.url));
const html = readFileSync(path.join(root, 'studio-hub/index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
const routes = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const cards = [...html.matchAll(/<a class="tile" data-category="([^"]+)" data-search="([^"]+)" href="([^"]+)"/g)];
const categoryNames = ['all', 'games', 'stories', 'creative', 'services', 'portal'];

test('all six named sections and twelve existing directory entries remain navigable', () => {
  for (const id of ['worlds','games','library','creative','services','about']) {
    assert.match(html, new RegExp('<section[^>]+id="' + id + '"'));
    assert.ok(routes.includes('#' + id), id + ' is not linked');
  }
  assert.equal(cards.length, 12);
  assert.equal(new Set(cards.map(c => c[3])).size, 12);
  assert.equal((html.match(/class="showcase"/g) || []).length, 13);
  for (const route of ['/studio-sites/','/studio-sites/lingoarcade/','/studio-sites/lingoslots/','/thats-my-lingo/','/kottons-code/','/library/','/media/','/lingo-ai/','/loyalty-lane-apparel/','/studio-sites/games/doughboys-oasis-vertical-slice.html','/studio-sites/play/?game=weasols','/studio/']) {
    assert.ok(cards.some(c => c[3] === route), 'missing original card ' + route);
  }
});

test('all direct internal routes, image paths, and hash targets exist in source', () => {
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const ref of routes) {
    if (ref.startsWith('#')) {
      assert.ok(ids.includes(ref.slice(1)), 'missing anchor ' + ref);
    } else if (ref.startsWith('/') && !ref.startsWith('//')) {
      const pathname = ref.split(/[?#]/,1)[0].slice(1);
      const dest = path.join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname);
      assert.ok(existsSync(dest), 'missing file ' + ref);
    } else {
      assert.fail('unexpected external destination ' + ref);
    }
  }
  const play = readFileSync(path.join(root,'studio-sites/play/index.html'),'utf8');
  for (const game of ['tricia','weasols','philly','undead']) {
    assert.ok(routes.includes('/studio-sites/play/?game=' + game));
    assert.ok(play.includes("id:'" + game + "'"), 'unknown Play Lab id ' + game);
  }
  assert.match(html,/prefers-reduced-motion:reduce/);
  assert.match(html,/real-money wagering are not enabled by this directory/);
});

function element(dataset={}) {
  const attrs = new Map(), classes = new Set(), listeners = new Map();
  return { dataset, attributes: attrs, listeners, innerText: '', textContent: '', value: '', disabled:false, focused:false,
    classList: { toggle(name, force) { const next = force === undefined ? !classes.has(name) : !!force; next?classes.add(name):classes.delete(name);return next; }, contains:name=>classes.has(name), remove:name=>classes.delete(name) },
    setAttribute(name,value){attrs.set(name, String(value));},
    addEventListener(name,fn){listeners.set(name,fn);},
    focus(){this.focused=true;},
    dispatch(name,event={}){return listeners.get(name)?.(event);}
  };
}
function harness({reduce=false, failAudio=false}={}) {
  const els = Object.fromEntries(ids.map(id=>[id,element()]));
  els['sound-replay'].disabled=true;
  const tiles = cards.map(c=>element({category:c[1],search:c[2]}));
  const filters = categoryNames.map(categoryFilter=>element({categoryFilter}));
  const navLinks = [element()];
  const media = { matches:reduce, addEventListener(_name,fn){this.change=fn;} };
  const doc = element(); doc.hidden=false; doc.documentElement=element(); doc.getElementById=id=>els[id];
  doc.querySelectorAll = selector => ({ '#catalog .tile':tiles, '[data-category-filter]':filters, '#navlinks a':navLinks })[selector] || [];
  const counters={created:0,started:0,stopped:0,resumed:0};
  class AudioMock{
    constructor(){counters.created++;this.state='suspended';this.currentTime=0;this.destination={};}
    async resume(){counters.resumed++;if(failAudio)throw Error('denied');this.state='running';}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
    createOscillator(){return {frequency:{value:0},connect(){},disconnect(){},start(){counters.started++;},stop(){counters.stopped++;}};}
  }
  const win = element(); win.matchMedia=()=>media; win.AudioContext=AudioMock;
  vm.runInNewContext(script,{document:doc,window:win});
  return {els,tiles,filters,media,doc,win,counters,navLinks};
}
const visible=tiles=>tiles.filter(t=>!t.classList.contains('hide')).length;

test('search and category filtering compose and reset, with accessible empty state', () => {
  const {els,tiles,filters}=harness();
  assert.equal(visible(tiles),12);
  filters[1].dispatch('click');
  assert.equal(visible(tiles),5);
  assert.equal(filters[1].attributes.get('aria-pressed'),'true');
  els.search.value='kotton';
  els.search.dispatch('input');
  assert.equal(visible(tiles),0);
  assert.match(els['search-status'].textContent,/No matching/);
  filters[0].dispatch('click');
  assert.equal(visible(tiles),1);
  els.search.value='';
  els.search.dispatch('input');
  assert.equal(visible(tiles),12);
});

test('motion respects system preferences and can be paused and resumed', () => {
  const h=harness();
  h.els['motion-toggle'].dispatch('click');
  assert.ok(h.doc.documentElement.classList.contains('motion-paused'));
  h.els['motion-toggle'].dispatch('click');
  assert.ok(!h.doc.documentElement.classList.contains('motion-paused'));
  h.media.matches=true;h.media.change();
  assert.equal(h.els['motion-toggle'].disabled,true);
  assert.ok(h.doc.documentElement.classList.contains('motion-paused'));
  const reduced=harness({reduce:true});
  assert.equal(reduced.els['motion-toggle'].disabled,true);
});

test('audio is opt-in, replays only when enabled and stops when hidden or switched off', async () => {
  const h=harness();
  assert.equal(h.counters.created,0);
  assert.equal(h.counters.started,0);
  assert.equal(h.els['sound-replay'].disabled,true);
  await h.els['sound-toggle'].dispatch('click');
  assert.equal(h.counters.created,1);
  assert.equal(h.counters.started,3);
  assert.equal(h.els['sound-toggle'].attributes.get('aria-pressed'),'true');
  assert.equal(h.els['sound-replay'].disabled,false);
  h.els['sound-replay'].dispatch('click');
  assert.equal(h.counters.started,6);
  h.doc.hidden=true;h.doc.dispatch('visibilitychange');
  const stopped=h.counters.stopped;
  assert.ok(stopped>=6);
  h.els['sound-replay'].dispatch('click');
  assert.equal(h.counters.started,6);
  await h.els['sound-toggle'].dispatch('click');
  assert.equal(h.els['sound-replay'].disabled,true);
  assert.equal(h.els['sound-toggle'].attributes.get('aria-pressed'),'false');
  const denied=harness({failAudio:true});
  await denied.els['sound-toggle'].dispatch('click');
  assert.equal(denied.els['sound-toggle'].attributes.get('aria-pressed'),'false');
  assert.equal(denied.counters.started,0);
  assert.match(denied.els['experience-status'].textContent,/not available/);
});

test('navigation opens and closes, including Escape returning focus', () => {
  const h=harness();
  h.els.menu.dispatch('click');
  assert.equal(h.els.menu.attributes.get('aria-expanded'),'true');
  h.doc.dispatch('keydown',{key:'Escape'});
  assert.equal(h.els.menu.attributes.get('aria-expanded'),'false');
  assert.ok(h.els.menu.focused);
  h.els.menu.dispatch('click');
  h.navLinks[0].dispatch('click');
  assert.equal(h.els.menu.attributes.get('aria-expanded'),'false');
});
