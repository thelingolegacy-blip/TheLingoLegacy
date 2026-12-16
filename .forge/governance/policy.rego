package forge.governance.g02

import rego.v1

default allow_g02_clearance := false

required_departments := {"core", "web", "mobile", "games", "ai", "backend", "cicd", "governance"}
required_runner_labels := {"self-hosted", "linux", "x64", "lingo-g02"}
required_log_markers := {"G02_SENTINEL=START", "G02_SENTINEL=PASS"}

source_identity_valid if {
  input.source.repository != ""
  input.source.workflow_path != ""
  input.source.workflow_name != ""
  input.source.event != ""
  input.source.ref != ""
  regex.match("^[0-9a-f]{40}$", input.source.commit_sha)
  input.source.run_id > 0
  input.source.run_attempt > 0
  time.parse_rfc3339_ns(input.source.created_at)
}

bootstrap_run_ids := {run.run_id | some run in input.bootstrap_runs}

three_clean_bootstrap_runs if {
  count(input.bootstrap_runs) == 3
  count(bootstrap_run_ids) == 3
  every run in input.bootstrap_runs {
    run.status == "PASS"
    run.run_attempt == 1
    run.retry_count == 0
    run.run_id > 0
    regex.match("^[0-9a-f]{40}$", run.commit_sha)
    run.commit_sha == input.source.commit_sha
  }
}

canonical_runner_valid if {
  input.g02_runner.runner_id > 0
  input.g02_runner.name == "lingo-legacy-g02"
  input.g02_runner.os == "Linux"
  input.g02_runner.architecture == "X64"
  every label in required_runner_labels {
    label in input.g02_runner.labels
  }
}

job_and_sentinel_valid if {
  input.g02_execution.job_id > 0
  count(input.g02_execution.steps) > 0
  some step in input.g02_execution.steps
  step.name == "G02 Sentinel Execution"
  step.conclusion == "success"
  input.g02_execution.sentinel_conclusion == "success"
}

logs_valid if {
  input.g02_execution.logs_retrieved == true
  input.g02_execution.log_bytes > 0
  every marker in required_log_markers {
    marker in input.g02_execution.log_markers
  }
}

artifact_valid if {
  input.g02_execution.artifact_id > 0
  input.g02_execution.artifact_size_bytes > 0
  regex.match("^[0-9a-f]{64}$", input.g02_execution.artifact_sha256)
  input.g02_execution.artifact_downloaded == true
  input.g02_execution.artifact_sha256_verified == true
  input.g02_execution.artifact_files_readable == true
}

cross_source_correlation_valid if {
  input.g02_execution.run_id == input.source.run_id
  input.g02_execution.run_attempt == input.source.run_attempt
  input.g02_execution.commit_sha == input.source.commit_sha
  input.g02_execution.runner_id == input.g02_runner.runner_id
  input.g02_execution.runner_name == input.g02_runner.name
  input.g02_execution.cross_source_correlation == true
  input.g02_execution.exact_commit_match == true
}

all_departments_attested if {
  every dept in required_departments {
    input.department_evidence[dept].status == "PASS"
    input.department_evidence[dept].sha256_verified == true
    input.department_evidence[dept].commit_sha == input.source.commit_sha
  }
}

security_clean if {
  input.security_scan.critical == 0
  input.security_scan.high == 0
  input.security_scan.independently_verified == true
}

provenance_valid if {
  input.provenance.signature_verified == true
  input.provenance.subject_commit == input.source.commit_sha
  input.provenance.issuer != ""
  input.provenance.verifier != ""
}

caller_overrides_absent if {
  not ("HUMAN_AUTHORIZE" in object.keys(input))
  not ("PROTECTED_HOLD" in object.keys(input))
  not ("human_authorize" in object.keys(input))
  not ("protected_hold" in object.keys(input))
  not ("override" in object.keys(input))
  not ("bypass" in object.keys(input))
  not ("HUMAN_AUTHORIZE" in object.keys(object.get(input, "authorization", {})))
  not ("PROTECTED_HOLD" in object.keys(object.get(input, "authorization", {})))
  not ("override" in object.keys(object.get(input, "authorization", {})))
  not ("bypass" in object.keys(object.get(input, "authorization", {})))
}

independent_acceptance if {
  input.review.independent == true
  input.review.decision == "ACCEPTED"
  input.review.reviewer != ""
  input.review.reviewer != input.implementer
  time.parse_rfc3339_ns(input.review.reviewed_at)
}

allow_g02_clearance if {
  caller_overrides_absent
  source_identity_valid
  three_clean_bootstrap_runs
  canonical_runner_valid
  job_and_sentinel_valid
  logs_valid
  artifact_valid
  cross_source_correlation_valid
  all_departments_attested
  security_clean
  provenance_valid
  independent_acceptance
  input.authorization.human_approved == true
  input.authorization.scope == "G02_CLEARANCE_ONLY"
}

violations contains "G02-V00: Caller-settable HUMAN_AUTHORIZE, PROTECTED_HOLD, override, or bypass fields are prohibited." if {
  not caller_overrides_absent
}
violations contains "G02-V01: Exact source/workflow/event/ref/commit/run/attempt identity is incomplete." if {
  not source_identity_valid
}
violations contains "G02-V02: Three consecutive clean bootstrap runs are not verified." if {
  not three_clean_bootstrap_runs
}
violations contains "G02-V03: Canonical G02 runner assignment or labels are not independently verified." if {
  not canonical_runner_valid
}
violations contains "G02-V04: Numeric job ID, instantiated steps, or successful sentinel is missing." if {
  not job_and_sentinel_valid
}
violations contains "G02-V05: Retrievable logs or required sentinel markers are missing." if {
  not logs_valid
}
violations contains "G02-V06: Downloadable artifact, readable files, or independently computed SHA-256 is missing." if {
  not artifact_valid
}
violations contains "G02-V07: Run, job, runner, artifact and exact commit do not correlate." if {
  not cross_source_correlation_valid
}
violations contains "G02-V08: One or more department evidence bundles are missing, invalid, or tied to another commit." if {
  not all_departments_attested
}
violations contains "G02-V09: Critical/high security findings are present or security evidence is not independently verified." if {
  not security_clean
}
violations contains "G02-V10: Signed provenance is absent or not independently verified." if {
  not provenance_valid
}
violations contains "G02-V11: Independent QA acceptance is missing." if {
  not independent_acceptance
}
violations contains "G02-V12: Explicit human G02-only authorization is missing." if {
  not (input.authorization.human_approved == true)
}
