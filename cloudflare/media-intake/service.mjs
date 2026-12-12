/**
 * LINGO MEDIA INTAKE & BROADCAST GATE v1.0
 * Reusable staging service for LINGO TV, AITV, and future creator products.
 * Machine moderation is triage only; only a scoped human reviewer can approve.
 */
const MAX_BYTES = 25 * 1024 * 1024;
const SESSION_TTL_SECONDS = 15 * 60;
const POLICY_VERSION = 'lingo-media-gate-1.0';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: {
    'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store',
    'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'"
  }});
}
function fail(code, status, message) { return json({ ok: false, code, error: message }, status); }
function hex(bytes) { return [...new Uint8Array(bytes)].map(v => v.toString(16).padStart(2,'0')).join(''); }
async function digest(value) { return hex(await crypto.subtle.digest('SHA-256', value)); }
function uuid() { return crypto.randomUUID(); }
function token() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function mp4(bytes) { return bytes.length >= 12 && String.fromCharCode(...bytes.slice(4,8)) === 'ftyp'; }
function webm(bytes) { return bytes.length >= 4 && bytes[0]===0x1a && bytes[1]===0x45 && bytes[2]===0xdf && bytes[3]===0xa3; }
function detectedType(bytes) { return mp4(bytes) ? 'video/mp4' : webm(bytes) ? 'video/webm' : null; }
async function bounded(request, limit) {
  if (!request.body) return null;
  const reader=request.body.getReader(), chunks=[]; let total=0;
  while (true) {
    const {done,value}=await reader.read(); if(done) break;
    total+=value.byteLength; if(total>limit){await reader.cancel();return null;} chunks.push(value);
  }
  const out=new Uint8Array(total); let offset=0;
  for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.byteLength;} return out;
}
async function actor(request, env, scope) {
  if (!env.IDENTITY_GATE?.fetch) return { error: fail('IDENTITY_UNAVAILABLE',503,'Identity service is not configured.') };
  const authorization=request.headers.get('authorization');
  if(!authorization) return { error: fail('AUTH_REQUIRED',401,'Sign-in is required.') };
  let response;
  try { response=await env.IDENTITY_GATE.fetch('https://identity.internal/v1/resolve',{
    method:'POST',headers:{authorization,'content-type':'application/json'},
    body:JSON.stringify({audience:'lingo-media-intake-staging',requiredScope:scope})
  }); } catch { return {error:fail('IDENTITY_UNAVAILABLE',503,'Identity verification failed closed.')}; }
  if(!response.ok) return {error:fail('AUTH_DENIED',403,'Identity or permission could not be verified.')};
  let value; try{value=await response.json();}catch{return {error:fail('AUTH_DENIED',403,'Identity response is invalid.')};}
  if(value?.status!=='active'||typeof value.principalId!=='string'||!Array.isArray(value.scopes)||!value.scopes.includes(scope))
    return {error:fail('AUTH_DENIED',403,'The verified principal lacks the required scope.')};
  return { principalId:value.principalId };
}
async function audit(env, actorId, type, resourceId, decision, details={}) {
  await env.DB.prepare(`INSERT INTO lingo_tv_audit_events
    (event_id,actor_principal_id,event_type,resource_type,resource_id,decision,correlation_id,details_json)
    VALUES(?, ?, ?, 'media_intake', ?, ?, ?, ?)`)
    .bind(uuid(),actorId,type,resourceId,decision,uuid(),JSON.stringify(details)).run();
}
async function createSession(request, env) {
  const who=await actor(request,env,'media:upload'); if(who.error)return who.error;
  let body; try{body=await request.json();}catch{return fail('INVALID_JSON',400,'A JSON object is required.');}
  const type=body.media_type, size=Number(body.byte_length);
  if(!['video/mp4','video/webm'].includes(type)||!Number.isSafeInteger(size)||size<1||size>MAX_BYTES)
    return fail('INVALID_UPLOAD_DECLARATION',400,'A supported media type and byte_length from 1 to 25 MiB are required.');
  const sessionId=uuid(), secret=token(), secretHash=await digest(new TextEncoder().encode(secret));
  const expires=Math.floor(Date.now()/1000)+SESSION_TTL_SECONDS;
  await env.DB.prepare(`INSERT INTO media_upload_sessions
    (session_id,owner_principal_id,token_sha256,declared_media_type,declared_byte_length,expires_at)
    VALUES(?,?,?,?,?,?)`).bind(sessionId,who.principalId,secretHash,type,size,expires).run();
  await audit(env,who.principalId,'UPLOAD_SESSION_CREATED',sessionId,'ALLOW',{mediaType:type,byteLength:size,expiresAt:expires});
  return json({ok:true,session_id:sessionId,upload_token:secret,expires_at:new Date(expires*1000).toISOString(),status:'OPEN'},201);
}
async function uploadContent(request, env, sessionId) {
  if(!env.MEDIA_BUCKET?.put||!env.MEDIA_INSPECTOR?.fetch||!env.CONTENT_MODERATOR?.fetch)
    return fail('PIPELINE_UNAVAILABLE',503,'Private R2, media inspection, and moderation services are required.');
  const secret=request.headers.get('x-lingo-upload-token');
  if(!secret)return fail('UPLOAD_TOKEN_REQUIRED',401,'The upload-session token is required.');
  const session=await env.DB.prepare('SELECT * FROM media_upload_sessions WHERE session_id=?').bind(sessionId).first();
  if(!session||session.status!=='OPEN')return fail('SESSION_INVALID',404,'Upload session is unavailable.');
  if(session.expires_at<Math.floor(Date.now()/1000)){await env.DB.prepare("UPDATE media_upload_sessions SET status='EXPIRED' WHERE session_id=? AND status='OPEN'").bind(sessionId).run();return fail('SESSION_EXPIRED',410,'Upload session expired.');}
  const presentedHash=await digest(new TextEncoder().encode(secret));
  if(presentedHash.length!==session.token_sha256.length||![...presentedHash].every((ch,i)=>ch===session.token_sha256[i]))return fail('UPLOAD_TOKEN_INVALID',403,'Upload-session token is invalid.');
  const declared=Number(request.headers.get('content-length')||0);
  if(declared&&declared!==session.declared_byte_length)return fail('LENGTH_MISMATCH',400,'Upload length does not match the session declaration.');
  const bytes=await bounded(request,MAX_BYTES);
  if(!bytes||bytes.length!==session.declared_byte_length)return fail('LENGTH_MISMATCH',413,'Upload is empty, oversized, or differs from the declared length.');
  const type=detectedType(bytes);
  if(type!==session.declared_media_type)return fail('MEDIA_SIGNATURE_MISMATCH',415,'File signature does not match the declared type.');
  const sha=await digest(bytes), assetId=uuid(), objectKey='quarantine/'+assetId;
  await env.MEDIA_BUCKET.put(objectKey,bytes,{httpMetadata:{contentType:type,cacheControl:'private, no-store'},customMetadata:{assetId,sha256:sha,ownerPrincipalId:session.owner_principal_id}});
  let inspection, moderation;
  try {
    const ir=await env.MEDIA_INSPECTOR.fetch('https://inspector.internal/v1/inspect',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({asset_id:assetId,object_key:objectKey,media_type:type,byte_length:bytes.length,sha256:sha})});
    if(!ir.ok)throw new Error('inspection unavailable'); inspection=await ir.json();
    const mr=await env.CONTENT_MODERATOR.fetch('https://moderator.internal/v1/triage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({asset_id:assetId,object_key:objectKey,inspection})});
    if(!mr.ok)throw new Error('moderation unavailable'); moderation=await mr.json();
  } catch {
    await env.MEDIA_BUCKET.delete(objectKey).catch(()=>{});
    return fail('PIPELINE_CHECK_FAILED',503,'Inspection or automated safety triage failed; no asset was accepted.');
  }
  const c2pa=['VERIFIED','INVALID','NOT_PRESENT','UNSUPPORTED','UNVERIFIED'].includes(inspection.c2pa_status)?inspection.c2pa_status:'UNVERIFIED';
  const assetC2paStatus=c2pa==='UNSUPPORTED'?'UNVERIFIED':c2pa;
  const validInspection=inspection.integrity_status==='PASS'&&inspection.malware_status==='CLEAN'&&
    Number.isFinite(inspection.duration_seconds)&&inspection.duration_seconds>0&&inspection.duration_seconds<=Number(env.MEDIA_MAX_DURATION_SECONDS||3600)&&
    Number.isInteger(inspection.width)&&inspection.width>0&&Number.isInteger(inspection.height)&&inspection.height>0&&
    Number.isFinite(inspection.aspect_ratio??(inspection.width/inspection.height))&&
    (inspection.aspect_ratio??(inspection.width/inspection.height))>=Number(env.MEDIA_MIN_ASPECT_RATIO||0.25)&&
    (inspection.aspect_ratio??(inspection.width/inspection.height))<=Number(env.MEDIA_MAX_ASPECT_RATIO||4)&&
    ['VERIFIED','NOT_PRESENT','UNSUPPORTED'].includes(c2pa)&&
    (c2pa!=='VERIFIED'||/^[a-f0-9]{64}$/i.test(inspection.c2pa_manifest_hash||''));
  if(!validInspection||inspection.sha256!==sha||inspection.byte_length!==bytes.length||inspection.detected_media_type!==type){
    await env.MEDIA_BUCKET.delete(objectKey).catch(()=>{});
    return fail('MEDIA_INSPECTION_REJECTED',422,'Media inspection did not meet integrity, malware, metadata, or C2PA evidence requirements.');
  }
  const caseId=uuid();
  try {
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO media_assets(asset_id,owner_principal_id,r2_object_key,sha256,media_type,byte_length,moderation_status,c2pa_status,rights_status,duration_seconds,width,height)
        VALUES(?,?,?,?,?,?,'PENDING_REVIEW',?,'UNVERIFIED',?,?,?)`)
        .bind(assetId,session.owner_principal_id,objectKey,sha,type,bytes.length,assetC2paStatus,inspection.duration_seconds,inspection.width,inspection.height),
      env.DB.prepare(`INSERT INTO media_inspection_results(asset_id,detected_media_type,byte_length,sha256,integrity_status,malware_status,duration_seconds,width,height,aspect_ratio,c2pa_status,c2pa_manifest_hash,inspector_version)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(assetId,type,bytes.length,sha,inspection.integrity_status,inspection.malware_status,inspection.duration_seconds,inspection.width,inspection.height,inspection.aspect_ratio??(inspection.width/inspection.height),c2pa,inspection.c2pa_manifest_hash??null,String(inspection.inspector_version||'unknown')),
      env.DB.prepare(`INSERT INTO media_moderation_cases(case_id,asset_id,owner_principal_id,case_status,automated_safety_status,child_safety_status,rights_status)
        VALUES(?,?,?,'OPEN',?,?,'UNVERIFIED')`)
        .bind(caseId,assetId,session.owner_principal_id,['SAFE','REVIEW_REQUIRED','BLOCKED'].includes(moderation.status)?moderation.status:'UNVERIFIED',moderation.child_safety_status==='CLEAR'?'CLEAR':moderation.child_safety_status==='BLOCKED'?'BLOCKED':'UNVERIFIED'),
      env.DB.prepare("UPDATE media_upload_sessions SET status='CONSUMED',consumed_at=unixepoch() WHERE session_id=? AND status='OPEN'").bind(sessionId)
    ]);
  } catch {
    await env.MEDIA_BUCKET.delete(objectKey).catch(()=>{});
    return fail('ASSET_PERSISTENCE_FAILED',500,'Asset metadata could not be committed; quarantine object was removed.');
  }
  await audit(env,session.owner_principal_id,'MEDIA_QUARANTINED',assetId,'PENDING',{caseId,sha256:sha,c2paStatus:c2pa});
  return json({ok:true,asset_id:assetId,moderation_case_id:caseId,status:'PENDING_REVIEW',c2pa_status:c2pa,sha256:sha},201);
}
async function reviewQueue(request,env) {
  const who=await actor(request,env,'media:moderate');if(who.error)return who.error;
  const rows=await env.DB.prepare(`SELECT c.case_id,c.asset_id,c.case_status,c.automated_safety_status,c.child_safety_status,c.rights_status,c.created_at,
      i.detected_media_type,i.byte_length,i.duration_seconds,i.width,i.height,i.aspect_ratio,i.c2pa_status
    FROM media_moderation_cases c JOIN media_inspection_results i ON i.asset_id=c.asset_id
    WHERE c.case_status IN ('OPEN','IN_REVIEW','ESCALATED') ORDER BY c.created_at ASC LIMIT 100`).all();
  return json({ok:true,cases:rows.results??[]});
}
async function assetStatus(request,env,assetId) {
  const who=await actor(request,env,'media:upload');if(who.error)return who.error;
  const row=await env.DB.prepare(`SELECT a.asset_id,a.moderation_status,a.c2pa_status,a.rights_status,c.case_id,c.case_status,c.reviewer_reason_code,
      r.receipt_id,r.approval_policy_version,r.approved_at
    FROM media_assets a LEFT JOIN media_moderation_cases c ON c.asset_id=a.asset_id
    LEFT JOIN media_approval_receipts r ON r.asset_id=a.asset_id
    WHERE a.asset_id=? AND a.owner_principal_id=?`).bind(assetId,who.principalId).first();
  if(!row)return fail('ASSET_NOT_FOUND',404,'Asset was not found for this account.');
  return json({ok:true,...row});
}
async function decideCase(request,env,caseId) {
  const who=await actor(request,env,'media:moderate');if(who.error)return who.error;
  let body;try{body=await request.json();}catch{return fail('INVALID_JSON',400,'A JSON object is required.');}
  if(!['APPROVE','REJECT','ESCALATE'].includes(body.decision)||typeof body.reason_code!=='string'||!body.reason_code.trim())
    return fail('INVALID_REVIEW',400,'decision and reason_code are required.');
  if(body.decision==='APPROVE'&&body.rights_status!=='VERIFIED')return fail('RIGHTS_NOT_VERIFIED',409,'Human approval requires a verified rights decision.');
  const c=await env.DB.prepare(`SELECT c.*,a.asset_id,i.sha256,i.integrity_status,i.malware_status,i.duration_seconds,i.width,i.height,i.c2pa_status
    FROM media_moderation_cases c JOIN media_assets a ON a.asset_id=c.asset_id
    JOIN media_inspection_results i ON i.asset_id=a.asset_id WHERE c.case_id=?`).bind(caseId).first();
  if(!c)return fail('CASE_NOT_FOUND',404,'Moderation case was not found.');
  if(c.case_status!=='OPEN'&&c.case_status!=='IN_REVIEW')return fail('CASE_CLOSED',409,'Moderation case has already been decided.');
  if(body.decision==='APPROVE'&&(c.automated_safety_status!=='SAFE'||c.child_safety_status!=='CLEAR'||c.integrity_status!=='PASS'||c.malware_status!=='CLEAN'||!c.duration_seconds||!c.width||!c.height||['INVALID','UNVERIFIED'].includes(c.c2pa_status)))
    return fail('APPROVAL_GATES_UNMET',409,'Automated safety, integrity, malware, media metadata, and C2PA gates must pass before human approval.');
  const approved=body.decision==='APPROVE', rejected=body.decision==='REJECT';
  const receiptId=uuid(), receiptPayload={assetId:c.asset_id,caseId,reviewer:who.principalId,inspectionSha256:c.sha256,policy:POLICY_VERSION,decision:body.decision};
  const receiptHash=await digest(new TextEncoder().encode(JSON.stringify(receiptPayload)));
  const statements=[
    env.DB.prepare(`UPDATE media_moderation_cases SET case_status=?,rights_status=?,reviewer_principal_id=?,reviewer_reason_code=?,reviewer_notes=?,reviewed_at=unixepoch(),updated_at=unixepoch() WHERE case_id=? AND case_status IN ('OPEN','IN_REVIEW')`)
      .bind(approved?'APPROVED':rejected?'REJECTED':'ESCALATED',approved?'VERIFIED':body.rights_status==='REJECTED'?'REJECTED':'UNVERIFIED',who.principalId,body.reason_code,String(body.notes||'').slice(0,2000),caseId),
    env.DB.prepare(`INSERT INTO media_moderation_events(event_id,case_id,actor_principal_id,event_type,decision,reason_code,details_json)
      VALUES(?,?,?,'HUMAN_REVIEW',?,?,?)`).bind(uuid(),caseId,who.principalId,body.decision,body.reason_code,JSON.stringify({rightsStatus:body.rights_status||'UNVERIFIED'}))
  ];
  if(approved){
    statements.push(env.DB.prepare("UPDATE tv_submissions SET submission_status='APPROVED',approved_at=unixepoch(),approved_by=? WHERE asset_id=? AND submission_status='PENDING_REVIEW'").bind(who.principalId,c.asset_id));
    statements.push(env.DB.prepare("UPDATE community_hub_posts SET moderation_status='APPROVED',updated_at=unixepoch() WHERE submission_id=(SELECT submission_id FROM tv_submissions WHERE asset_id=?)").bind(c.asset_id));
    statements.push(env.DB.prepare(`INSERT INTO media_approval_receipts(receipt_id,asset_id,case_id,reviewer_principal_id,inspection_sha256,approval_policy_version,receipt_sha256)
      VALUES(?,?,?,?,?,?,?)`).bind(receiptId,c.asset_id,caseId,who.principalId,c.sha256,POLICY_VERSION,receiptHash));
    statements.push(env.DB.prepare("UPDATE media_assets SET moderation_status='APPROVED',rights_status='APPROVED',reviewed_at=unixepoch(),reviewed_by=? WHERE asset_id=? AND moderation_status='PENDING_REVIEW'").bind(who.principalId,c.asset_id));
  } else if(rejected) {
    statements.push(env.DB.prepare("UPDATE tv_submissions SET submission_status='REJECTED' WHERE asset_id=? AND submission_status='PENDING_REVIEW'").bind(c.asset_id));
    statements.push(env.DB.prepare("UPDATE community_hub_posts SET moderation_status='REJECTED',updated_at=unixepoch() WHERE submission_id=(SELECT submission_id FROM tv_submissions WHERE asset_id=?)").bind(c.asset_id));
    statements.push(env.DB.prepare("UPDATE media_assets SET moderation_status='REJECTED',rights_status=? WHERE asset_id=?").bind(body.rights_status==='REJECTED'?'REJECTED':'UNVERIFIED',c.asset_id));
  }
  try{await env.DB.batch(statements);}catch{return fail('REVIEW_COMMIT_FAILED',409,'Review could not be committed; approval was not issued.');}
  await audit(env,who.principalId,'MODERATION_'+body.decision,c.asset_id,approved?'APPROVE':rejected?'REJECT':'PENDING',{caseId,reasonCode:body.reason_code,receiptId:approved?receiptId:null});
  return json({ok:true,case_id:caseId,status:approved?'APPROVED':rejected?'REJECTED':'ESCALATED',approval_receipt_id:approved?receiptId:null,approval_policy_version:approved?POLICY_VERSION:null});
}
async function governanceAllowsMediaIntake(env) {
  if(!env.GOVERNANCE_GATE?.fetch)return false;
  try {
    const result=await env.GOVERNANCE_GATE.fetch('https://governance.internal/v1/authorize',{
      method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({resource:'lingo-media-intake',action:'staging-write',environment:'staging'})
    });
    if(!result.ok)return false;
    const state=await result.json();
    return state?.authorized===true&&state?.emergencyLock===false&&state?.environment==='staging';
  } catch { return false; }
}
export async function handleMediaIntake(request,env) {
  if(env.DEPLOYMENT_ENV!=='staging'||env.MEDIA_INTAKE_ENABLED!=='true'||env.EMERGENCY_LOCK!=='false')
    return fail('MEDIA_INTAKE_LOCKED',423,'Media intake is disabled or emergency-locked.');
  if(!(await governanceAllowsMediaIntake(env)))
    return fail('GOVERNANCE_LOCKED',423,'The authoritative governance service did not authorize staging media intake.');
  if(!env.DB)return fail('DATABASE_UNAVAILABLE',503,'Staging D1 is not configured.');
  const path=new URL(request.url).pathname;
  if(request.method==='POST'&&path==='/api/media-intake/sessions')return createSession(request,env);
  if(request.method==='GET'&&path==='/api/media-intake/review-queue')return reviewQueue(request,env);
  const uploadMatch=path.match(/^\/api\/media-intake\/sessions\/([0-9a-f-]{36})\/content$/i);
  if(request.method==='PUT'&&uploadMatch)return uploadContent(request,env,uploadMatch[1]);
  const assetMatch=path.match(/^\/api\/media-intake\/assets\/([0-9a-f-]{36})$/i);
  if(request.method==='GET'&&assetMatch)return assetStatus(request,env,assetMatch[1]);
  const reviewMatch=path.match(/^\/api\/media-intake\/cases\/([0-9a-f-]{36})\/decision$/i);
  if(request.method==='POST'&&reviewMatch)return decideCase(request,env,reviewMatch[1]);
  return null;
}
