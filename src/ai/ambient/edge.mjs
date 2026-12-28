// Held route handler: no public registration and no billable provider calls.
import { TYPES, sha256, token } from './mesh.mjs';
const json = (body,status=200,origin=null) => new Response(JSON.stringify(body),{status,headers:{
 'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff',
 ...(origin?{'access-control-allow-origin':origin,'vary':'Origin','access-control-allow-headers':'Authorization, Content-Type','access-control-allow-methods':'GET, POST, OPTIONS'}:{})
}});
async function parse(req) {
 if(req.headers.get('content-type')?.split(';')[0]!=='application/json') throw Error('CONTENT_TYPE');
 const reader=req.body?.getReader(); if(!reader)throw Error('INVALID_BODY');
 const chunks=[];let size=0;
 try {for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();throw Error('BODY_LIMIT')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
 const b=JSON.parse(new TextDecoder().decode(bytes));if(!b||typeof b!=='object'||Array.isArray(b))throw Error('INVALID_BODY');return b;
}
const auth=req=>req.headers.get('authorization')??'';
export async function handleAmbient(req, env, verifyIdentity, now=Date.now()) {
 const origin=req.headers.get('origin');
 const allowed=['https://thelingolegacy.com'];
 if(origin&&!allowed.includes(origin))return json({error:'ORIGIN_DENIED'},403);
 const reply=(b,s)=>json(b,s,origin);
 if(env.AMBIENT_STAGING_ENABLED!=='true'||!env.AMBIENT_DB)return reply({error:'PROTECTED_HOLD'},423);
 if(req.method==='OPTIONS')return reply({},200);
 const url=new URL(req.url),db=env.AMBIENT_DB;
 try{
  const ip=req.headers.get('cf-connecting-ip');if(!ip)return reply({error:'RATE_CONTEXT_REQUIRED'},403);
  const window=Math.floor(now/60000),bucket=await sha256(ip+':'+window);
  const limit=await db.prepare('INSERT INTO ambient_rate(bucket,count,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count').bind(bucket,(window+2)*60000).first();
  if(!limit||limit.count>20)return reply({error:'RATE_LIMIT'},429);
  if(url.pathname==='/api/jobs/create'&&req.method==='POST'){
   const b=await parse(req);
   if(Object.keys(b).some(k=>!['audience','job_type','mode','provider','input_ref'].includes(k))||
      !TYPES.includes(b.job_type)||!['shared','legacy','campus'].includes(b.audience??'shared')||
      (b.mode??'local_byo')!=='local_byo'||!['local','web_speech','byok'].includes(b.provider??'local')||
      b.input_ref!=='ephemeral://client')return reply({error:'INVALID_JOB'},400);
   let owner=null;
   if(auth(req)){const id=await verifyIdentity(req);if(!id?.ok||!id.uid)return reply({error:'IDENTITY_REQUIRED'},401);owner=id.uid}
   if(!owner&&(b.audience??'shared')!=='shared')return reply({error:'IDENTITY_REQUIRED'},401);
   const id=crypto.randomUUID(),secret=owner?null:token(),hash=secret?await sha256(secret):null,expires=now+86400000;
   // Atomic database metadata plus outbox. Queue send is deliberately outside the transaction.
   await db.batch([
    db.prepare('INSERT INTO ambient_jobs (id,owner_id,anon_hash,audience,job_type,mode,provider,input_ref,status,expires_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,owner,hash,b.audience??'shared',b.job_type,'local_byo',b.provider??'local','ephemeral://client','queued',expires,now,now),
    db.prepare('INSERT INTO ambient_outbox(job_id) VALUES (?)').bind(id)
   ]);
   return reply({job_id:id,anon_token:secret,status:'queued',expires_at:expires,execution:'client_only'},201);
  }
  const match=url.pathname.match(/^\/api\/jobs\/([a-f0-9-]{36})$/);
  if(match&&req.method==='GET'){
   const row=await db.prepare('SELECT id,owner_id,anon_hash,job_type,mode,provider,status,expires_at FROM ambient_jobs WHERE id=? AND expires_at>?').bind(match[1],now).first();
   if(!row)return reply({error:'JOB_NOT_FOUND'},404);
   let allowed=false;
   if(row.owner_id){const i=await verifyIdentity(req);allowed=i?.ok===true&&i.uid===row.owner_id}
   else if(/^Bearer [a-f0-9]{64}$/.test(auth(req))){
    // Verify a cryptographic digest using Web Crypto rather than comparing strings.
    const h=await sha256(auth(req).slice(7));const name='HMAC';
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(row.anon_hash),{name,hash:'SHA-256'},false,['sign','verify']);
    const probe=await crypto.subtle.sign(name,key,new TextEncoder().encode(row.anon_hash));
    allowed=await crypto.subtle.verify(name,key,probe,new TextEncoder().encode(h));
   }
   if(!allowed)return reply({error:'JOB_NOT_FOUND'},404);
   return reply({id:row.id,job_type:row.job_type,mode:row.mode,provider:row.provider,status:row.status,expires_at:row.expires_at});
  }
  return reply({error:'ROUTE_NOT_FOUND'},404);
 }catch(e){return reply({error:e.message==='BODY_LIMIT'?'BODY_LIMIT':e.message==='CONTENT_TYPE'?'CONTENT_TYPE':e instanceof SyntaxError||e.message==='INVALID_BODY'?'INVALID_BODY':'UNAVAILABLE'},e.message==='BODY_LIMIT'?413:e.message==='CONTENT_TYPE'?415:e instanceof SyntaxError||e.message==='INVALID_BODY'?400:503)}
}
// Explicitly enabled staging queue transport; never sends user content, tokens or provider credentials.
export async function drainOutbox(env, now=Date.now()) {
 if(env.AMBIENT_STAGING_ENABLED!=='true'||!env.AMBIENT_QUEUE)throw Error('PROTECTED_HOLD');
 const db=env.AMBIENT_DB;
 const rows=await db.prepare('SELECT o.job_id FROM ambient_outbox o JOIN ambient_jobs j ON j.id=o.job_id WHERE o.sent_at IS NULL AND j.expires_at>? LIMIT 20').bind(now).all();
 for(const r of rows.results){
  await env.AMBIENT_QUEUE.send({job_id:r.job_id});
  await db.prepare('UPDATE ambient_outbox SET sent_at=?, attempts=attempts+1 WHERE job_id=? AND sent_at IS NULL').bind(now,r.job_id).run();
 }
}
// Idempotently acknowledges metadata only. Client execution remains local.
export async function consumeQueue(batch,env,now=Date.now()){
 if(env.AMBIENT_STAGING_ENABLED!=='true')throw Error('PROTECTED_HOLD');
 for(const m of batch.messages){
  const id=m.body?.job_id;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)){m.ack();continue}
  try{await env.AMBIENT_DB.prepare("UPDATE ambient_outbox SET acknowledged_at=COALESCE(acknowledged_at,?) WHERE job_id=? AND EXISTS (SELECT 1 FROM ambient_jobs WHERE id=ambient_outbox.job_id AND expires_at>?)").bind(now,id,now).run();m.ack()}catch{m.retry()}
 }
}
export async function cleanup(env,now=Date.now()){
 if(env.AMBIENT_STAGING_ENABLED!=='true')throw Error('PROTECTED_HOLD');
 const db=env.AMBIENT_DB;
 await db.batch([
 db.prepare('DELETE FROM ambient_outbox WHERE job_id IN (SELECT id FROM ambient_jobs WHERE expires_at<=?)').bind(now),
 db.prepare('DELETE FROM ambient_jobs WHERE expires_at<=?').bind(now),
 db.prepare('DELETE FROM ambient_rate WHERE expires_at<=?').bind(now),
 db.prepare('DELETE FROM ambient_wake_nonces WHERE expires_at<=?').bind(now)
 ]);
}
