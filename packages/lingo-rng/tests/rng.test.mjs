import test from 'node:test';
import assert from 'node:assert/strict';
import {secureRandom, secureInt, secureShuffle, securePick, createWeightedPicker, secureWeightedPick} from '../src/index.mjs';
import {sampleBelow, compileWeighted, UINT32_RANGE} from '../src/internal.mjs';
test('full uint32 domain including maximum', () => {
  assert.equal(sampleBelow(UINT32_RANGE, () => 0xffffffff), 0xffffffff);
  assert.equal(sampleBelow(1, () => 0xffffffff), 0);
});
test('rejection tail then valid sample', () => {
  const v = [0xffffffff, 0xfffffffa, 7];
  assert.equal(sampleBelow(10, () => v.shift()), 7);
  assert.equal(v.length, 0);
});
test('exhaustion and invalid source fail closed', () => {
  assert.throws(() => sampleBelow(10, () => 0xffffffff), /rejection limit/);
  for (const v of [-1, UINT32_RANGE, NaN, 1.1, undefined, '1']) assert.throws(() => sampleBelow(10, () => v), TypeError);
  assert.throws(() => sampleBelow(10, null), TypeError);
});
test('invalid ranges fail closed', () => {
  for (const args of [[0,-1],[0,UINT32_RANGE],[NaN,2],[1.5,2],[0,Infinity],[0,Number.MAX_SAFE_INTEGER+1]]) assert.throws(() => secureInt(...args), RangeError);
  for (const n of [0,-1,UINT32_RANGE+1,NaN,1.1]) assert.throws(() => sampleBelow(n), RangeError);
});
test('inclusive signed, singleton and high-safe bounds', () => {
  for (let i=0;i<1000;i++) {
    const x = secureInt(-3,5); assert.ok(Number.isInteger(x) && x>=-3 && x<=5);
    const y = secureInt(Number.MAX_SAFE_INTEGER-4, Number.MAX_SAFE_INTEGER); assert.ok(Number.isSafeInteger(y) && y>=Number.MAX_SAFE_INTEGER-4);
    const z = secureInt(0,0xffffffff); assert.ok(z>=0 && z<=0xffffffff);
    const f = secureRandom(); assert.ok(f>=0 && f<1);
  }
  assert.equal(secureInt(-8,-8),-8);
});
test('missing Web Crypto propagates failure (no fallback)', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis,'crypto');
  try {
    Object.defineProperty(globalThis,'crypto',{configurable:true,value:undefined});
    assert.throws(() => secureInt(0,1), /Web Crypto unavailable/);
    assert.throws(() => secureRandom(), /Web Crypto unavailable/);
  } finally { Object.defineProperty(globalThis,'crypto',descriptor); }
});
test('weighted boundaries and zero weights', () => {
  const select = compileWeighted([{value:'never',weight:0},{value:'a',weight:2},{value:'z',weight:0},{value:'b',weight:3},{value:'last',weight:0}]);
  assert.deepEqual([0,1,2,3,4].map(n=>select(()=>n)),['a','a','b','b','b']);
  assert.equal(compileWeighted([{value:'a',weight:UINT32_RANGE}])(()=>0xffffffff),'a');
});
test('weighted validation and immutable validated weights', () => {
  for (const items of [[], [{value:'a',weight:0}], [{value:'a',weight:-1}], [{value:'a',weight:0.5}], [{value:'a',weight:Infinity}], [{value:'a',weight:UINT32_RANGE},{value:'b',weight:1}]]) assert.throws(()=>createWeightedPicker(items),RangeError);
  for (const items of [null, Array(1), [{weight:1}]]) assert.throws(()=>createWeightedPicker(items),TypeError);
  const entries=[{value:'a',weight:1},{value:'b',weight:0}];
  const picker=createWeightedPicker(entries); entries[0].weight=0; entries[1].weight=9;
  assert.equal(picker(()=>1),'a'); assert.equal(secureWeightedPick([{value:'x',weight:1}]),'x');
});
test('shuffle preserves deck and input; pick membership; invalid lists', () => {
  const deck=Object.freeze(Array.from({length:52},(_,i)=>i));
  for (let n=0;n<100;n++) assert.deepEqual(secureShuffle(deck).sort((a,b)=>a-b),deck);
  assert.deepEqual(deck,Array.from({length:52},(_,i)=>i));
  assert.equal(securePick(['only']),'only');
  assert.throws(()=>securePick([]),RangeError); assert.throws(()=>secureShuffle(Array(1)),TypeError);
  assert.deepEqual(secureShuffle([]),[]);
});
test('portable parity vectors match JS reference', async () => {
  const {readFile}=await import('node:fs/promises');
  const v=JSON.parse(await readFile(new URL('../parity-vectors.json',import.meta.url),'utf8'));
  for(const row of v.samples) {
    const words=[...row.input]; assert.equal(sampleBelow(row.range,()=>words.shift()),row.expected); assert.equal(words.length,0);
  }
  const pick=compileWeighted(v.weights.map((weight,value)=>({weight,value})));
  for(const row of v.weightedSamples) assert.equal(pick(()=>row.input),row.index);
});
test('entropy-provider errors propagate',()=> {
  assert.throws(()=>sampleBelow(5,()=>{throw new Error('provider failed');}),/provider failed/);
});
