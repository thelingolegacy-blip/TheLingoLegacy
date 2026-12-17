#!/usr/bin/env python3
"""THE LINGO LEGACY — one-run enterprise master inventory and evidence audit.
Read-only: no provisioning, installation, account changes, migrations, secrets, billing,
deployment, gate transition, or release authorization. Unknown evidence stays UNKNOWN.
Usage: python3 scripts/lingo-enterprise-master-artifact.py [--root .] [--out artifacts/enterprise-master] [--strict]
"""
from __future__ import annotations
import argparse, datetime as dt, hashlib, json, platform, shutil, subprocess, sys
from pathlib import Path

VERSION = "1.0.0"
GOVERNANCE = {
 "execution_authority":"LINGOforge","orchestration":"LINGO WARP","observability":"LINGOtrace",
 "source_control":"GitHub (source control/review only)","production_state":"PROTECTED HOLD",
 "gate_order":["Preserve","Repair","Verify","Accept","Authorize","Release"],
 "gates":{"G02":"FAIL / UNVERIFIED","G03":"LOCKED","G04":"LOCKED","G05":"HUMAN_AUTHORIZE"},
 "constraints":[
  "No AppDeploy or GitHub-hosted runner as execution foundation",
  "No duplicate infrastructure, repositories, identity providers, databases, buckets, ledgers or wallets",
  "Supabase PostgreSQL is authoritative relational/financial record store",
  "Cloudflare D1 is edge projection/cache/event store, not authoritative financial ledger",
  "No live payments, production migrations, DNS/route changes, secrets changes or production deployment",
  "Public-site lock: thelingolegacy.com and Kotton's Code / kottonscode; launch.thelingolegacy.com isolated",
  "THAT'S MY LINGO deployment canceled; product preserved; no real-money wagering or cashouts",
  "THE LINGO LEGACY, LLC proposed/not formed; Loyalty Lane Designs remains separate"
 ]}
