import json, pathlib, shutil, tempfile, unittest
import rooms

class RoomTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=pathlib.Path(self.temp.name)/'rooms'
        shutil.copytree(rooms.ROOT,self.root)
        self.reg=self.root/'room-registry.json'
    def edit_registry(self,fn):
        obj=rooms.load(self.reg); fn(obj); self.reg.write_text(json.dumps(obj))
    def test_valid_package(self):
        self.assertEqual(len(rooms.validate(self.root)['rooms']),9)
    def test_missing_room(self):
        self.edit_registry(lambda x:x['rooms'].pop())
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def test_duplicate_room(self):
        self.edit_registry(lambda x:x['rooms'].__setitem__(3,x['rooms'][0]))
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def test_hold_is_protected(self):
        self.edit_registry(lambda x:x['constraints'].__setitem__('production_posture','LIVE'))
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def test_recording_disabled(self):
        self.edit_registry(lambda x:x['constraints'].__setitem__('automatic_recording',True))
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def test_unapproved_deletion_disabled(self):
        self.edit_registry(lambda x:x['constraints'].__setitem__('automatic_deletion',True))
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def test_unknown_skill(self):
        self.edit_registry(lambda x:x['rooms'][0]['existing_skills'].append('nonexistent'))
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def test_invalid_register_path(self):
        self.edit_registry(lambda x:x['rooms'][0].__setitem__('register','../../outside.json'))
        with self.assertRaises(ValueError): rooms.validate(self.root)
    def draft(self,**kwargs):
        rec=rooms.load(self.root/'record-template.json')
        rec.update(record_id='TEST-DRAFT',room_id='LL-ROOM-04',record_type='synthetic test',work_item_id='TEST-WORK',recorded_at_utc='2026-12-31T09:30:00Z',owner_role='test owner',next_action='check source')
        rec.update(kwargs)
        path=self.root/'draft.json'; path.write_text(json.dumps(rec)); return path
    def test_capture_local_assertion(self):
        path=self.draft()
        self.assertEqual(rooms.capture(path,self.root),'TEST-DRAFT')
        self.assertEqual(len(rooms.load(self.root/'rooms/evidence-room/register.json')),1)
        rooms.validate(self.root)
    def test_duplicate_record(self):
        path=self.draft(); rooms.capture(path,self.root)
        with self.assertRaises(ValueError): rooms.capture(path,self.root)
    def test_pass_missing_evidence_is_rejected(self):
        path=self.draft(asserted_result='PASS')
        with self.assertRaises(ValueError): rooms.capture(path,self.root)
    def test_promotion_missing_human_auth_is_rejected(self):
        path=self.draft(asserted_result='PROMOTED',source_refs=['synthetic source'],evidence_refs=['synthetic evidence'],independent_review_ref='synthetic review')
        with self.assertRaises(ValueError): rooms.capture(path,self.root)
    def test_unrecognized_room(self):
        path=self.draft(room_id='LL-ROOM-99')
        with self.assertRaises(ValueError): rooms.capture(path,self.root)
    def test_capture_no_raw_secret_field(self):
        path=self.draft(secret='synthetic-not-a-secret')
        with self.assertRaises(ValueError): rooms.capture(path,self.root)
if __name__=='__main__': unittest.main()
