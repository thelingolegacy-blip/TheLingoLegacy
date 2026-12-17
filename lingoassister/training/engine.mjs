/**
 * LINGO WARP training and skill-admission engine.
 * Pure deterministic logic only: no provider calls, persistence, shell execution,
 * credentials, worker activation, production promotion or self-certification.
 */
export const LEVELS = Object.freeze(["L0","L1","L2","L3","L4","L5","L6","L7"]);
export const ADMISSION_STATES = Object.freeze([
  "NOT_ASSESSED","IN_TRAINING","ASSESSMENT_PENDING","QUALIFIED",
  "FAILED","REMEDIATION_REQUIRED","CERTIFIED","EXPIRED"
]);

const rank = value => LEVELS.indexOf(value);
const text = (value, field) => {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`${field} must be non-empty text`);
  return value.trim();
};

export function validateSkillRegistry(registry) {
  const errors = [];
  if (!registry || !Array.isArray(registry.skills)) return { valid:false, errors:["skills array is required"], skillCount:0 };
  if (registry.skills.length === 0) return { valid:false, errors:["skills array must contain at least one skill"], skillCount:0 };
  const ids = new Set();
  const familyIds = new Set((registry.families ?? []).map(item => item.id));
  for (const skill of registry.skills) {
    if (!/^SKL-\d{4}$/.test(skill.id ?? "")) errors.push(`invalid skill id: ${skill.id}`);
    if (ids.has(skill.id)) errors.push(`duplicate skill id: ${skill.id}`);
    ids.add(skill.id);
    for (const field of ["slug","name","family","purpose","version","status","admission_status","owner_role"]) {
      if (typeof skill[field] !== "string" || !skill[field].trim()) errors.push(`${skill.id}: missing ${field}`);
    }
    if (familyIds.size && !familyIds.has(skill.family)) errors.push(`${skill.id}: unknown family ${skill.family}`);
    if (registry.lifecycle_statuses && !registry.lifecycle_statuses.includes(skill.status)) errors.push(`${skill.id}: invalid lifecycle status`);
    if (registry.admission_statuses && !registry.admission_statuses.includes(skill.admission_status)) errors.push(`${skill.id}: invalid admission status`);
    if (!Array.isArray(skill.prerequisites)) errors.push(`${skill.id}: prerequisites must be an array`);
    if (!skill.admission_tests?.required_test_id || !skill.admission_tests?.scenario || !skill.admission_tests?.pass_criteria) {
      errors.push(`${skill.id}: admission test contract is incomplete`);
    }
    if ("proficiency_level" in skill || "level" in skill) errors.push(`${skill.id}: proficiency level must not be embedded in the skill definition`);
  }
  for (const skill of registry.skills) {
    for (const dependency of skill.prerequisites ?? []) {
      if (!ids.has(dependency)) errors.push(`${skill.id}: unknown prerequisite ${dependency}`);
    }
  }
  return { valid:errors.length===0, errors, skillCount:registry.skills.length };
}

export function findSkillGaps(requiredSkillIds, learnerCertifiedSkillIds, registry) {
  const known = new Set((registry?.skills ?? []).map(skill => skill.id));
  const certified = new Set(learnerCertifiedSkillIds ?? []);
  const missingDefinitions = [];
  const notYetCertified = [];
  for (const id of new Set(requiredSkillIds ?? [])) {
    if (!known.has(id)) missingDefinitions.push(id);
    else if (!certified.has(id)) notYetCertified.push(id);
  }
  return { status:missingDefinitions.length ? "REGISTRY_GAP" : notYetCertified.length ? "TRAINING_GAP" : "COVERED", missingDefinitions, notYetCertified };
}

function validEvidence(item) {
  return Boolean(item && item.source && item.reference && item.observedAt && item.digest && item.independentlyVerified === true);
}

