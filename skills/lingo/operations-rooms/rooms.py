#!/usr/bin/env python3
"""Local room register utility. Never connects to or authorizes any live system."""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import re
import sys
import tempfile

ROOT=Path(__file__).resolve().parent
ROOMS=('production','deployment','verification','evidence-room','records-room','cameras-recording-room','train-pipeline-station','sewage','electricity')
STATUSES={'NOT_RUN','UNKNOWN','UNVERIFIED','BLOCKED','FAIL','PASS','ACCEPTED','AUTHORIZED','PROMOTED'}
CONSTRAINTS={'additional_spend_usd':0,'production_posture':'PROTECTED_HOLD','two_site_lock':True,'human_authorization_required':True,'independent_review_required':True,'automatic_deploy':False,'automatic_recording':False,'automatic_deletion':False}
CHAIN=['SOURCE','EXECUTION','EVIDENCE','INDEPENDENT_VERIFICATION','ACCEPTANCE','AUTHORIZATION','PROMOTION']
FIELDS={'record_id','room_id','record_type','work_item_id','recorded_at_utc','owner_role','candidate_sha','environment','source_refs','asserted_result','independent_review_ref','human_authorization_ref','evidence_refs','next_action','sensitivity','supersedes'}

def load(path):
    return json.loads(path.read_text(encoding='utf-8'))

def require(condition,message):
    if not condition:
        raise ValueError(message)

def nonempty(s):
    return isinstance(s,str) and bool(s.strip())

def record_valid(rec, room):
    require(isinstance(rec,dict) and set(rec)==FIELDS,'record must contain exactly the template fields')
    for key in ('record_id','work_item_id','record_type','recorded_at_utc','owner_role','next_action'):
        require(nonempty(rec[key]),f'missing {key}')
    for key in ('record_id','work_item_id'):
        require(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9._-]{0,79}',rec[key]) is not None, f'invalid {key}')
    require(rec['room_id']==room['id'],'room ID does not match destination')
    time=dt.datetime.fromisoformat(rec['recorded_at_utc'].replace('Z','+00:00'))
    require(time.utcoffset()==dt.timedelta(0),'timestamp must be UTC')
    for key in ('source_refs','evidence_refs'):
        require(isinstance(rec[key],list) and all(nonempty(x) for x in rec[key]),f'invalid {key}')
    for key in ('candidate_sha','environment','independent_review_ref','human_authorization_ref','supersedes'):
        require(rec[key] is None or nonempty(rec[key]),f'invalid {key}')
    if rec['candidate_sha'] is not None:
        require(re.fullmatch(r'[0-9a-f]{40}',rec['candidate_sha']) is not None,'candidate SHA must be full lowercase commit SHA')
    require(rec['sensitivity'] in {'INTERNAL','REDACTED','RESTRICTED_REFERENCE'},'invalid sensitivity; do not store raw restricted contents')
    require(rec['asserted_result'] in STATUSES,'invalid result vocabulary')
    if rec['asserted_result'] in {'PASS','ACCEPTED','AUTHORIZED','PROMOTED'}:
        require(rec['source_refs'] and rec['evidence_refs'],'positive assertion needs source and evidence references')
        require(nonempty(rec['independent_review_ref']),'positive assertion needs independent review reference')
    if rec['asserted_result'] in {'AUTHORIZED','PROMOTED'}:
        require(nonempty(rec['human_authorization_ref']),'authorization/promotion assertion needs human authorization reference')
    return rec

def validate(root=ROOT):
    reg=load(root/'room-registry.json')
    require(reg['status']=='DEFINED_NOT_INSTALLED','this local candidate may not claim runtime installation')
    require(reg['constraints']==CONSTRAINTS,'protected constraints modified')
    require(reg['delivery_chain']==CHAIN,'delivery chain modified')
    require(reg['portfolio_order']==['Identity Pilot','THE LINGO LEGACY Web','LINGO Enterprise'],'portfolio order modified')
    require([r['slug'] for r in reg['rooms']]==list(ROOMS),'missing, duplicate, or reordered room')
    require(len({r['id'] for r in reg['rooms']})==len(ROOMS),'duplicate room ID')
    catalog=set(load(root/'existing-skill-references.json'))
    all_ids=set()
    for i,r in enumerate(reg['rooms'],1):
        require(r['id']==f'LL-ROOM-{i:02}','unexpected room ID')
        require(r['status']=='DEFINED_NOT_INSTALLED','room may not claim installation')
        require(r['existing_skills'] and set(r['existing_skills'])<=catalog,'unknown bundled skill reference')
        require(r['register']==f"rooms/{r['slug']}/register.json",'invalid register path')
        require((root/'rooms'/r['slug']/'README.md').is_file(),'missing room runbook')
        recs=load(root/r['register'])
        require(isinstance(recs,list),'register is not a list')
        for rec in recs:
            record_valid(rec,r)
            require(rec['record_id'] not in all_ids,'duplicate record ID')
            all_ids.add(rec['record_id'])
    return reg

def capture(path,root=ROOT):
    # This tool is for one local operator at a time. Source references are not fetched or authenticated.
    reg=validate(root)
    rec=load(path)
    require(isinstance(rec,dict),'record must be an object')
    if not rec.get('recorded_at_utc'):
        rec['recorded_at_utc']=dt.datetime.now(dt.timezone.utc).isoformat()
    matching=[r for r in reg['rooms'] if r['id']==rec.get('room_id')]
    require(len(matching)==1,'unknown room ID')
    room=matching[0]; record_valid(rec,room)
    for item in reg['rooms']:
        require(all(x['record_id']!=rec['record_id'] for x in load(root/item['register'])),'duplicate record ID')
    target=root/room['register']; records=load(target)
    records.append(rec)
    fd,temp=tempfile.mkstemp(dir=target.parent,prefix='.register-',suffix='.json')
    try:
        with os.fdopen(fd,'w',encoding='utf-8') as handle:
            json.dump(records,handle,indent=2); handle.write('\n')
        os.replace(temp,target)
    finally:
        if os.path.exists(temp): os.unlink(temp)
    return rec['record_id']

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest='command',required=True)
    sub.add_parser('validate')
    sub.add_parser('status')
    c=sub.add_parser('capture'); c.add_argument('file',type=Path)
    a=p.parse_args()
    try:
        if a.command=='capture':
            print(f"Captured LOCAL ASSERTION {capture(a.file)}. No external verification or authorization performed.")
        elif a.command=='validate':
            reg=validate()
            print(f"PASS: local structural validation ({len(reg['rooms'])} rooms); no production gate evaluated.")
        else:
            reg=validate()
            for r in reg['rooms']:
                records=load(ROOT/r['register'])
                print(f"{r['id']} | {r['name']} | {r['status']} | {len(records)} local assertion(s)")
            print("Production gate status: NOT EVALUATED. Candidate preserves PROTECTED_HOLD.")
    except (ValueError,KeyError,TypeError,OSError) as error:
        print(f"BLOCKED: {error}",file=sys.stderr)
        return 2
    return 0
if __name__=='__main__':
    sys.exit(main())