DEPARTMENTS = {
"Executive & Governance":["charter","ownership_and_decision_rights","portfolio_register","risk_register","decision_log","approval_matrix","KPI_OKR_register","quarterly_review"],
"Legal & Corporate":["entity_status","jurisdiction","formation_documents","EIN_status","licenses_permits","contracts","IP_assignments","trademarks_clearance","privacy_terms","records_retention"],
"Finance & Treasury":["chart_of_accounts","budget_forecast","cash_controls","banking_status","tax_status","accounts_payable","accounts_receivable","reconciliation","segregation_of_duties","financial_reporting"],
"People & Workforce":["org_chart","role_catalog","job_descriptions","access_matrix","onboarding","offboarding","training_paths","competency_records","performance_reviews","succession_coverage"],
"LINGOforge Engineering":["canonical_host","host_hardening","linux_x64_identity","docker_isolation","runner_identity","runner_labels","runner_admission","sentinel_execution","logs_exit_codes","artifact_hashes","rollback","independent_acceptance"],
"LINGO WARP Orchestration":["task_router","work_queue","dependency_graph","parallel_lanes","priority_policy","retry_policy","human_escalation","limit_handling","handoff_receipts","continuous_work_state"],
"LINGOtrace Observability":["trace_ids","correlation_ids","service_map","structured_logs","metrics","distributed_traces","error_budgets","incident_timeline","root_cause_records","evidence_retention"],
"Cloud & Infrastructure":["cloud_account_inventory","compute_inventory","network_dns","workers","durable_objects","D1_inventory","R2_status","storage_policy","backup_policy","restore_test","cost_controls","provider_approvals"],
"Identity & Security":["LINGO_ID","SSO","authentication","authorization","RBAC","MFA","session_policy","secrets_inventory","key_rotation","threat_model","security_tests","incident_response"],
"Data & Database":["system_of_record_map","PostgreSQL_projects","schema_inventory","migration_registry","D1_projections","data_lineage","data_quality","RLS_roles","encryption","backup_restore_evidence","retention_deletion"],
"Ledger & Payments":["ledger_model","double_entry_controls","idempotency","provider_mode","webhook_verification","settlement_reconciliation","refund_controls","payout_controls","fraud_controls","test_mode_evidence"],
"Nexus & Gateway":["gateway_contracts","service_registry","API_versioning","rate_limits","authz_enforcement","health_checks","routing_policy","failure_modes","contract_tests"],
"LINGOarcade":["game_catalog","build_manifest","content_rating","age_controls","save_state","accessibility","QA_matrix","telemetry","release_controls"],
"LINGOslots":["virtual_only_policy","game_math_review","RNG_audit","responsible_play_controls","age_region_controls","wallet_separation","no_cashout_enforcement","QA_acceptance"],
"LINGOlibrary & Education":["catalog","content_rights","curriculum","learner_roles","student_privacy","assessment_rubrics","teacher_training","accessibility","completion_evidence"],
"LINGOlane & Commerce":["catalog_SKUs","inventory","supplier_records","fulfillment","returns","customer_support","tax_configuration","payment_controls","quality_checks"],
"LINGOmedia & Studios":["production_stages","equipment_register","equipment_rights","licenses","locations_releases","crew_roles","tool_slots","local_fallbacks","media_pipeline","backup_archive"],
"LINGOworld & Community":["world_registry","member_roles","community_standards","moderation","events","trust_safety","accessibility","support_escalation"],
"LINGOzap & Digital Assets":["product_scope","API_contracts","ledger_boundary","wallet_security","testnet_only_controls","mobile_acceptance","key_management","incident_playbook"],
"Marketing & Brand":["brand_system","approved_names","star_free_brand_check","domain_policy","content_calendar","campaign_approvals","analytics","claims_review"],
"Customer Support & Success":["support_channels","ticket_taxonomy","SLA_targets","knowledge_base","escalation_matrix","customer_feedback","service_recovery","satisfaction_metrics"],
"Privacy & Compliance":["data_inventory","lawful_basis_review","COPPA_review_where_applicable","consent_records","DSAR_workflow","vendor_assessments","access_reviews","audit_trail","policy_reviews"],
"Procurement & Supply":["bill_of_materials","hardware_inventory","software_entitlements","supplier_due_diligence","license_compliance","unit_costs","renewal_dates","spares_replacements","receiving_acceptance","budget_authority"],
"Quality & Release":["requirements_traceability","test_strategy","test_results","defect_register","security_acceptance","accessibility_acceptance","independent_review","release_manifest","rollback_validation","post_release_monitoring"]
}
PRODUCTS = {
"LINGO core":["LINGO ID","askLINGO","LINGO BUS","LINGOcloud","LINGOforge","LINGO WARP","LINGOtrace","Nexus"],
"LINGOlane":["Loyalty Lane Apparel","Laundry-Cycle / 24-hour laundry hub"],
"LINGOslots":["That's My Lingo","Spades Is My Lingo","Uhno Lingo U-No","Lingo Lions Eruptions","Cashman Lingo Mania","LINGOSLOTS DELUXE 2027"],
"LINGOarcade":["Tricias Escape","Doughboys Oasis","Crazy Weasols","Silly in Philly","Jersey Shore: The Undead"],
"LINGOlibrary":["KottonsCode","The Block I Grew Up On","Say It Again","Dice Shift Hotel","Legacy Legends"],
"LINGOmedia":["Rise of Zavione","LINGO Studios"],
"LINGOworld":["MR. LINGO","LINGO LIFE"]
}
SUPPLY_CLASSES=["compute_hosts","network_domains","storage_backup","databases","identity_security","developer_tooling","end_user_devices","studio_equipment","software_licenses","content_IP_rights","people_training","operations_support","compliance_insurance","cash_budget_authority"]
SUPPLY_FIELDS=["item_id","description","department","quantity_required","quantity_on_hand","quantity_committed","quantity_gap","supplier","unit_cost","currency","license_or_asset_rights","lead_time","renewal_or_expiry","budget_line","approval_id","receiving_evidence","acceptance_status"]
TRAINING_LEVELS=["L0 orientation","L1 foundational knowledge","L2 supervised practice","L3 assessed operator","L4 specialist/administrator","L5 instructor/assessor"]
COMPETENCY_FIELDS=["person_or_agent_id","role","department","skill_id","skill_version","learning_objectives","prerequisites","material_revision","assessment_method","passing_threshold","attempts","score","practical_evidence_uri","assessor_id","assessed_at_utc","refresh_date","status"]
KEY_FILES=[".forge/manifest.yaml","README.md","package.json","pubspec.yaml","scripts/finalize-forge-setup.sh","tests/lingo-skill-registry.test.mjs","docs/runbooks/G02-RECOVERY.md","infra/lingoforge/README.md"]

