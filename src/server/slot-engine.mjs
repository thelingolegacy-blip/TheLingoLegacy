import { webcrypto } from 'node:crypto';
import { sampleBelow, compileWeighted } from '../../packages/lingo-rng/src/internal.mjs';
const readServerUint32 = () => webcrypto.getRandomValues(new Uint32Array(1))[0];

export const DEFAULT_SYMBOLS = Object.freeze(['LEGACY_LION','OBSIDIAN_BAR','SEVEN','DIAMOND','WILD']);
export const PAYLINES = Object.freeze([
  Object.freeze([1,1,1,1,1]), Object.freeze([0,0,0,0,0]), Object.freeze([2,2,2,2,2]),
  Object.freeze([0,1,2,1,0]), Object.freeze([2,1,0,1,2]), Object.freeze([0,0,1,2,2]),
  Object.freeze([2,2,1,0,0]), Object.freeze([1,0,0,0,1]), Object.freeze([1,2,2,2,1]),
  Object.freeze([0,1,1,1,0]), Object.freeze([2,1,1,1,2]), Object.freeze([1,0,1,2,1]),
  Object.freeze([1,2,1,0,1]), Object.freeze([0,0,1,1,2]), Object.freeze([2,2,1,1,0]),
  Object.freeze([0,1,0,1,0]), Object.freeze([2,1,2,1,2]), Object.freeze([1,0,1,0,1]),
  Object.freeze([1,2,1,2,1]), Object.freeze([0,1,2,2,1])
]);
export const DEFAULT_PAYTABLE = Object.freeze({
  LEGACY_LION:Object.freeze({3:5,4:20,5:100}),
  OBSIDIAN_BAR:Object.freeze({3:3,4:10,5:50}),
  SEVEN:Object.freeze({3:2,4:8,5:30}),
  DIAMOND:Object.freeze({3:2,4:6,5:20}),
  WILD:Object.freeze({3:0,4:0,5:0})
});
export const DEFAULT_VOLATILITY_TABLES = Object.freeze({
  low:Object.freeze({LEGACY_LION:5,OBSIDIAN_BAR:15,SEVEN:25,DIAMOND:35,WILD:5}),
  medium:Object.freeze({LEGACY_LION:5,OBSIDIAN_BAR:15,SEVEN:25,DIAMOND:35,WILD:5}),
  high:Object.freeze({LEGACY_LION:5,OBSIDIAN_BAR:15,SEVEN:25,DIAMOND:35,WILD:5})
});
export function secureRandomInt(max, readUint32 = readServerUint32) {
  return sampleBelow(max, readUint32);
}
export function validateIdempotencyKey(value) {
  return typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{15,127}$/.test(value);
}

/**
 * Option 2 allocation: wagerUnits is the total spin stake. Allocate it using
 * the selected active-payline count with integer arithmetic only. A non-zero
 * remainder is rejected explicitly; no stake is silently rounded or dropped.
 */
export function calculateLineStakeAllocation(wagerUnits, activePaylines = PAYLINES.length) {
  if (!Number.isSafeInteger(wagerUnits) || wagerUnits <= 0) {
    throw new RangeError('wagerUnits must be a positive safe integer');
  }
  if (!Number.isSafeInteger(activePaylines) || activePaylines < 1 || activePaylines > PAYLINES.length) {
    throw new RangeError(`activePaylines must be an integer from 1 to ${PAYLINES.length}`);
  }
  const lineStakeUnits = Math.floor(wagerUnits / activePaylines);
  const remainderUnits = wagerUnits % activePaylines;
  if (remainderUnits !== 0) {
    throw new RangeError(`wagerUnits must divide evenly across active paylines; remainderUnits=${remainderUnits}`);
  }
  if (!Number.isSafeInteger(lineStakeUnits) || lineStakeUnits <= 0) {
    throw new RangeError('line stake must be a positive safe integer');
  }
  return Object.freeze({ activePaylines, lineStakeUnits, remainderUnits });
}

export function evaluateFiveReelSpin({
  wagerUnits,
  activePaylines = PAYLINES.length,
  featureMultiplier = 1,
  volatility = 'medium',
  paytable = DEFAULT_PAYTABLE,
  readUint32
} = {}) {
  const allocation = calculateLineStakeAllocation(wagerUnits, activePaylines);
  if (!Number.isSafeInteger(featureMultiplier) || featureMultiplier < 1) {
    throw new RangeError('featureMultiplier must be a positive safe integer');
  }
  if (!Object.hasOwn(DEFAULT_VOLATILITY_TABLES,volatility)) throw new TypeError('unsupported volatility');
  const weights=DEFAULT_VOLATILITY_TABLES[volatility];
  for (const symbol of DEFAULT_SYMBOLS) {
    const row=paytable?.[symbol];
    if (!row || [3,4,5].some(n=>!Number.isSafeInteger(row[n])||row[n]<0)) throw new TypeError('invalid paytable');
  }
  const pick = compileWeighted(DEFAULT_SYMBOLS.map(value => ({value, weight: weights[value]})));
  const draw = () => pick(readUint32 === undefined ? readServerUint32 : readUint32);
  const matrix=Array.from({length:3},()=>Array.from({length:5},draw));
  const wins=[];
  for(let i=0;i<allocation.activePaylines;i++){
    const line=PAYLINES[i], first=matrix[line[0]][0];
    let matchLength=0, target=first;
    for(let c=0;c<5;c++){
      const symbol=matrix[line[c]][c];
      if(symbol===target||symbol==='WILD'||target==='WILD'){if(target==='WILD'&&symbol!=='WILD')target=symbol;matchLength++;}
      else break;
    }
    if(matchLength>=3&&target!=='WILD'){
      const multiplier=paytable[target]?.[matchLength]??0;
      const payoutUnits=allocation.lineStakeUnits*multiplier;
      if(!Number.isSafeInteger(payoutUnits))throw new RangeError('payout overflow');
      if(payoutUnits>0)wins.push({payline:i+1,symbol:target,matchLength,payoutUnits});
    }
  }
  const basePayoutUnits=wins.reduce((sum,w)=>{const next=sum+w.payoutUnits;if(!Number.isSafeInteger(next))throw new RangeError('payout overflow');return next;},0);
  const payoutUnits=basePayoutUnits*featureMultiplier;
  if(!Number.isSafeInteger(payoutUnits))throw new RangeError('feature-adjusted payout overflow');
  return {
    matrix,
    wins,
    basePayoutUnits,
    featureMultiplier,
    payoutUnits,
    paylinesEvaluated:allocation.activePaylines,
    activePaylines:allocation.activePaylines,
    wagerUnits,
    lineStakeUnits:allocation.lineStakeUnits,
    remainderUnits:allocation.remainderUnits,
    volatility
  };
}
