#!/usr/bin/env python3
"""Offline Liquidators workstation planner and initializer; no host admission.

Only creates private local planning folders and metadata. No providers, network,
secrets, accounts, agents, CI dispatch, or production changes. Permissions do
not isolate different roles sharing the same OS identity. Deploying roles
requires distinct admitted runtimes and identities. Never run on a privileged
runner with other departments' actual workloads or credentials.
"""
from __future__ import annotations

import argparse
import json
import os
import stat
import sys
import tempfile
import unittest
from pathlib import Path

ROOT_REGISTRY = Path(__file__).resolve().parents[2] / "docs/lingocloud/driplets/registry.json"
# A-Z codes are from docs/governance/LINGO-MASTER-A-Z-ENTERPRISE-COMPLETION-REGISTER.md.
# Assignment is a proposed operating mapping, not a claim of deployed services.
PROFILES = (
    ("001", "FORGE DRIPLET", "forge", "BCFJQTW", "Engineering, build, CI/CD, orchestration, QA, web/mobile/device build coordination", "G02", "Dedicated build-only runtime; private trust boundary; never production secrets"),
    ("002", "RAZOR DRIPLET", "razor", "IS", "Identity security, access controls, privacy and safety", "G01/G02/G04", "Independent scoped security identity; no shared runner credentials"),
    ("003", "ELIZA DRIPLET", "eliza", "EKN", "AI agents, knowledge and command operations", "G02/G05", "No broad delegated admin; explicit tool and approval budget"),
    ("004", "TRACE DRIPLET", "trace", "MQZ", "Evidence, monitoring, independent QA and closeout", "G02/G03", "Read-only evidence ingestion; independence must be separately demonstrated"),
    ("005", "SONIC DRIPLET", "sonic", "V", "Audio, music and studio production", "G02/G03", "Original or licensed assets; no automatic publication; no mature-child mixing"),
    ("006", "ARCADE DRIPLET", "arcade", "PU", "Game/product portfolio, UX and accessibility", "G01/G02/G03", "Synthetic and virtual-credit-only test data; no real-money features"),
    ("007", "VISION DRIPLET", "vision", "VW", "Creative production, media, playback and device QA coordination", "G02/G03", "Rights and physical-device evidence; no surveillance or publication by default"),
    ("008", "VAULT DRIPLET", "vault", "DLX", "Data contracts, storage, exchange and ledger test coordination", "G04/G05", "No production DB or payment access; synthetic data; restore and isolation evidence"),
    ("009", "SOVEREIGN DRIPLET", "sovereign", "AGHNORYZ", "Architecture, governance, edge, operations, reliability, release and business coordination", "G01/G03/G05", "Human authorization and independent review; no self-approval or deployment"),
)
# Duplicate letters indicate intentional collaborators; primary accountability is explicit.
PRIMARY = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (
    "sovereign","forge","forge","vault","eliza","forge","sovereign","sovereign",
    "razor","forge","eliza","vault","trace","eliza","sovereign","arcade",
    "forge","sovereign","razor","forge","arcade","vision","forge","vault",
    "sovereign","trace",
)))
FOLDERS = ("inbox", "evidence", "outbox")
VERSION = 1

def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)

def read_registry(path: Path) -> dict:
    reg = json.loads(path.read_text(encoding="utf-8"))
    require(reg.get("division") == "THE LIQUIDATORS", "wrong division")
    require(reg.get("platform") == "LINGOcloud", "wrong platform")
    require(reg.get("production") == "PROTECTED HOLD" and reg.get("g02") == "BLOCKED",
            "registry changed: review exact gate and scope before use")
    require(type(reg.get("additional_spend_authorized")) is int and reg["additional_spend_authorized"] == 0,
            "only zero additional spend is supported")
    entries = reg.get("instances", [])
    require(isinstance(entries, list) and len(entries) == len(PROFILES), "unexpected DRIPLET count")
    indexed = {x["id"]: x for x in entries}
    require(len(indexed) == len(PROFILES), "duplicate DRIPLET identifier")
    for ident, name, slug, *_ in PROFILES:
        require(ident in indexed and indexed[ident]["display_name"] == name, "canonical DRIPLET mismatch")
        expected = "provider_active_runtime_unverified" if ident == "001" else "planned"
        require(indexed[ident]["status"] == expected, "provider state changed: revalidate before use")
    require(indexed["001"].get("technical_hostname") == "lingoforge-linux-x64-01", "FORGE identity mismatch")
    return reg

