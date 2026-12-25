import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSkillRegistry, findSkillGaps, evaluateAdmission, certifyAdmission,
  evaluateLevelAdvancement, evaluateHandshake, createTrainingRecord, analyzeSubtractionRisk,
  recommendStrengthening
} from "./engine.mjs";

const skill={id:"SKL-0407",version:"1.0.0",prerequisites:[],admission_tests:{required_test_id:"ADM-SKL-0407-01",minimum_score:85}};
const evidence=[{source:"lingoforge-worker",reference:"run-1/artifact-1",observedAt:"2026-12-16T12:00:00Z",digest:"sha256:abc",independentlyVerified:true}];
const goodAssessment=()=>({
  skillId:skill.id,skillVersion:skill.version,prerequisitesMet:true,
  learner:{id:"learner-1",certifiedSkillIds:[]},
  trainer:{id:"trainer-1",proficiencyLevel:"L6",certifiedSkillIds:[skill.id,"SKL-1002"]},
  reviewer:{id:"reviewer-1",independent:true},
  tests:[{testId:"ADM-SKL-0407-01",passed:true,score:96,criticalFailure:false,evidence:evidence.map(item=>({...item}))}]
});

test("registry validates and requires distinct skill and level dimensions",()=>{
  const registry={skills:[{id:"SKL-0001",slug:"steward",name:"Steward",family:"A",purpose:"Maintain verified continuity.",prerequisites:[],version:"1.0.0",status:"DEFINED",admission_status:"NOT_ASSESSED",owner_role:"Ops",admission_tests:{required_test_id:"ADM-SKL-0001-01",scenario:"Resume.",pass_criteria:"Evidence.",minimum_score:85}}]};
  assert.equal(validateSkillRegistry(registry).valid,true);
  assert.equal(validateSkillRegistry({skills:[{...registry.skills[0],level:"L5"}]}).valid,false);
});

test("registry rejects an empty skills array to match the registry schema",()=>{
  const result=validateSkillRegistry({skills:[]});
  assert.equal(result.valid,false);
  assert.equal(result.skillCount,0);
  assert.ok(result.errors.includes("skills array must contain at least one skill"));
});

test("registry rejects unknown prerequisites and duplicate IDs",()=>{
  const base={id:"SKL-0001",slug:"a",name:"A",family:"A",purpose:"A sufficiently long purpose.",prerequisites:["SKL-9999"],version:"1.0.0",status:"DEFINED",admission_status:"NOT_ASSESSED",owner_role:"Ops",admission_tests:{required_test_id:"ADM-1",scenario:"A scenario.",pass_criteria:"A pass criterion."}};
  const result=validateSkillRegistry({skills:[base,{...base,slug:"b"}]});
  assert.ok(result.errors.some(x=>x.includes("duplicate skill id")));
  assert.ok(result.errors.some(x=>x.includes("unknown prerequisite")));
});

test("skill gap discovery distinguishes missing definitions and missing certification",()=>{
  const registry={skills:[{id:"SKL-0001"}]};
  assert.deepEqual(findSkillGaps(["SKL-0001","SKL-0002"],[],registry),{status:"REGISTRY_GAP",missingDefinitions:["SKL-0002"],notYetCertified:["SKL-0001"]});
  assert.equal(findSkillGaps(["SKL-0001"],["SKL-0001"],registry).status,"COVERED");
});

test("admission qualifies only with correct version, prerequisites, trainer, reviewer and evidence",()=>{
  const result=evaluateAdmission(skill,goodAssessment());
  assert.equal(result.status,"QUALIFIED");
  assert.equal(result.qualified,true);
});

test("admission blocks stale skill versions",()=>{
  const a=goodAssessment();a.skillVersion="0.9.0";
  assert.ok(evaluateAdmission(skill,a).missing.includes("skill_version_mismatch"));
});

test("learner cannot assess or train themselves",()=>{
  const a=goodAssessment();a.trainer.id="learner-1";
  assert.ok(evaluateAdmission(skill,a).missing.includes("learner_cannot_train_self"));
  a.trainer.id="trainer-1";a.reviewer.id="learner-1";
  assert.ok(evaluateAdmission(skill,a).missing.includes("learner_cannot_review_self"));
});

test("trainer must be certified in the skill and trainer capability",()=>{
  const a=goodAssessment();a.trainer.certifiedSkillIds=[skill.id];
  assert.ok(evaluateAdmission(skill,a).missing.includes("trainer_not_certified_as_trainer"));
});

test("unverified evidence and critical failures block qualification",()=>{
  const a=goodAssessment();a.tests[0].evidence[0].independentlyVerified=false;
  assert.ok(evaluateAdmission(skill,a).missing.includes("evidence_not_independently_verified_or_incomplete"));
  const b=goodAssessment();b.tests[0].criticalFailure=true;
  assert.ok(evaluateAdmission(skill,b).missing.includes("critical_failure_recorded"));
});

