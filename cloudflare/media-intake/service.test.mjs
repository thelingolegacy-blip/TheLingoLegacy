import test from 'node:test';
import assert from 'node:assert/strict';
import { handleMediaIntake } from './service.mjs';

function env(overrides={}) { return { DEPLOYMENT_ENV:'staging',MEDIA_INTAKE_ENABLED:'true',EMERGENCY_LOCK:'false',GOVERNANCE_GATE:{fetch:async()=>new Response(JSON.stringify({authorized:true,emergencyLock:false,environment:'staging'}),{status:200})},DB:{},...overrides }; }
test('media intake is fail-closed when the emergency lock is missing',async()=>{
  const response=await handleMediaIntake(new Request('https://test/api/media-intake/sessions',{method:'POST'}),env({EMERGENCY_LOCK:undefined}));
  assert.equal(response.status,423);
});
test('media intake is fail-closed outside staging',async()=>{
  const response=await handleMediaIntake(new Request('https://test/api/media-intake/sessions',{method:'POST'}),env({DEPLOYMENT_ENV:'production'}));
  assert.equal(response.status,423);
});
test('unknown media-intake routes do not shadow other application routes',async()=>{
  const response=await handleMediaIntake(new Request('https://test/api/other'),env());
  assert.equal(response,null);
});
test('session creation requires an authenticated identity binding',async()=>{
  const response=await handleMediaIntake(new Request('https://test/api/media-intake/sessions',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({media_type:'video/mp4',byte_length:10})}),env());
  assert.equal(response.status,503);
});

test('media intake fails closed when the authoritative governance binding is absent',async()=>{
  const response=await handleMediaIntake(new Request('https://test/api/media-intake/sessions',{method:'POST'}),env({GOVERNANCE_GATE:undefined}));
  assert.equal(response.status,423);
});
