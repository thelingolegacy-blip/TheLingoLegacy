const terminal = new Set(["success", "failure", "cancelled", "skipped"]);
export function classifyExecution({ runConclusion, runStatus, jobs = [], workflowRun = {} } = {}) {
  const normalizedJobs = Array.isArray(jobs) ? jobs : [];
  const steps = normalizedJobs.flatMap((job) => Array.isArray(job.steps) ? job.steps : []);
  const failedSteps = steps.filter((step) => step.conclusion === "failure");
  const conclusion = runConclusion ?? workflowRun.conclusion ?? null;
  const status = runStatus ?? workflowRun.status ?? null;

  // Only GitHub's explicit startup_failure conclusion proves this specific
  // admission classification. A generic failed run with no jobs is ambiguous.
  if (conclusion === "startup_failure") {
    return { state: "RUNNER_ADMISSION_FAILURE", gate: "HOLD", reason: "GitHub reported startup_failure before executable job evidence was produced.", jobs: normalizedJobs.length, steps: steps.length };
  }
  if (normalizedJobs.length === 0) {
    return { state: "INSUFFICIENT_EVIDENCE", gate: "HOLD", reason: status === "completed" && conclusion !== "success"
      ? "The run completed without job records; the cause is not established by this evidence."
      : "No executable job records are available to classify this run.", jobs: 0, steps: 0 };
  }
  if (steps.length === 0 && conclusion !== "success") {
    return { state: "RUNNER_OR_JOB_INITIALIZATION_FAILURE", gate: "HOLD", reason: "Jobs were recorded but no executable steps were observed.", jobs: normalizedJobs.length, steps: 0 };
  }
  if (failedSteps.length > 0 || conclusion === "failure") {
    return { state: "EXECUTION_FAILURE", gate: "HOLD", reason: "One or more executable steps or the workflow failed.", jobs: normalizedJobs.length, steps: steps.length, failed_steps: failedSteps.map((s) => s.name ?? "unnamed") };
  }
  if (conclusion === "success" && steps.length > 0) {
    return { state: "EXECUTION_REPORTED_SUCCESS", gate: "HOLD", reason: "Execution completed; independent evidence validation and acceptance are still required.", jobs: normalizedJobs.length, steps: steps.length };
  }
  return { state: "INSUFFICIENT_EVIDENCE", gate: "HOLD", reason: "Execution state cannot be established from the supplied evidence.", jobs: normalizedJobs.length, steps: steps.length };
}
