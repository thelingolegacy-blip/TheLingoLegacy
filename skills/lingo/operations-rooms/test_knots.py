import json,pathlib,shutil,tempfile,unittest
import knots,rooms
class KnotTests(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.addCleanup(self.t.cleanup);self.root=pathlib.Path(self.t.name)/'rooms';shutil.copytree(knots.ROOT,self.root)
 def edit(self,fn):
  p=self.root/'knot-registry.json';d=rooms.load(p);fn(d);p.write_text(json.dumps(d))
 def edge(self,typ):
  return next(x for x in knots.validate(self.root)['knots'] if x['type']==typ)
 def record(self,room_id,**kw):
  d=rooms.load(self.root/'record-template.json');d.update(record_id='TEST-01',room_id=room_id,record_type='synthetic',work_item_id='TEST-WORK',recorded_at_utc='2026-12-31T09:32:00Z',owner_role='test',next_action='check',candidate_sha='a'*40,environment='synthetic',source_refs=['synthetic-source'],evidence_refs=['synthetic-evidence']);d.update(kw);p=self.root/'record.json';p.write_text(json.dumps(d));return p
 def test_connected_graph(self):
  k=knots.validate(self.root);self.assertEqual(len(k['nodes']),15);self.assertEqual(len(k['knots']),37)
 def test_unknown_node(self):
  self.edit(lambda d:d['nodes'].pop())
  with self.assertRaises(ValueError):knots.validate(self.root)
 def test_missing_critical_edge(self):
  self.edit(lambda d:d.update(knots=[x for x in d['knots'] if x['type']!='protected-release-request']))
  with self.assertRaises(ValueError):knots.validate(self.root)
 def test_no_auto_deployment(self):
  self.edit(lambda d:d.update(external_execution_allowed=True))
  with self.assertRaises(ValueError):knots.validate(self.root)
 def test_protected_edge_cannot_downgrade(self):
  self.edit(lambda d:next(x for x in d['knots'] if x['type']=='protected-release-request').update(mode='PREPARE_ONLY'))
  with self.assertRaises(ValueError):knots.validate(self.root)
 def test_protected_target_no_bypass(self):
  self.edit(lambda d:d['knots'].append({'id':'BAD','type':'bypass','from':'LL-ROOM-05','to':'LL-ROOM-02','mode':'PREPARE_ONLY','automatic_execution':False}))
  with self.assertRaises(ValueError):knots.validate(self.root)
 def test_regular_handoff_preserves_identity(self):
  e=self.edge('unresolved-work-items');r=knots.prepare(e['id'],self.record('LL-ROOM-05'),self.root)
  self.assertEqual(r['work_item_id'],'TEST-WORK');self.assertEqual(r['candidate_sha'],'a'*40);self.assertEqual(r['disposition'],'PLAN_ONLY');self.assertFalse(r['external_execution']);self.assertFalse(r['assertion_is_verified'])
 def test_protected_handoff_always_blocked(self):
  e=self.edge('protected-release-request');r=knots.prepare(e['id'],self.record('LL-ROOM-01',asserted_result='AUTHORIZED',human_authorization_ref='synthetic-auth',independent_review_ref='synthetic-review'),self.root)
  self.assertEqual(r['disposition'],'BLOCKED_PROTECTED_EXTERNAL');self.assertFalse(r['external_execution'])
 def test_wrong_origin_rejected(self):
  e=self.edge('unresolved-work-items')
  with self.assertRaises(ValueError):knots.prepare(e['id'],self.record('LL-ROOM-01'),self.root)
 def test_disconnected_node_rejected(self):
  self.edit(lambda d:d.update(knots=[x for x in d['knots'] if x['from']!='LL-SYS-SCHEDULE']))
  with self.assertRaises(ValueError):knots.validate(self.root)
 def test_system_origin_not_local(self):
  e=self.edge('scheduled-context-refresh-request')
  with self.assertRaises(ValueError):knots.prepare(e['id'],self.record('LL-ROOM-05'),self.root)
if __name__=='__main__':unittest.main()