def plan(reg: dict, only: str | None = None) -> dict:
    indexed = {x["id"]: x for x in reg["instances"]}
    require(only is None or only in {p[2] for p in PROFILES}, "unknown workstation")
    require(set(PRIMARY) == set("ABCDEFGHIJKLMNOPQRSTUVWXYZ"), "incomplete A-Z coverage")
    records = []
    for ident, name, slug, domains, department, gates, boundary in PROFILES:
        if only and slug != only:
            continue
        records.append({
            "id": ident, "display_name": name, "slug": slug,
            "department": department, "domain_coverage": list(domains),
            "primary_domains": [d for d, owner in PRIMARY.items() if owner == slug],
            "provider_status": indexed[ident]["status"],
            "technical_hostname": indexed[ident].get("technical_hostname"),
            "required_gates": gates, "security_boundary": boundary,
            "configuration_state": "OFFLINE_TEMPLATE_ONLY",
            "runtime_admitted": False, "execution_enabled": False,
            "release_authorized": False, "additional_spend_usd": 0,
            "owner_assignment": "PENDING_NAMED_OWNER",
        })
    return {"schema_version": VERSION, "production": "PROTECTED HOLD", "g02": "BLOCKED",
            "scope": "OFFLINE_PLANNING_ONLY", "selection": only or "all",
            "additional_spend_usd": 0, "primary_department_domains": PRIMARY,
            "workstations": records}

def payload(value: dict) -> bytes:
    return (json.dumps(value, indent=2, sort_keys=True) + "\n").encode("utf-8")

def ensure_safe_path(path: Path, *, directory: bool) -> None:
    require(not path.is_symlink(), f"symlink forbidden: {path}")
    if path.exists():
        mode = path.stat().st_mode
        require(stat.S_ISDIR(mode) if directory else stat.S_ISREG(mode), f"unexpected file type: {path}")
        require(stat.S_IMODE(mode) & 0o077 == 0, f"not private: {path}")

def safe_root(path: Path) -> Path:
    require(path.is_absolute() and path != Path("/"), "explicit absolute non-root directory required")
    require(".." not in path.parts, "parent traversal forbidden")
    # Reject symlink ancestors rather than following a redirected work root.
    require(not any(p.is_symlink() for p in (path, *path.parents)), "symlink ancestor forbidden")
    require(path.parent.is_dir(), "parent directory must already exist")
    require(path.parent.resolve() == path.parent, "noncanonical parent directory")
    return path

def validate_tree(root: Path, config: dict) -> dict:
    ensure_safe_path(root, directory=True)
    require(root.is_dir(), "workspace root missing")
    marker = root / "workstations.json"
    ensure_safe_path(marker, directory=False)
    require(marker.is_file() and marker.read_bytes() == payload(config), "manifest mismatch; do not overwrite")
    expected = {"workstations.json", *(r["slug"] for r in config["workstations"])}
    require({p.name for p in root.iterdir()} == expected, "unexpected root entry; do not overwrite")
    for record in config["workstations"]:
        sub = root / record["slug"]
        ensure_safe_path(sub, directory=True)
        require(sub.is_dir(), "workstation directory missing")
        info = sub / "profile.json"
        ensure_safe_path(info, directory=False)
        require(info.is_file() and info.read_bytes() == payload(record), "profile integrity mismatch")
        require({p.name for p in sub.iterdir()} == {"profile.json", *FOLDERS}, "unexpected station entry")
        for folder in FOLDERS:
            target = sub / folder
            ensure_safe_path(target, directory=True)
            require(target.is_dir(), "workstation folder missing")
    return {"configuration_verified": True, "configured_profiles": len(config["workstations"]),
            "runtime_admitted": 0, "production": "PROTECTED HOLD", "g02": "BLOCKED",
            "scope": "OFFLINE_PLANNING_ONLY", "additional_spend_usd": 0}

def create_private_file(path: Path, data: bytes) -> None:
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_NOFOLLOW", 0), 0o600)
    with os.fdopen(fd, "wb") as f:
        f.write(data)

def initialize(root: Path, config: dict) -> dict:
    safe_root(root)
    if root.exists():
        return validate_tree(root, config)
    old_umask = os.umask(0o077)
    try:
        root.mkdir(mode=0o700)
        for record in config["workstations"]:
            sub = root / record["slug"]
            sub.mkdir(mode=0o700)
            for folder in FOLDERS:
                (sub / folder).mkdir(mode=0o700)
            create_private_file(sub / "profile.json", payload(record))
        # Written last; incomplete runs deliberately fail closed on retry.
        create_private_file(root / "workstations.json", payload(config))
    finally:
        os.umask(old_umask)
    return validate_tree(root, config)

