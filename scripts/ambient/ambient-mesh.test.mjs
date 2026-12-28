import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {providerRoute,resolveScreen,signWake,verifyWake,token,verifyPack,sha256,checkpoint,platformFallback,exportText} from '../../src/ai/ambient/mesh.mjs';
import {handleAmbient,drainOutbox,consumeQueue,cleanup} from '../../src/ai/ambient/edge.mjs';
import {readSync} from '../../src/ai/ambient/local-client.mjs';
const registry=JSON.parse(await readFile(new URL('../../config/platform/ambient-screens.json',import.meta.url),'utf8'));
const sql=await readFile(new URL('../../src/ai/ambient/staging/0001_ambient_jobs.sql',import.meta.url),'utf8');
const now=Date.now();
function dbFixture(){
 const db=new DatabaseSync(':memory:');db.exec(sql);
 const prepare=q=>({bind:(...args)=>({first:async()=>db.prepare(q).get(...args),run:async()=>db.prepare(q).run(...args),all:async()=>({results:db.prepare(q).all(...args)})})});
 return {db,binding:{prepare,batch:async statements=>{db.exec('BEGIN');try{for(const s of statements)await s.run();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}};
}
const identity=async r=>r.headers.get('authorization')==='Bearer valid-user'?{ok:true,uid:'u1'}:{ok:false};
const req=(path,body,headers={})=>new Request('https://thelingolegacy.com'+path,{method:body?'POST':'GET',headers:{'cf-connecting-ip':'test-fixture','content-type':'application/json',...headers},...(body?{body:JSON.stringify(body)}:{})});
const job={job_type:'read_sync',input_ref:'ephemeral://client'};
test('provider route denies paid and absent adapters; BYOK requires consent',()=>{
 assert.throws(()=>providerRoute({mode:'subscription'},{}),/PAID_DISABLED/);
 assert.throws(()=>providerRoute({mode:'local_byo'},{}),/UNAVAILABLE/);
 assert.throws(()=>providerRoute({mode:'local_byo',provider:'byok'},{byok:{available:true}}),/CONSENT/);
 assert.equal(providerRoute({mode:'local_byo'},{local:{available:true}}).available,true);
});
test('paired signed wake: expiry, tampering, replay and privacy enforcement',async()=>{
 assert.throws(()=>resolveScreen(registry,'mac',[]),/NOT_PAIRED/);
 const screen=resolveScreen(registry,'mac',['mac-studio']);
 const key=await crypto.subtle.importKey('raw',crypto.getRandomValues(new Uint8Array(32)),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 const ev={event:'wake_popup',wake_target:'Mr.LINGO',target_screen_id:screen.id,mode:'voice_qa',nonce:token(),issued_at:new Date(now).toISOString(),ttl_sec:10};
 ev.sig=await signWake(ev,key);const nonces=new Set();const consume=async n=>!nonces.has(n)&&(nonces.add(n),true);
 assert.equal((await verifyWake(ev,screen,key,consume,now)).privacy_mask,true);
 await assert.rejects(verifyWake(ev,screen,key,consume,now),/REPLAY/);
 await assert.rejects(verifyWake({...ev,mode:'admin'},screen,key,consume,now),/INVALID/);
 await assert.rejects(verifyWake({...ev,wake_target:'askLINGO'},screen,key,consume,now),/SIGNATURE/);
 await assert.rejects(verifyWake(ev,screen,key,consume,now+11000),/EXPIRED/);
});
test('offline integrity, stale advisory, checkpoint and platform fallback',async()=>{
 const data=new TextEncoder().encode('fixture');const m={pack_id:'test',version:'1',offline_ready:true,files:[{path:'data/points.json',sha256:await sha256(data)}],layers:{points:'data/points.json'},airspace:{}};
 const verified=await verifyPack(m,async()=>data,now);assert.equal(verified.airspace,'STALE_CURRENT_STATUS_UNKNOWN');assert.equal(verified.flight_authorization,false);
 await assert.rejects(verifyPack(m,async()=>new Uint8Array([0]),now),/INTEGRITY/);
 assert.equal(checkpoint({lat:39,lon:-75,accuracy_m:2},{lat:39,lon:-75,radius_m:10},true).triggered,true);
 assert.throws(()=>checkpoint({}, {}, false),/CONSENT/);
 assert.equal(platformFallback('ios',true,false),'manual_card');
});
test('exports reject missing audio and incorrect timestamps',async()=>{
 assert.throws(()=>exportText('abc',[{start_ms:20,end_ms:10,text:'abc'}]),/TIMING/);
 assert.match(exportText('abc',[{start_ms:0,end_ms:1000,text:'abc'}]).srt,/00:00:01,000/);
 await assert.rejects(readSync('abc',{mode:'local_byo'},{local:{available:true,render:async()=>({mp3:new Uint8Array(),segments:[]})}}),/MP3_MISSING/);
});
test('edge job authorization, hash storage, origin, TTL, outbox, consumer, cleanup',async()=>{
 const {db,binding}=dbFixture();let sent=[];const env={AMBIENT_STAGING_ENABLED:'true',AMBIENT_DB:binding,AMBIENT_QUEUE:{send:async m=>sent.push(m)}};
 const call=(r,t=now)=>handleAmbient(r,env,identity,t);
 assert.equal((await handleAmbient(req('/api/jobs/create',job),{},identity,now)).status,423);
 assert.equal((await call(req('/api/jobs/create',job,{origin:'https://evil.test'}))).status,403);
 assert.equal((await call(req('/api/jobs/create',{...job,owner_id:'victim'}))).status,400);
 assert.equal((await call(req('/api/jobs/create',{...job,input_ref:'https://evil.test'}))).status,400);
 assert.equal((await call(req('/api/jobs/create',{...job,mode:'subscription'}))).status,400);
 const created=await call(req('/api/jobs/create',job));assert.equal(created.status,201);const j=await created.json();
 assert.notEqual(db.prepare('SELECT anon_hash FROM ambient_jobs').get().anon_hash,j.anon_token);
 const path='/api/jobs/'+j.job_id;
 assert.equal((await call(req(path))).status,404);
 assert.equal((await call(req(path,null,{authorization:'Bearer '+token()}))).status,404);
 assert.equal((await call(req(path,null,{authorization:'Bearer '+j.anon_token}))).status,200);
 const signed=await (await call(req('/api/jobs/create',job,{authorization:'Bearer valid-user'}))).json();
 assert.equal((await call(req('/api/jobs/'+signed.job_id))).status,404);
 assert.equal((await call(req('/api/jobs/'+signed.job_id,null,{authorization:'Bearer valid-user'}))).status,200);
 await drainOutbox(env,now);assert.equal(sent.length,2);await drainOutbox(env,now);assert.equal(sent.length,2);
 let acks=0;const msg={body:sent[0],ack:()=>acks++,retry:()=>assert.fail('retry')};
 await consumeQueue({messages:[msg,msg]},env,now);assert.equal(acks,2);
 assert.equal(db.prepare('SELECT status FROM ambient_jobs WHERE id=?').get(j.job_id).status,'queued');
 const later=now+86400001;assert.equal((await call(req(path,null,{authorization:'Bearer '+j.anon_token}),later)).status,404);
 await cleanup(env,later);assert.equal(db.prepare('SELECT count(*) n FROM ambient_jobs').get().n,0);
});
test('oversize, rate limit, and outbox retry',async()=>{
 const {db,binding}=dbFixture();const env={AMBIENT_STAGING_ENABLED:'true',AMBIENT_DB:binding,AMBIENT_QUEUE:{send:async()=>{throw Error('offline')}}};const call=r=>handleAmbient(r,env,identity,now);
 assert.equal((await call(req('/api/jobs/create',{...job,extra:'x'.repeat(9000)}))).status,413);
 assert.equal((await call(req('/api/jobs/create',job))).status,201);
 await assert.rejects(drainOutbox(env,now),/offline/);assert.equal(db.prepare('SELECT sent_at FROM ambient_outbox').get().sent_at,null);
 let r;for(let i=0;i<20;i++)r=await call(req('/api/jobs/create',job));assert.equal(r.status,429);
});