test("certification requires a separate qualified certifier",()=>{
  const q=evaluateAdmission(skill,goodAssessment());
  assert.equal(certifyAdmission(q,{id:"cert-1",proficiencyLevel:"L6",certifiedSkillIds:["SKL-1005",skill.id]}).status,"CERTIFIED");
  assert.equal(certifyAdmission(q,{id:"learner-1",proficiencyLevel:"L7",certifiedSkillIds:["SKL-1005",skill.id]}).status,"BLOCKED");
  assert.equal(certifyAdmission(q,{id:"trainer-1",proficiencyLevel:"L7",certifiedSkillIds:["SKL-1005",skill.id]}).status,"BLOCKED");
});

test("level advancement is one level at a time and evidence-gated",()=>{
  assert.equal(evaluateLevelAdvancement({currentLevel:"L3",targetLevel:"L4",evidence:{all_admission_tests_passed:true,evidence_independently_verified:true},independentReviewer:{id:"r",independent:true}}).status,"LEVEL_ADVANCEMENT_ELIGIBLE");
  assert.ok(evaluateLevelAdvancement({currentLevel:"L3",targetLevel:"L5",independentReviewer:{id:"r",independent:true}}).missing.includes("advance_one_level_at_a_time"));
});

test("training records bind learner, skill version, trainer and plan",()=>{
  const record=createTrainingRecord({id:"TRN-1",learnerId:"u1",skillId:"SKL-0001",skillVersion:"1.0.0",trainerId:"t1",planId:"plan-1",createdAt:"2026-12-16T00:00:00Z"});
  assert.equal(record.state,"IN_TRAINING");
  assert.equal(record.skillVersion,"1.0.0");
});

test("subtraction test identifies an unprotected single point of failure",()=>{
  const result=analyzeSubtractionRisk({componentId:"primary-db",impact:5,recoveryTimeHours:72,tolerableDataLossMinutes:1440,dependentCount:15,testedAlternatives:0,backupVerified:false,recoveryTested:false,monitoringEnabled:false});
  assert.equal(result.singlePointOfFailure,true);
  assert.ok(["CRITICAL","HIGH"].includes(result.priority));
  assert.ok(result.missingControls.includes("verified_backup"));
});

test("strengthening recommendations address missing controls and independent review",()=>{
  const analysis=analyzeSubtractionRisk({componentId:"worker-host",impact:5,recoveryTimeHours:48,tolerableDataLossMinutes:60,dependentCount:8,testedAlternatives:0,backupVerified:false,recoveryTested:false,monitoringEnabled:false});
  const actions=recommendStrengthening(analysis);
  assert.ok(actions.some(x=>x.control==="tested_alternative_or_failover"));
  assert.ok(actions.some(x=>x.control==="independent_verification"));
});

test("TEST handshakes never count as LIVE",()=>{
  const result=evaluateHandshake({mode:"TEST",environment:"staging",identityVerified:true,requestResponseCorrelated:true,independentlyVerified:true,observedAt:"2026-12-16T00:00:00Z",evidenceReference:"test-run-1"});
  assert.equal(result.status,"TEST_ONLY");
  assert.equal(result.countsAsLive,false);
});

test("LIVE handshake requires production identity and independent evidence",()=>{
  const blocked=evaluateHandshake({mode:"LIVE",environment:"staging",identityVerified:true,requestResponseCorrelated:true,independentlyVerified:true,observedAt:"2026-12-16T00:00:00Z",evidenceReference:"run-1"});
  assert.equal(blocked.countsAsLive,false);
  const verified=evaluateHandshake({mode:"LIVE",environment:"production",identityVerified:true,requestResponseCorrelated:true,independentlyVerified:true,observedAt:"2026-12-16T00:00:00Z",evidenceReference:"run-2"});
  assert.equal(verified.status,"LIVE_VERIFIED");
  assert.equal(verified.countsAsLive,true);
});

test("trainer meta-skill bootstrap requires scoped independent human authorization",()=>{
  const bootstrapSkill={...skill,id:"SKL-1002"};
  const a=goodAssessment();
  a.skillId=bootstrapSkill.id;
  a.trainer={id:"bootstrap-trainer",bootstrapAuthorization:{approved:true,reference:"AUTH-BOOT-1",approverId:"human-approver",authorizedSkillIds:["SKL-1002"]}};
  const result=evaluateAdmission(bootstrapSkill,a);
  assert.equal(result.status,"QUALIFIED");
  const unsafe={...a,trainer:{id:"bootstrap-trainer",bootstrapAuthorization:{approved:true,reference:"AUTH-BOOT-1",approverId:"bootstrap-trainer",authorizedSkillIds:["SKL-1002"]}}};
  assert.ok(evaluateAdmission(bootstrapSkill,unsafe).missing.includes("trainer_not_certified_in_skill"));
});

test("initial certifier bootstrap is scoped and cannot self-authorize",()=>{
  const q=evaluateAdmission(skill,goodAssessment());
  const bootstrap={id:"bootstrap-certifier",bootstrapAuthorization:{approved:true,reference:"AUTH-BOOT-2",approverId:"human-approver",authorizedSkillIds:[skill.id]}};
  assert.equal(certifyAdmission(q,bootstrap).status,"CERTIFIED");
  const selfApproved={...bootstrap,bootstrapAuthorization:{...bootstrap.bootstrapAuthorization,approverId:"bootstrap-certifier"}};
  assert.equal(certifyAdmission(q,selfApproved).status,"BLOCKED");
});