class Tests(unittest.TestCase):
    def setUp(self):
        self.reg = read_registry(ROOT_REGISTRY)
        self.cfg = plan(self.reg)
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)
        self.root = self.base / "stations"
    def tearDown(self):
        self.tmp.cleanup()
    def test_01_plan_all(self):
        self.assertEqual(len(self.cfg["workstations"]), 9)
        self.assertEqual(set(PRIMARY), set("ABCDEFGHIJKLMNOPQRSTUVWXYZ"))
        for record in self.cfg["workstations"]:
            self.assertFalse(record["runtime_admitted"])
            self.assertFalse(record["execution_enabled"])
            self.assertFalse(record["release_authorized"])
    def test_02_provider_counts(self):
        self.assertEqual(sum(r["provider_status"] == "planned" for r in self.cfg["workstations"]), 8)
    def test_03_init_all(self):
        self.assertEqual(initialize(self.root, self.cfg)["configured_profiles"], 9)
        self.assertEqual(stat.S_IMODE((self.root/"forge"/"profile.json").stat().st_mode), 0o600)
        self.assertEqual(stat.S_IMODE((self.root/"forge"/"evidence").stat().st_mode), 0o700)
    def test_04_idempotence(self):
        first = initialize(self.root, self.cfg)
        self.assertEqual(first, initialize(self.root, self.cfg))
    def test_05_forge_only(self):
        self.assertEqual(initialize(self.root, plan(self.reg, "forge"))["configured_profiles"], 1)
        self.assertFalse((self.root/"vault").exists())
    def test_06_unknown_profile(self):
        with self.assertRaises(ValueError):
            plan(self.reg, "../prod")
    def test_07_symlink(self):
        self.root.symlink_to(self.base)
        with self.assertRaises(ValueError):
            initialize(self.root, self.cfg)
    def test_08_no_overwrite_foreign(self):
        self.root.mkdir(mode=0o700)
        (self.root/"secret").write_text("keep")
        with self.assertRaises(ValueError):
            initialize(self.root, self.cfg)
        self.assertEqual((self.root/"secret").read_text(), "keep")
    def test_09_tamper(self):
        initialize(self.root, self.cfg)
        (self.root/"forge"/"profile.json").write_text("{}")
        with self.assertRaises(ValueError):
            validate_tree(self.root, self.cfg)
    def test_10_child_symlink(self):
        initialize(self.root, self.cfg)
        (self.root/"forge"/"evidence").rmdir()
        (self.root/"forge"/"evidence").symlink_to(self.base)
        with self.assertRaises(ValueError):
            validate_tree(self.root, self.cfg)
    def test_11_reject_changed_gate(self):
        self.reg["g02"] = "PASS"
        f = self.base/"reg.json"; f.write_bytes(payload(self.reg))
        with self.assertRaises(ValueError):
            read_registry(f)
    def test_12_reject_duplicate(self):
        self.reg["instances"][1]["id"] = "001"
        f = self.base/"reg.json"; f.write_bytes(payload(self.reg))
        with self.assertRaises(ValueError):
            read_registry(f)
    def test_13_root_reject(self):
        with self.assertRaises(ValueError):
            initialize(Path("/"), self.cfg)
    def test_14_reject_spend(self):
        self.reg["additional_spend_authorized"] = 1
        f = self.base/"reg.json"; f.write_bytes(payload(self.reg))
        with self.assertRaises(ValueError):
            read_registry(f)
    def test_15_status_never_admits(self):
        result = initialize(self.root, self.cfg)
        self.assertEqual(result["runtime_admitted"], 0)
        self.assertEqual(result["production"], "PROTECTED HOLD")
        self.assertEqual(result["g02"], "BLOCKED")
    def test_16_primary_subset(self):
        for r in self.cfg["workstations"]:
            self.assertTrue(set(r["primary_domains"]) <= set(r["domain_coverage"]))

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("plan", "init", "status", "self-test"))
    parser.add_argument("--registry", type=Path, default=ROOT_REGISTRY)
    parser.add_argument("--root", type=Path)
    parser.add_argument("--profile", choices=[p[2] for p in PROFILES])
    args = parser.parse_args()
    if args.command == "self-test":
        return 0 if unittest.TextTestRunner(verbosity=2).run(
            unittest.defaultTestLoader.loadTestsFromTestCase(Tests)).wasSuccessful() else 1
    try:
        config = plan(read_registry(args.registry), args.profile)
        if args.command == "plan":
            result = config
        else:
            require(args.root is not None, "--root required")
            safe_root(args.root)
            result = initialize(args.root, config) if args.command == "init" else validate_tree(args.root, config)
        print(json.dumps(result, indent=2, sort_keys=True))
        return 0
    except (ValueError, KeyError, TypeError, OSError) as exc:
        print(f"BLOCKED: {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    raise SystemExit(main())
