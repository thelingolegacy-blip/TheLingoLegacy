import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
const suites=['planner.test.mjs','final-form.test.mjs'];
const results=[];
for(const suite of suites){const start=performance.now();const r=spawnSync(process.execPath,['--test',fileURLToPath(new URL(suite,import.meta.url))],{encoding:'utf8',timeout:60000});results.push({suite,durationMs:Math.round(performance.now()-start),exitCode:r.status,passed:r.status===0&&!r.error,error:r.error?.message??null,stdout:r.stdout,stderr:r.stderr});}
console.log(JSON.stringify({timestamp:new Date().toISOString(),results,productionReleaseAllowed:false},null,2));
process.exitCode=results.every(r=>r.passed)?0:1;
