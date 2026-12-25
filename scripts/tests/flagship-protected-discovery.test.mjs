import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root=new URL('../../',import.meta.url);
const source=name=>fs.readFileSync(new URL(name,root),'utf8');
const runtime=source('studio/runtime/studio-runtime.js');
const adapter=source('studio/runtime/studio-surface.js');
const page=source('index.html');

test('flagship links the actual shared deferred runtime and adapter within its one protected document',()=>{
  assert.equal((page.match(/<!doctype\s+html\s*>/gi)||[]).length,1);
  assert.equal((page.match(/<html(?:\s[^>]*)?>/gi)||[]).length,1);
  assert.equal((page.match(/<\/html\s*>/gi)||[]).length,1);
  const body=page.match(/<body\b[^>]*>/i)?.[0]||'';
  assert.match(body,/data-lingo-surface="legacy-hq"/);
  assert.match(body,/data-studio-mode="protected-discovery"/);
  assert.match(body,/data-studio-state="BOOT"/);
  const scripts=[...page.matchAll(/<script\s+defer\s+src="([^"]+)"\s*><\/script>/g)].map(match=>match[1]);
  assert.equal(scripts.filter(path=>path==='/studio/runtime/studio-runtime.js').length,1);
  assert.equal(scripts.filter(path=>path==='/studio/runtime/studio-surface.js').length,1);
  assert.ok(scripts.indexOf('/studio/runtime/studio-runtime.js')<scripts.indexOf('/studio/runtime/studio-surface.js'));
});

function protectedContext(opts={}){
  const calls=[];
  const listeners=[];
  const fail=label=>(..._args)=>{calls.push(label);throw new Error('protected discovery unexpectedly attempted '+label)};
  const body={
    dataset:{lingoSurface:'legacy-hq',studioMode:'protected-discovery',studioState:'BOOT',...opts.data},
    classList:{contains:name=>name==='lingo-flagship'},
    append:fail('DOM append'), prepend:fail('DOM prepend')
  };
  const document={
    body, documentElement:{dataset:{}},
    readyState:opts.loading?'loading':'complete',
    querySelector:selector=>{assert.equal(selector,'.studio-state');return null},
    querySelectorAll:fail('media/motion query'),createElement:fail('DOM create'),
    addEventListener:(name,callback)=>{assert.equal(name,'DOMContentLoaded');listeners.push(callback)}
  };
  const window={matchMedia:()=>({matches:!!opts.reduced}),location:{pathname:opts.pathname||'/'}};
  const storage={getItem:fail('storage read'),setItem:fail('storage write')};
  const context=vm.createContext({window,document,localStorage:storage,fetch:fail('network fetch'),XMLHttpRequest:fail('XHR'),WebSocket:fail('WebSocket'),requestAnimationFrame:fail('animation scheduling')});
  if(opts.runtime!==false)vm.runInContext(runtime,context);
  vm.runInContext(adapter,context);
  for(const listener of listeners)listener();
  assert.deepEqual(calls,[],'protected discovery must never attempt forbidden side effects');
  return {window,document};
}
test('protected discovery initializes only local UI state despite inaccessible storage; no navigation fallback',()=>{
  const {window,document}=protectedContext();
  assert.equal(document.body.dataset.studioState,'READY');
  assert.equal(document.documentElement.dataset.studioReady,'true');
  assert.equal(window.LingoStudioRuntime.mode,'protected-discovery');
  assert.equal(window.LingoStudioRuntime.productionAccepted,false);
  assert.equal(window.LingoStudioSurface.state,'READY');
  assert.equal(window.LingoStudioSurface.productionAccepted,false);
  assert.equal(window.LingoStudioSurface.audioPreference,'off');
});
test('deferred initialization honors reduced motion without media, storage or navigation side effects',()=>{
  const {window,document}=protectedContext({loading:true,reduced:true});
  assert.equal(document.body.dataset.studioState,'READY');
  assert.equal(document.documentElement.dataset.reducedMotion,'true');
  assert.equal(window.LingoStudioSurface.reducedMotion,true);
  assert.equal(window.LingoStudioSurface.productionAccepted,false);
});
test('missing or inconsistent root identity/mode fails closed instead of injecting default routes',()=>{
  for(const data of [{lingoSurface:undefined},{studioMode:undefined},{lingoSurface:'wrong'},{studioMode:'wrong'},{lingoSurface:undefined,studioMode:undefined}]){
    const {window,document}=protectedContext({data});
    assert.equal(document.body.dataset.studioState,'ERROR');
    assert.equal(document.documentElement.dataset.studioReady,undefined);
    assert.equal(window.LingoStudioSurface.state,'ERROR');
    assert.equal(window.LingoStudioSurface.productionAccepted,false);
  }
});
test('missing shared runtime cannot be promoted to READY by surface adapter',()=>{
  const {window,document}=protectedContext({runtime:false});
  assert.equal(document.body.dataset.studioState,'ERROR');
  assert.equal(document.documentElement.dataset.studioReady,undefined);
  assert.equal(window.LingoStudioSurface.state,'ERROR');
  assert.equal(window.LingoStudioSurface.runtimeVersion,null);
  assert.equal(window.LingoStudioSurface.productionAccepted,false);
});
test('legacy-home shared runtime remains standard mode, not rewritten to protected discovery',()=>{
  const document={body:{dataset:{lingoSurface:'legacy-hq',studioState:'BOOT'},classList:{contains:()=>false}},documentElement:{dataset:{}},readyState:'complete',
    querySelector:selector=>selector==='header nav, .topbar nav, [data-primary-nav]'?{}:selector==='.studio-boot'?{dataset:{},style:{},setAttribute(){},remove(){}}:selector==='[data-studio-audio]'?{setAttribute(){}}:null,
    querySelectorAll:()=>[]};
  const window={matchMedia:()=>({matches:false}),location:{pathname:'/legacy-home/'}};
  let readCount=0;
  const localStorage={getItem(){readCount++;return null}};
  const context=vm.createContext({window,document,localStorage,requestAnimationFrame:callback=>callback()});
  vm.runInContext(runtime,context);vm.runInContext(adapter,context);
  assert.equal(document.body.dataset.studioState,'READY');
  assert.equal(window.LingoStudioSurface.version,'1.0.0');
  assert.equal(window.LingoStudioSurface.mode,undefined);
  assert.ok(readCount>0,'legacy standard runtime still uses existing audio preferences');
});
test('Oasis Exchange explicitly prohibits real payments, real-money wagering, cash-out and transfers',()=>{
 const html=source('studio-sites/games/doughboys-oasis-store.html');
 assert.match(html,/No real payments, real-money wagering, cash-out or transferable balances\./);
 assert.match(html,/No real payment was made/);
 assert.doesNotMatch(html,/navigator\.geolocation|getCurrentPosition\(|watchPosition\(/);
});
