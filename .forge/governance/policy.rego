package forge.governance.g02

import rego.v1

default allow_g02_clearance := false

required_departments := {"core", "web", "mobile", "games", "ai", "backend", "cicd", "governance"}

three_clean_bootstrap_runs if {
  count(input.bootstrap_runs) == 3
  every run in input.bootstrap_runs {
    run.status == "PASS"
    run.run_attempt == 1
    run.retry_count == 0
    run.commit_sha != ""
  }
}

canonical_runner_valid if {
  input.g02_runner.runner_id > 0
  input.g02_runner.name == "lingo-legacy-g02"
  input.g02_runner.os == "Linux"
  input.g02_runner.architecture == "X64"
  {"self-hosted", "linux", "x64", "lingo-g02"} == input.g02_runner.labels
}

g02_execution_valid if {
  input.g02_execution.job_id > 0
  input.g02_execution.steps_instantiated == true
  input.g02_execution.sentinel_conclusion == "success"
  input.g02_execution.logs_retrieved == true
  input.g02_execution.artifact_downloaded == true
  input.g02_execution.artifact_sha256_verified == true
  input.g02_execution.cross_source_correlation == true
  input.g02_execution.exact_commit_match == true
}

all_departments_attested if {
  every dept in required_departments {
    input.department_evidence[dept].status == "PASS"
    input.department_evidence[dept].sha256_verified == true
    input.department_evidence[dept].commit_sha == input.candidate_commit_sha
  }
}

security_clean if {
  input.security_scan.critical == 0
  input.security_scan.high == 0
  input.security_scan.independently_verified == true
}

provenance_valid if {
  input.provenance.signature_verified == true
  input.provenance.subject_commit == input.candidate_commit_sha
  input.provenance.issuer != ""
  input.provenance.verifier != ""
}

independent_acceptance if {
  input.review.independent == true
  input.review.decision == "ACCEPTED"
  input.review.reviewer != ""
  input.review.reviewer != input.implementer
}

allow_g02_clearance if {
  three_clean_bootstrap_runs
  canonical_runner_valid
  g02_execution_valid
  all_departments_attested
  security_clean
  provenance_valid
  independent_acceptance
  input.authorization.human_approved == true
  input.authorization.scope == "G02_CLEARANCE_ONLY"
}

violations contains "G02-V01: Three consecutive clean bootstrap runs are not verified." if {
  not three_clean_bootstrap_runs
}
violations contains "G02-V02: Canonical G02 runner assignment is not independently verified." if {
  not canonical_runner_valid
}
violations contains "G02-V03: Required execution, sentinel, logs, artifact, or correlation evidence is missing." if {
  not g02_execution_valid
}
violations contains "G02-V04: One or more department evidence bundles are missing, invalid, or tied to another commit." if {
  not all_departments_attested
}
violations contains "G02-V05: Critical/high security findings are present or security evidence is not independently verified." if {
  not security_clean
}
violations contains "G02-V06: Signed provenance is absent or not independently verified." if {
  not provenance_valid
}
violations contains "G02-V07: Independent QA acceptance is missing." if {
  not independent_acceptance
}
violations contains "G02-V08: Explicit human G02-only authorization is missing." if {
  not (input.authorization.human_approved == true)
}