export function evaluateAdmission(skill, assessment) {
  const missing = [];
  if (!skill || !assessment) return { status:"BLOCKED", missing:["skill_and_assessment_required"], score:0 };
  if (["BLOCKED","SUSPENDED","RETIRED"].includes(skill.status)) missing.push("skill_not_admissible");
  if (assessment.skillId !== skill.id) missing.push("skill_id_mismatch");
  if (assessment.skillVersion !== skill.version) missing.push("skill_version_mismatch");
  if (!assessment.learner?.id) missing.push("learner_identity");
  if (!assessment.trainer?.id) missing.push("trainer_identity");
  if (!assessment.reviewer?.id || assessment.reviewer.independent !== true) missing.push("independent_reviewer");
  if (assessment.learner?.id && assessment.reviewer?.id === assessment.learner.id) missing.push("learner_cannot_review_self");
  if (assessment.trainer?.id && assessment.reviewer?.id === assessment.trainer.id) missing.push("trainer_cannot_independently_review");
  if (assessment.trainer?.id && assessment.learner?.id === assessment.trainer.id) missing.push("learner_cannot_train_self");
  const certified = new Set(assessment.learner?.certifiedSkillIds ?? []);
  for (const prerequisite of skill.prerequisites ?? []) if (!certified.has(prerequisite)) missing.push(`prerequisite_not_certified:${prerequisite}`);
  const trainerSkills = new Set(assessment.trainer?.certifiedSkillIds ?? []);
  const trainerBootstrap = assessment.trainer?.bootstrapAuthorization;
  const bootstrap = ["SKL-1002","SKL-1003"].includes(skill.id) && trainerBootstrap?.approved === true && Boolean(trainerBootstrap.reference) && Boolean(trainerBootstrap.approverId) && trainerBootstrap.approverId !== assessment.trainer.id && Array.isArray(trainerBootstrap.authorizedSkillIds) && trainerBootstrap.authorizedSkillIds.includes(skill.id);
  if (!bootstrap) {
    if (!trainerSkills.has(skill.id)) missing.push("trainer_not_certified_in_skill");
    if (!trainerSkills.has("SKL-1002")) missing.push("trainer_not_certified_as_trainer");
    if (rank(assessment.trainer?.proficiencyLevel) < rank("L6")) missing.push("trainer_must_be_L6_or_higher");
  }
  const requiredTest = skill.admission_tests?.required_test_id;
  const results = Array.isArray(assessment.tests) ? assessment.tests : [];
  const test = results.find(item => item.testId === requiredTest);
  if (!test) missing.push(`required_test_missing:${requiredTest ?? "unknown"}`);
  const score = test && Number.isFinite(test.score) ? test.score : 0;
  if (test && test.passed !== true) missing.push("required_test_failed");
  if (test && score < (skill.admission_tests.minimum_score ?? 85)) missing.push("minimum_score_not_met");
  if (test?.criticalFailure === true) missing.push("critical_failure_recorded");
  if (!Array.isArray(test?.evidence) || test.evidence.length === 0) missing.push("test_evidence_missing");
  else if (test.evidence.some(item => !validEvidence(item))) missing.push("evidence_not_independently_verified_or_incomplete");
  if (assessment.prerequisitesMet === false) missing.push("prerequisites_not_met");
  if (missing.length) return { status:"REMEDIATION_REQUIRED", missing:[...new Set(missing)], score, qualified:false };
  return { status:"QUALIFIED", missing:[], score, qualified:true, skillId:skill.id, skillVersion:skill.version, learnerId:assessment.learner.id, trainerId:assessment.trainer.id, reviewerId:assessment.reviewer.id };
}

export function certifyAdmission(qualification, certifier) {
  const missing = [];
  if (qualification?.status !== "QUALIFIED") missing.push("qualified_assessment_required");
  if (!certifier?.id) missing.push("certifier_identity");
  const certifierBootstrap = certifier?.bootstrapAuthorization;
  const bootstrap = certifierBootstrap?.approved === true && Boolean(certifierBootstrap.reference) && Boolean(certifierBootstrap.approverId) && certifierBootstrap.approverId !== certifier.id && Array.isArray(certifierBootstrap.authorizedSkillIds) && certifierBootstrap.authorizedSkillIds.includes(qualification?.skillId);
  if (!bootstrap) {
    if (!(certifier?.certifiedSkillIds ?? []).includes("SKL-1005")) missing.push("certifier_skill_required");
    if (qualification?.skillId && !(certifier?.certifiedSkillIds ?? []).includes(qualification.skillId)) missing.push("certifier_not_certified_in_skill");
    if (rank(certifier?.proficiencyLevel) < rank("L6")) missing.push("certifier_must_be_L6_or_higher");
  }
  for (const key of ["learnerId","trainerId","reviewerId"]) if (certifier?.id && qualification?.[key] === certifier.id) missing.push("certifier_must_be_independent");
  if (certifier?.id && qualification?.trainerId === certifier.id) missing.push("certifier_cannot_be_trainer");
  if (missing.length) return { status:"BLOCKED", missing:[...new Set(missing)], certified:false };
  return { status:"CERTIFIED", missing:[], certified:true, skillId:qualification.skillId, skillVersion:qualification.skillVersion, learnerId:qualification.learnerId, certifierId:certifier.id, certifiedAt:certifier.certifiedAt ?? null };
}