def command(args):
 try:
  p=subprocess.run(args,capture_output=True,text=True,timeout=8)
  return {"available":True,"exit_code":p.returncode,"stdout":p.stdout.strip()[:3000],"stderr":p.stderr.strip()[:800]}
 except Exception as e:return {"available":False,"error":str(e)}
def digest(p):
 h=hashlib.sha256()
 with p.open("rb") as f:
  for b in iter(lambda:f.read(1024*1024),b""):h.update(b)
 return h.hexdigest()
def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument("--root",default=".")
 ap.add_argument("--out",default="artifacts/enterprise-master")
 ap.add_argument("--strict",action="store_true")
 a=ap.parse_args(); root=Path(a.root).resolve(); out=Path(a.out); out=out if out.is_absolute() else root/out
 out.mkdir(parents=True,exist_ok=True); now=dt.datetime.now(dt.timezone.utc).isoformat()
 git=command(["git","-C",str(root),"rev-parse","HEAD"]); branch=command(["git","-C",str(root),"branch","--show-current"])
 status=command(["git","-C",str(root),"status","--short"]); files=command(["git","-C",str(root),"ls-files"])
 tracked=set((files.get("stdout") or "").splitlines())
 checks=[]
 for rel in KEY_FILES:
  p=root/rel; exists=p.is_file()
  checks.append({"path":rel,"exists":exists,"tracked":rel in tracked if files.get("available") else None,"sha256":digest(p) if exists else None})
 depts=[{"department":d,"required_fields":fs,"field_count":len(fs),"evidenced_fields":[],"status":"NOT EVIDENCED"} for d,fs in DEPARTMENTS.items()]
 total=sum(len(x["required_fields"]) for x in depts)
 report={
  "artifact":{"name":"LINGO Enterprise Master Artifact","version":VERSION,"generated_at_utc":now,"mode":"READ_ONLY_AUDIT_AND_REPORT","root":str(root)},
  "repository":{"commit":git.get("stdout") if git.get("exit_code")==0 else None,"branch":branch.get("stdout"),"working_tree":status.get("stdout")},
  "governance":GOVERNANCE,
  "environment":{"platform":platform.platform(),"architecture":platform.machine(),"python":sys.version.split()[0],"tools":{n:shutil.which(n) for n in ["git","python3","docker","kubectl","flutter","dart","node","npm","terraform","gh"]}},
  "source_evidence":{"key_files":checks,"missing_key_files":[x["path"] for x in checks if not x["exists"]]},
  "department_coverage":{"department_count":len(depts),"required_field_count":total,"evidenced_field_count":0,"departments":depts,"overall":"NOT VERIFIED — a local checkout cannot prove live operational completeness"},
  "portfolio":[{"portfolio":k,"products":v,"status":"SCOPE REGISTER ONLY; implementation and acceptance not inferred"} for k,v in PRODUCTS.items()],
  "supply_and_BOM":{"classes":SUPPLY_CLASSES,"required_record_fields":SUPPLY_FIELDS,"status":"NOT EVIDENCED — verified procurement/inventory feed required"},
  "training_and_knowledge":{"levels":TRAINING_LEVELS,"required_competency_record_fields":COMPETENCY_FIELDS,"status":"NOT EVIDENCED — versioned learning and assessed practical evidence required"},
  "acceptance":{"common_evidence_fields":["requirement_id","scope","source_commit_sha","environment_id","runner_id","run_id","job_id","step_id","exit_code","log_uri","artifact_uri","artifact_sha256","test_result","reviewer_id","reviewed_at_utc","approval_id","rollback_reference"],
   "G02":["dedicated Linux x64 host identity","Docker isolation and health evidence","runner named lingo-legacy-g02","labels self-hosted, linux, x64, lingo-g02","actual admitted-runner job execution","retrievable logs and exit codes","correlated artifact checksums and exact source SHA","independent reviewer acceptance"],
   "gate_transition":"This script never changes gate state; evidence must be independently accepted through LINGOforge."},
  "summary":{"result":"INCOMPLETE / NOT ACCEPTED","production_release_authorized":False,"blockers":["No live cloud/provider/database/identity/billing/device queries are performed","No verified inventory or procurement feed was supplied","No training or assessment records were supplied","No LINGOforge runner execution receipt was generated","Missing source files require owner review"]}
 }
 (out/"enterprise-master-artifact.json").write_text(json.dumps(report,indent=2)+"\\n",encoding="utf-8")
 lines=["# THE LINGO LEGACY — Enterprise Master Artifact","",f"- Generated UTC: {now}",f"- Version: {VERSION}",f"- Commit: {report['repository']['commit'] or 'UNKNOWN'}","- Mode: READ-ONLY",f"- Result: **{report['summary']['result']}**",f"- Departments: {len(depts)}",f"- Required department fields: {total}","- Production release authorized: **NO**","","## Governance",f"- Execution: {GOVERNANCE['execution_authority']}",f"- Orchestration: {GOVERNANCE['orchestration']}",f"- Observability: {GOVERNANCE['observability']}",f"- Gates: {json.dumps(GOVERNANCE['gates'])}","","## Department coverage"]
 for d in depts:lines.append(f"- **{d['department']}** — {d['field_count']} required fields; NOT EVIDENCED")
 lines += ["","## Portfolio"]
 for p in report["portfolio"]:lines.append(f"- **{p['portfolio']}**: {', '.join(p['products'])}")
 lines += ["","## Supply","- NOT EVIDENCED: inventory, procurement, rights, licensing, costs and approvals need source records.","","## Training and knowledge","- NOT EVIDENCED: curriculum, versioned skill materials, competency assessments and practical evidence need source records.","","## Source-file checks"]
 for f in checks:lines.append(f"- {'FOUND' if f['exists'] else 'MISSING'} — {f['path']}")
 lines += ["","## Gate acceptance","- G02 remains FAIL / UNVERIFIED until all eight G02 evidence requirements are independently accepted.","- G03/G04 remain LOCKED; G05 remains HUMAN_AUTHORIZE.","- No infrastructure is provisioned and no deployment or release is authorized.","","## Blockers"]
 lines += [f"- {x}" for x in report["summary"]["blockers"]]
 (out/"enterprise-master-artifact.md").write_text("\\n".join(lines)+"\\n",encoding="utf-8")
 print(json.dumps({"result":report["summary"]["result"],"departments":len(depts),"required_fields":total,"json":str(out/"enterprise-master-artifact.json"),"markdown":str(out/"enterprise-master-artifact.md"),"missing_key_files":report["source_evidence"]["missing_key_files"]},indent=2))
 return 2 if a.strict and report["summary"]["result"]!="COMPLETE / ACCEPTED" else 0
if __name__=="__main__":raise SystemExit(main())
