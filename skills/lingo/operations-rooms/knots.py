#!/usr/bin/env python3
"""Read-only SPIDI-LINGO KNOTS graph and handoff planning utility."""
import argparse
from pathlib import Path
import json
import sys
import rooms

ROOT=Path(__file__).resolve().parent
MODE={'PREPARE_ONLY','REFERENCE_ONLY','PROTECTED_EXTERNAL_ONLY'}
PROTECTED={'execution-request','independent-acceptance-reference','protected-release-request','authorized-capture-reference','device-acceptance-capture-request','reviewed-quarantine-disposition'}
SYSTEMS={'LL-SYS-RECALL','LL-SYS-WARP','LL-SYS-FORGE','LL-SYS-TRACE','LL-SYS-RAZOR','LL-SYS-SCHEDULE'}
CONTRACT=['work_item_id','source_record_id','candidate_sha','environment','source_refs','evidence_refs','sensitivity']
# The required edges pin the identity and perimeter of critical transitions.
PROTECTED_ENDPOINTS={
 'execution-request':('LL-ROOM-07','LL-SYS-FORGE'),
 'independent-acceptance-reference':('LL-ROOM-03','LL-ROOM-01'),
 'protected-release-request':('LL-ROOM-01','LL-ROOM-02'),
 'authorized-capture-reference':('LL-ROOM-06','LL-ROOM-04'),
 'device-acceptance-capture-request':('LL-ROOM-03','LL-ROOM-06'),
 'reviewed-quarantine-disposition':('LL-SYS-RAZOR','LL-ROOM-08'),
}
def reachable(start,edges,reverse=False):
    seen={start}; frontier=[start]
    while frontier:
        a=frontier.pop()
        for e in edges:
            x,y=(e['to'],e['from']) if reverse else (e['from'],e['to'])
            if x==a and y not in seen:seen.add(y);frontier.append(y)
    return seen

def validate(root=ROOT):
    rm=rooms.validate(root)
    k=rooms.load(root/'knot-registry.json'); req=rooms.require
    req(k['mode']=='SOURCE_ROUTING_ONLY' and k['runtime_status']=='NOT_INSTALLED' and k['production_posture']=='PROTECTED_HOLD' and k['external_execution_allowed'] is False,'protected runtime/authority drift')
    req(k['work_item_contract']==CONTRACT,'shared work-item contract drift')
    room_ids={r['id'] for r in rm['rooms']}
    nodes=k['nodes']; ids={n['id'] for n in nodes}
    req(ids==room_ids|SYSTEMS and len(nodes)==len(ids),'missing, duplicate, or unknown nodes')
    req(all(n['kind']==('ROOM' if n['id'] in room_ids else 'EXISTING_SYSTEM_REFERENCE') for n in nodes),'node kind drift')
    e=k['knots'];req(len(e)==len({x['id'] for x in e})==len({x['type'] for x in e}),'duplicate knot identity or type')
    for x in e:
        req(x['from'] in ids and x['to'] in ids and x['from']!=x['to'],'invalid endpoints')
        req(x['mode'] in MODE and x['automatic_execution'] is False,'unsafe knot execution mode')
        if x['type'] in PROTECTED:
            req(x['mode']=='PROTECTED_EXTERNAL_ONLY' and (x['from'],x['to'])==PROTECTED_ENDPOINTS[x['type']],'protected knot drift')
        # Never allow an additional direct edge into deployment, Forge execution, or recording that could imply permission.
        if x['to']=='LL-ROOM-02' or (x['to']=='LL-SYS-FORGE') or (x['to']=='LL-ROOM-06' and x['from']!='LL-SYS-RAZOR'):
            req(x['mode']=='PROTECTED_EXTERNAL_ONLY','protected target must use external-only knot')
    req(PROTECTED<={x['type'] for x in e},'missing required protected knot')
    req(reachable('LL-SYS-RECALL',e)==ids and reachable('LL-SYS-RECALL',e,True)==ids,'graph must connect all nodes both from and back to Recall')
    return k

def prepare(knot_id,path,root=ROOT):
    k=validate(root); reg=rooms.load(root/'room-registry.json')
    edges=[x for x in k['knots'] if x['id']==knot_id];rooms.require(len(edges)==1,'unknown knot')
    e=edges[0]; src=[x for x in reg['rooms'] if x['id']==e['from']]
    rooms.require(len(src)==1,'external-system-origin handoffs must be prepared through their authorized source, not this local utility')
    rec=rooms.record_valid(rooms.load(path),src[0])
    # Positive assertions remain asserted; no external evidence/authorization is authenticated here.
    return {'knot_id':knot_id,'from':e['from'],'to':e['to'],'type':e['type'],
     'disposition':'BLOCKED_PROTECTED_EXTERNAL' if e['mode']=='PROTECTED_EXTERNAL_ONLY' else 'PLAN_ONLY',
     'external_execution':False,'assertion_is_verified':False,
     'work_item_id':rec['work_item_id'],'source_record_id':rec['record_id'],'candidate_sha':rec['candidate_sha'],
     'environment':rec['environment'],'source_refs':rec['source_refs'],'evidence_refs':rec['evidence_refs'],'sensitivity':rec['sensitivity']}

def main():
 p=argparse.ArgumentParser(description=__doc__);s=p.add_subparsers(dest='command',required=True)
 s.add_parser('validate');s.add_parser('map'); q=s.add_parser('prepare');q.add_argument('knot_id');q.add_argument('record',type=Path)
 a=p.parse_args()
 try:
  k=validate()
  if a.command=='validate':print(f"PASS: {len(k['nodes'])} connected nodes, {len(k['knots'])} typed knots; protected runtime NOT_INSTALLED.")
  elif a.command=='map':
   for e in k['knots']:print(f"{e['id']} | {e['from']} -> {e['to']} | {e['type']} | {e['mode']}")
  else:print(json.dumps(prepare(a.knot_id,a.record),indent=2))
 except (ValueError,KeyError,TypeError,OSError) as exc:
  print(f"BLOCKED: {exc}",file=sys.stderr);return 2
 return 0
if __name__=='__main__':sys.exit(main())