export function evaluateLevelAdvancement({ currentLevel, targetLevel, evidence = {}, independentReviewer }) {
  const from = rank(currentLevel), to = rank(targetLevel), missing = [];
  if (from < 0 || to < 0) missing.push("known_level_required");
  if (to !== from + 1) missing.push("advance_one_level_at_a_time");
  if (!independentReviewer?.id || independentReviewer.independent !== true) missing.push("independent_reviewer_required");
  const requirements = {
    L1:["skill_definition_reviewed"],
    L2:["approved_learning_plan","trainer_assigned"],
    L3:["supervised_practice_completed"],
    L4:["all_admission_tests_passed","evidence_independently_verified"],
    L5:["independent_certification_record"],
    L6:["three_verified_executions","advanced_scenario_passed","mentor_review"],
    L7:["approved_evolution_proposal","trainer_calibration","independent_evolution_review"]
  };
  for (const key of requirements[targetLevel] ?? []) if (evidence[key] !== true) missing.push(key);
  return { status:missing.length ? "BLOCKED" : "LEVEL_ADVANCEMENT_ELIGIBLE", from:currentLevel, to:targetLevel, missing, reviewerId:independentReviewer?.id ?? null };
}


export function evaluateHandshake({ mode, environment, identityVerified, requestResponseCorrelated, independentlyVerified, observedAt, evidenceReference }) {
  if (mode === "TEST") return { status:"TEST_ONLY", countsAsLive:false, missing:[] };
  if (mode !== "LIVE") return { status:"BLOCKED", countsAsLive:false, missing:["handshake_mode_must_be_TEST_or_LIVE"] };
  const missing=[];
  if (environment !== "production") missing.push("live_handshake_requires_production_environment");
  if (identityVerified !== true) missing.push("live_identity_not_verified");
  if (requestResponseCorrelated !== true) missing.push("live_request_response_not_correlated");
  if (independentlyVerified !== true) missing.push("live_handshake_not_independently_verified");
  if (!observedAt) missing.push("live_observation_timestamp_missing");
  if (!evidenceReference) missing.push("live_evidence_reference_missing");
  return missing.length
    ? { status:"BLOCKED", countsAsLive:false, missing }
    : { status:"LIVE_VERIFIED", countsAsLive:true, missing:[] };
}

export function createTrainingRecord({ id, learnerId, skillId, skillVersion, trainerId, planId, createdAt }) {
  return Object.freeze({
    id:text(id,"id"), learnerId:text(learnerId,"learnerId"), skillId:text(skillId,"skillId"),
    skillVersion:text(skillVersion,"skillVersion"), trainerId:text(trainerId,"trainerId"),
    planId:text(planId,"planId"), createdAt:text(createdAt,"createdAt"),
    state:"IN_TRAINING", exercises:[], assessments:[], certification:null
  });
}

export function analyzeSubtractionRisk({
  componentId, impact, recoveryTimeHours, tolerableDataLossMinutes,
  dependentCount, testedAlternatives, backupVerified, recoveryTested, monitoringEnabled
}) {
  text(componentId,"componentId");
  const bounded = (value, min, max) => Math.max(min,Math.min(max,Number(value)||0));
  const i=bounded(impact,1,5), r=bounded(recoveryTimeHours,0,720), d=bounded(tolerableDataLossMinutes,0,10080);
  const dependents=bounded(dependentCount,0,100), alternatives=bounded(testedAlternatives,0,20);
  const score=Math.round(i*12 + Math.min(r,168)/168*20 + Math.min(d,1440)/1440*15 + Math.min(dependents,20)*1.5 - Math.min(alternatives,5)*5 - (backupVerified?8:0) - (recoveryTested?10:0) - (monitoringEnabled?4:0));
  const missingControls=[];
  if (!backupVerified) missingControls.push("verified_backup");
  if (!recoveryTested) missingControls.push("recovery_rehearsal");
  if (!monitoringEnabled) missingControls.push("monitoring_and_alerting");
  if (alternatives===0) missingControls.push("tested_alternative_or_failover");
  return {
    componentId, score:Math.max(0,Math.min(100,score)),
    priority:score>=75?"CRITICAL":score>=55?"HIGH":score>=35?"MODERATE":"LOW",
    singlePointOfFailure:alternatives===0,
    missingControls,
    inputs:{impact:i,recoveryTimeHours:r,tolerableDataLossMinutes:d,dependentCount:dependents,testedAlternatives:alternatives,backupVerified,recoveryTested,monitoringEnabled}
  };
}

export function recommendStrengthening(analysis) {
  const actions=[];
  const map={
    verified_backup:"Create and independently verify an immutable backup with a restore test.",
    recovery_rehearsal:"Rehearse recovery and record measured RTO/RPO and integrity results.",
    monitoring_and_alerting:"Add owner-routed health checks, alert thresholds and incident runbooks.",
    tested_alternative_or_failover:"Design an independent alternative or failover path and test it under controlled failure."
  };
  for (const control of analysis?.missingControls ?? []) if (map[control]) actions.push({control,action:map[control]});
  actions.push({control:"dependency_simplification",action:"Remove unjustified dependencies while preserving required controls and acceptance criteria."});
  actions.push({control:"independent_verification",action:"Have a reviewer independent from the implementer verify the strengthening evidence."});
  return actions;
}
