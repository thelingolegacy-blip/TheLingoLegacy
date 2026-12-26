import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { secureInt, secureShuffle, createWeightedPicker } from '../src/index.mjs';
import { evaluateFiveReelSpin } from '../../../src/server/slot-engine.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
if (!process.argv[2]) throw new Error('provide a new evidence directory');
const dest = resolve(process.argv[2]);
mkdirSync(dest); // Never overwrite a previous run.
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const write = (name, value) => writeFileSync(join(dest,name),JSON.stringify(value,null,2)+'\n');
const git = spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'});
const commit = git.status===0 ? git.stdout.trim() : null;
const status = spawnSync('git',['status','--porcelain','--untracked-files=no'],{cwd:root,encoding:'utf8'});
const cleanTrackedTree = status.status === 0 ? status.stdout.trim()==='' : null;
const files = ['packages/lingo-rng/src/index.mjs','packages/lingo-rng/src/internal.mjs','packages/lingo-rng/tests/rng.test.mjs','packages/lingo-rng/scripts/evidence.mjs','packages/lingo-rng/platform-contract.json','packages/lingo-rng/parity-vectors.json','src/server/slot-engine.mjs','scripts/tests/server-slot-engine.test.mjs','scripts/tests/lingo-rng.test.mjs','packages/lingo-rng/package.json','.github/workflows/lingo-rng-ci.yml'];
const identity = {workOrder:'LL-FORGE-RNG-001',commit,cleanTrackedTree,repository:process.env.GITHUB_REPOSITORY??null,runId:process.env.GITHUB_RUN_ID??null,runAttempt:process.env.GITHUB_RUN_ATTEMPT??null,ref:process.env.GITHUB_REF??null,workflow:process.env.GITHUB_WORKFLOW??null,runner:process.env.RUNNER_NAME??null,runtime:process.version,platform:process.platform,arch:process.arch,utc:new Date().toISOString(),sourceFiles:files.map(path=>({path,sha256:digest(readFileSync(join(root,path)))}))};
write('source-identity.json',identity);
let passed=true;
const unit=spawnSync(process.execPath,['--test','packages/lingo-rng/tests/rng.test.mjs','scripts/tests/server-slot-engine.test.mjs'],{cwd:root,encoding:'utf8',maxBuffer:1024*1024,timeout:120000});
writeFileSync(join(dest,'tests.log'),(unit.stdout??'')+(unit.stderr??'')+(unit.error?String(unit.error):''));
write('unit-tests.json',{status:unit.status===0?'PASS':'FAIL',exitCode:unit.status,signal:unit.signal});
passed &&= unit.status===0;
const chi=(counts,probs)=>counts.reduce((sum,n,i)=>{const expected=counts.reduce((a,b)=>a+b,0)*probs[i];return sum+(n-expected)**2/expected;},0);
function assess(counts,probs,threshold) {
  const statistic=chi(counts,probs);
  return {counts,probabilities:probs,samples:counts.reduce((a,b)=>a+b,0),chiSquare:statistic,threshold,status:statistic<=threshold?'PASS':'FAIL'};
}
try {
  const uniform=Array(10).fill(0),weighted=Array(4).fill(0),first=Array(52).fill(0);
  const weights=[1,2,3,4], pick=createWeightedPicker(weights.map((weight,value)=>({value,weight})));
  for(let n=0;n<1_000_000;n++) {uniform[secureInt(0,9)]++;weighted[pick()]++;}
  const deck=Array.from({length:52},(_,i)=>i);
  for(let n=0;n<10_000;n++) {
    const hand=secureShuffle(deck); assert.equal(hand.length,52); assert.equal(new Set(hand).size,52); assert.ok(hand.every(v=>Number.isInteger(v)&&v>=0&&v<52)); first[hand[0]]++;
  }
  const distribution={uniform:assess(uniform,Array(10).fill(0.1),40),weighted:assess(weighted,[0.1,0.2,0.3,0.4],30),firstCard:assess(first,Array(52).fill(1/52),110),completeDecks:10000};
  passed &&= Object.values(distribution).filter(v=>typeof v==='object').every(v=>v.status==='PASS');
  write('distribution.json',distribution);
} catch(error) {passed=false;write('distribution.json',{status:'FAIL',error:String(error)});}
try {
  let payoutUnits=0, winningSpins=0;
  const rounds=100000, wagerUnits=20;
  for(let i=0;i<rounds;i++) {
    const r=evaluateFiveReelSpin({wagerUnits});
    assert.ok(Number.isSafeInteger(r.payoutUnits)&&r.payoutUnits>=0);
    assert.equal(r.matrix.length,3); assert.ok(r.matrix.every(row=>row.length===5));
    assert.equal(r.payoutUnits,r.wins.reduce((sum,w)=>sum+w.payoutUnits,0));
    payoutUnits+=r.payoutUnits; if(r.payoutUnits>0)winningSpins++;
  }
  write('slot-simulation.json',{status:'PASS',rounds,virtualUnitsStaked:rounds*wagerUnits,virtualUnitsReturned:payoutUnits,winningSpins,scope:'invariant screening only; no payout calibration or fairness certification'});
} catch(error) {passed=false;write('slot-simulation.json',{status:'FAIL',error:String(error)});}
write('g02-candidate.json',{status:'BLOCKED',moduleBaseline:passed?'PASS':'FAIL',production:'PROTECTED HOLD',review:'NOT PERFORMED',canonicalRunnerEvidence:false,predicates:Object.fromEntries(Array.from({length:12},(_,i)=>['P'+(i+1),'UNVERIFIED'])),limitations:['No independent review','No canonical runner evidence','No device parity','No atomic ledger or deployed service']});
write('evidence-manifest.json',{identity,scope:'module baseline only',files:readdirSync(dest).sort().map(path=>{const bytes=readFileSync(join(dest,path));return {path,bytes:bytes.length,sha256:digest(bytes)};})});
console.log(JSON.stringify({baseline:passed?'PASS':'FAIL',g02:'BLOCKED',dest}));
process.exitCode=passed?0:1;
