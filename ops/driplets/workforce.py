#!/usr/bin/env python3
"""Read-only source-evidence dispatcher for THE LIQUIDATORS.

Runs bounded local source checks against an explicitly captured Git snapshot.
No subprocesses, network, credentials, external jobs, production changes,
runtime admission, autonomous agent privileges, or independent acceptance.
The manifest is provider readback metadata, not a signed forge attestation.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import stat
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from workstations import PRIMARY, PROFILES

REPO = "thelingolegacy-blip/TheLingoLegacy"
SHARDING_SOURCE = "83e82a2c7668b2c01e441a977e3cf18696f94330"
LEGACY_NAMES = ("Leona", "Lindsay", "London", "Dusse")
WORKERS = (
    "LIQ-INTAKE", "LIQ-SCOUT", "LIQ-ARCH", "LIQ-UI", "LIQ-API",
    "LIQ-DATA", "LIQ-TEST", "LIQ-SEC", "LIQ-INTEGRATE", "LIQ-ACCESS",
    "LIQ-EVIDENCE", "LIQ-COST", "LIQ-DOCS", "LIQ-RELEASE-GUARD",
)
# The source paths are allowlisted; the snapshot names are derived from fixed task IDs.
# This is a read-only initial queue, adapted from closed/unmerged PR #820.
TASKS = (
    ("A","LIQ-ARCH","Q1","docs/lingocloud/driplets/architecture.md","DRIPCORE","Architecture source"),
    ("B","LIQ-TEST","Q4","scripts/validate-lingoforge-ci.mjs","evidenceSchema","Forge validation duplicate declaration scan"),
    ("C","LIQ-RELEASE-GUARD","Q0","docs/security/PUBLIC-REPO-G02-EXECUTION-HOLD.md","SECURITY DISABLED","Public runner containment"),
    ("D","LIQ-DATA","Q3","docs/master-program/PORTFOLIO-DOMAIN-MASTER-PLAN-PACKETS.md","Planning baseline","Data plan source"),
    ("E","LIQ-INTAKE","Q1","docs/sentinel/runtime-registry-template.yaml","template-no-live-runtime-claims","ELIZA/agent registry boundary"),
    ("F","LIQ-SCOUT","Q1","ops/g02/runner-control.sh","Default operation is read-only","Runner controller source"),
    ("G","LIQ-EVIDENCE","Q5","docs/G02-ACCEPTANCE-CONTRACT.md","SOURCE → EXECUTION → EVIDENCE","Gate acceptance contract"),
    ("H","LIQ-INTEGRATE","Q3","wrangler.jsonc","workers_dev","Edge configuration source"),
    ("I","LIQ-SEC","Q0","docs/lingo-safety-core.md","secure authentication","Identity safety contract"),
    ("J","LIQ-TEST","Q4","docs/sentinel/acceptance-test-matrix.yaml","normative-test-plan-not-execution-record","Queue/test contract"),
    ("K","LIQ-DOCS","Q5","lingoassister/skills/README.md","DEFINED / NOT YET RUNTIME-ADMITTED","Knowledge/skills governance"),
    ("L","LIQ-DATA","Q3","docs/LINGO-CLOUDFLARE-COMMAND-CENTER-IMPLEMENTATION.md","NOT DEPLOYED","Storage/edge staging boundary"),
    ("M","LIQ-EVIDENCE","Q5","docs/sentinel/implementation-plan.md","runtime execution and acceptance pending","Monitoring plan"),
    ("N","LIQ-API","Q3","packages/lingo-cli/src/commands.ts","Runtime connection: NOT VERIFIED","Command adapter boundary"),
    ("O","LIQ-COST","Q6","docs/PRODUCTION-OPERATIONS-HANDBOOK.md","production remains protected","Operations/capacity baseline"),
    ("P","LIQ-INTAKE","Q1","docs/governance/LINGO-MASTER-A-Z-ENTERPRISE-COMPLETION-REGISTER.md","not an execution certificate","Portfolio scope baseline"),
    ("Q","LIQ-TEST","Q4","packages/lingo-cli/test/cli.test.mjs","node:test","Test-suite existence"),
    ("R","LIQ-RELEASE-GUARD","Q0","docs/RELEASE-AND-CREATIVE-EVIDENCE-POLICY.md","Fail closed","Release authorization policy"),
    ("S","LIQ-SEC","Q0","docs/lingocloud/driplets/security-policy.md","Default deny inbound","DRIPSHIELD policy"),
    ("T","LIQ-DOCS","Q5","lingoassister/skills/README.md","DEFINED / NOT YET RUNTIME-ADMITTED","Training/admission contract"),
    ("U","LIQ-UI","Q2","index.html","name=\"viewport\"","Responsive UI metadata"),
    ("V","LIQ-ACCESS","Q2","studio/media-manifest.json","SOURCE_CONTRACT","Media catalog boundary"),
    ("W","LIQ-ACCESS","Q2","docs/mobile/BUILD_READINESS.md","preview-only; not release-ready","Native platform boundary"),
    ("X","LIQ-API","Q3","worker.js","BILLING_DISABLED","Disabled checkout source"),
    ("Y","LIQ-COST","Q6","docs/loyalty-lane-mobile-rollout.md","internal preview only","Commerce planning boundary"),
    ("Z","LIQ-EVIDENCE","Q5","docs/g02/evidence-and-acceptance-design.md","not yet executed or accepted","Independent verification design"),
    ("V-SONIC","LIQ-INTEGRATE","Q2","studio/MEDIA_RUNTIME_GUIDE.md","Audio starts muted","SONIC media runtime contract"),
)
MAX_FILE = 2 * 1024 * 1024

def need(ok, msg):
    if not ok:
        raise ValueError(msg)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def station(task_id):
    return "sonic" if task_id == "V-SONIC" else PRIMARY[task_id]

def task_plan():
    result = [{"id": i, "station": station(i), "specialist": w, "queue": q,
               "path": p, "marker": m, "check": n} for i,w,q,p,m,n in TASKS]
    need(set(x["specialist"] for x in result) == set(WORKERS), "specialist coverage incomplete")
    need(set(x["station"] for x in result) == {p[2] for p in PROFILES}, "department coverage incomplete")
    need({x["id"] for x in result} == set(PRIMARY) | {"V-SONIC"}, "A-Z coverage incomplete")
    return sorted(result, key=lambda x:(x["queue"], x["id"]))

def safe_file(path):
    need(not any(x.is_symlink() for x in (path, *path.parents)), "symlink forbidden")
    fd = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0))
    with os.fdopen(fd, "rb") as f:
        s = os.fstat(f.fileno())
        need(stat.S_ISREG(s.st_mode) and s.st_size <= MAX_FILE, "not a bounded regular file")
        b = f.read(MAX_FILE+1)
        need(len(b) <= MAX_FILE, "source exceeds size limit")
        return b

def effective_manifest(snapshot, expected_sha):
    need(re.fullmatch(r"[0-9a-f]{40}", expected_sha) is not None, "full exact SHA required")
    need(snapshot.is_absolute() and ".." not in snapshot.parts and snapshot.is_dir(), "absolute snapshot required")
    m = json.loads(safe_file(snapshot/"manifest.json"))
    need(m.get("repository") == REPO and m.get("source_sha") == expected_sha, "snapshot identity mismatch")
    need(m.get("capture_method") == "GitHub file readback at exact ref", "unexpected capture method")
    entries = m.get("files", [])
    expected = {x["id"]:x["path"] for x in task_plan()}
    need(isinstance(entries, list) and len(entries) == len(expected), "incomplete snapshot manifest")
    indexed = {}
    for row in entries:
        i = row.get("id")
        need(i in expected and i not in indexed and row.get("path") == expected[i], "untrusted/duplicate manifest path")
        need(re.fullmatch(r"[0-9a-f]{40}", row.get("blob_sha") or "") is not None, "invalid blob hash")
        indexed[i] = row
    return indexed

def run(snapshot, expected_sha):
    indexed = effective_manifest(snapshot, expected_sha)
    jobs = []
    for seq,t in enumerate(task_plan(), 1):
        row = {k:v for k,v in t.items() if k != "marker"}
        row.update({"sequence":seq, "state":"BLOCKED", "source_sha":expected_sha,
                    "blob_verified":False, "runtime_admission":False,
                    "independent_acceptance":False, "production_authorization":False})
        try:
            b = safe_file(snapshot/(t["id"]+".txt"))
            actual = git_blob(b)
            need(actual == indexed[t["id"]]["blob_sha"], "Git blob hash mismatch")
            row.update({"blob_verified":True,"blob_sha":actual,"sha256":digest(b),"bytes":len(b)})
            text = b.decode("utf-8")
            need(t["marker"].casefold() in text.casefold(), "required source marker absent")
            row["state"] = "SOURCE_CHECK_PASS"
            row["finding"] = "Expected source marker present; no runtime claim"
            if t["id"] == "B":
                declarations = len(re.findall(r"\b(?:const|let|var)\s+evidenceSchema\b", text))
                if declarations > 1:
                    row["state"] = "DEFECT"
                    row["finding"] = f"{declarations} evidenceSchema declarations; parse/repair required"
            elif t["id"] == "H" and '"d1_databases"' not in text:
                row["finding"] = "D1 binding declaration absent in inspected configuration; reconcile provider separately"
            elif t["id"] == "N":
                row["finding"] = "CLI explicitly reports runtime connection NOT VERIFIED"
            elif t["id"] == "X":
                row["finding"] = "BILLING_DISABLED source present; payment runtime not probed"
        except (OSError, UnicodeError, ValueError) as exc:
            row["finding"] = str(exc)
        jobs.append(row)
    counts = {s:sum(x["state"]==s for x in jobs) for s in ("SOURCE_CHECK_PASS","DEFECT","BLOCKED")}
    return {
        "created_at":datetime.now(timezone.utc).isoformat(),
        "repository": REPO, "source_sha":expected_sha,
        "environment":"LOCAL_READ_ONLY", "dispatcher":"ELIZA_ROLE_SIMULATION",
        "specialist_roles_used":len({x["specialist"] for x in jobs}),
        "department_profiles_used":len({x["station"] for x in jobs}),
        "work_orders_executed":len(jobs), "blob_readbacks_verified":sum(x["blob_verified"] for x in jobs),
        "counts":counts, "jobs":jobs,
        "provider_workers_admitted":0, "production":"PROTECTED HOLD", "g02":"BLOCKED",
        "additional_spend_usd":0,
        "named_legacy_roles": [{"name":n,"status":"PRESERVED_UNASSIGNED_RUNTIME_UNVERIFIED"} for n in LEGACY_NAMES],
        "independent_acceptance":False, "release_authorized":False,
    }

def write_receipt(path, receipt):
    need(path.is_absolute() and ".." not in path.parts, "absolute receipt path required")
    need(not any(x.is_symlink() for x in (path, *path.parents)), "symlink forbidden")
    fd = os.open(path, os.O_CREAT|os.O_EXCL|os.O_WRONLY|getattr(os,"O_NOFOLLOW",0),0o600)
    with os.fdopen(fd,"wb") as f:
        f.write((json.dumps(receipt,indent=2,sort_keys=True)+"\n").encode())

class Tests(unittest.TestCase):
    def setUp(self):
        self.ctx=tempfile.TemporaryDirectory()
        self.dir=Path(self.ctx.name)
        self.sha="a"*40
        self.rows=[]
        for t in task_plan():
            data=t["marker"].encode()
            (self.dir/(t["id"]+".txt")).write_bytes(data)
            self.rows.append({"id":t["id"],"path":t["path"],"blob_sha":git_blob(data)})
        self.manifest={"repository":REPO,"source_sha":self.sha,"capture_method":"GitHub file readback at exact ref","files":self.rows}
        self.save_manifest()
    def tearDown(self):
        self.ctx.cleanup()
    def save_manifest(self):
        (self.dir/"manifest.json").write_text(json.dumps(self.manifest))
    def update(self,i,data):
        (self.dir/(i+".txt")).write_bytes(data)
        next(x for x in self.rows if x["id"]==i)["blob_sha"]=git_blob(data)
        self.save_manifest()
    def test_01_all(self):
        r=run(self.dir,self.sha)
        self.assertEqual(r["counts"]["SOURCE_CHECK_PASS"],27)
        self.assertEqual(r["department_profiles_used"],9)
        self.assertEqual(r["specialist_roles_used"],14)
        self.assertEqual(r["provider_workers_admitted"],0)
    def test_02_bad_commit(self):
        with self.assertRaises(ValueError): run(self.dir,"b"*40)
    def test_03_tampered_blob(self):
        (self.dir/"A.txt").write_text("tamper")
        self.assertEqual(run(self.dir,self.sha)["counts"]["BLOCKED"],1)
    def test_04_missing_blob(self):
        (self.dir/"A.txt").unlink()
        self.assertEqual(run(self.dir,self.sha)["counts"]["BLOCKED"],1)
    def test_05_missing_marker(self):
        self.update("A",b"valid hash; wrong source")
        self.assertEqual(run(self.dir,self.sha)["counts"]["BLOCKED"],1)
    def test_06_duplicate_declaration(self):
        self.update("B",b"const evidenceSchema=1; const evidenceSchema=2;")
        self.assertEqual(run(self.dir,self.sha)["counts"]["DEFECT"],1)
    def test_07_path_injection(self):
        self.rows[0]["path"]="../../etc/passwd";self.save_manifest()
        with self.assertRaises(ValueError): run(self.dir,self.sha)
    def test_08_duplicate_manifest(self):
        self.rows[1]=self.rows[0].copy();self.save_manifest()
        with self.assertRaises(ValueError): run(self.dir,self.sha)
    def test_09_symlink(self):
        (self.dir/"A.txt").unlink();(self.dir/"A.txt").symlink_to(self.dir/"B.txt")
        self.assertEqual(run(self.dir,self.sha)["counts"]["BLOCKED"],1)
    def test_10_no_overwrite(self):
        p=self.dir/"report.json";r=run(self.dir,self.sha);write_receipt(p,r)
        with self.assertRaises(OSError): write_receipt(p,r)
        self.assertEqual(stat.S_IMODE(p.stat().st_mode),0o600)
    def test_11_no_release(self):
        r=run(self.dir,self.sha)
        self.assertEqual((r["production"],r["g02"]),("PROTECTED HOLD","BLOCKED"))
        self.assertFalse(r["release_authorized"])
        self.assertTrue(all(not x["runtime_admission"] for x in r["jobs"]))
    def test_12_queue_order(self):
        q=[x["queue"] for x in task_plan()]
        self.assertEqual(q,sorted(q))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command",choices=("plan","run","self-test"))
    parser.add_argument("--snapshot",type=Path)
    parser.add_argument("--sha")
    parser.add_argument("--receipt",type=Path)
    a=parser.parse_args()
    if a.command=="self-test":
        return 0 if unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Tests)).wasSuccessful() else 1
    if a.command=="plan":
        print(json.dumps(task_plan(),indent=2));return 0
    try:
        need(a.snapshot is not None and a.sha and a.receipt is not None,"snapshot, exact sha and new receipt required")
        r=run(a.snapshot,a.sha);write_receipt(a.receipt,r)
        print(json.dumps({k:v for k,v in r.items() if k not in ("jobs","named_legacy_roles")},indent=2))
        return 1 if r["counts"]["DEFECT"] or r["counts"]["BLOCKED"] else 0
    except (ValueError,OSError,KeyError,TypeError) as exc:
        print(f"BLOCKED: {exc}",file=sys.stderr);return 2

if __name__=="__main__":
    raise SystemExit(main())
