const terminal = new Set(["success", "failure", "cancelled", "skipped"]);
export function classifyExecution({ runConclusion, runStatus, jobs = [], workflowRun = {} } = {}) {
  const normalizedJobs = Array.isArray(jobs) ? jobs : [];
  const steps = normalizedJobs.flatMap((job) => Array.isArray(job.steps) ? job.steps : []);
  const failedSteps = steps.filter((step) => step.conclusion === "failure");
  const completedJobs = normalizedJobs.filter((job) => terminal.has(job.status) || terminal.has(job.conclusion));
  const conclusion = runConclusion ?? workflowRun.conclusion ?? null;
  const status = runStatus ?? workflowRun.status ?? null;

  if (conclusion === "startup_failure" || (normalizedJobs.length === 0 && status === "completed" && conclusion !== "success")) {
    return { state: "RUNNER_ADMISSION_FAILURE", gate: "HOLD", reason: "Workflow did not produce executable job evidence.", jobs: normalizedJobs.length, steps: steps.length };
  }
  if (normalizedJobs.length > 0 && steps.length === 0 && conclusion !== "success") {
    return { state: "RUNNER_OR_JOB_INITIALIZATION_FAILURE", gate: "HOLD", reason: "Jobs were recorded but no executable steps were observed.", jobs: normalizedJobs.length, steps: 0 };
  }
  if (failedSteps.length > 0 || conclusion === "failure") {
    return { state: "EXECUTION_FAILURE", gate: "HOLD", reason: "One or more executable steps or the workflow failed.", jobs: normalizedJobs.length, steps: steps.length, failed_steps: failedSteps.map((s) => s.name ?? "unnamed") };
  }
  if (conclusion === "success" && normalizedJobs.length > 0 && steps.length > 0) {
    return { state: "EXECUTION_REPORTED_SUCCESS", gate: "HOLD", reason: "Execution completed; independent evidence validation and acceptance are still required.", jobs: normalizedJobs.length, steps: steps.length };
  }
  return { state: "INSUFFICIENT_EVIDENCE", gate: "HOLD", reason: "Execution state cannot be established from the supplied evidence.", jobs: normalizedJobs.length, steps: steps.length };
}
