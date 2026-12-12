import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

type Config = { organization: string; repositories: { core: string; web: string; enterprise: string }; g02Workflow?: string; liquidators?: { roles?: string[]; adapter?: string } };
const configPath = resolve(process.cwd(), ".lingo/config.json");
const defaults: Config = {
  organization: "thelingolegacy-blip",
  repositories: { core: "thelingolegacy-blip/TheLingoLegacy", web: "thelingolegacy-blip/TheLingoLegacy-Web", enterprise: "thelingolegacy-blip/Lingo-enterprise" },
  g02Workflow: "lingo-legacy-g02",
  liquidators: { roles: ["bots", "workers", "hosts", "supervisors"], adapter: "external-agent-runtime" }
};
function readConfig(): Config {
  if (!existsSync(configPath)) return defaults;
  const loaded = JSON.parse(readFileSync(configPath, "utf8")) as Partial<Config>;
  return { ...defaults, ...loaded, repositories: { ...defaults.repositories, ...loaded.repositories }, liquidators: { ...defaults.liquidators, ...loaded.liquidators } };
}
function cmd(bin: string, args: string[], allowFailure = false): string {
  const result = spawnSync(bin, args, { encoding: "utf8", stdio: ["inherit", "pipe", "pipe"] });
  if (result.error) { if (allowFailure) return ""; throw result.error; }
  if (result.status !== 0 && !allowFailure) throw new Error(result.stderr || `${bin} exited ${result.status}`);
  return (result.stdout || "") + (result.stderr || "");
}
function heading(s: string) { console.log(`\nLINGO LEGACY :: ${s}\n`); }
function help() {
  heading("CLI");
  console.log([
    "Usage: lingo <command> [options]  |  gh lingo <command> [options]",
    "",
    "  init       Create local .lingo/config.json without overwriting",
    "  status     Inspect Core, Web, Enterprise and G02 workflow visibility",
    "  doctor     Check Node.js, Git, GitHub CLI and local configuration",
    "  repair     Show safe repair guidance; --apply permits git fetch/prune only",
    "  github     Pass arguments directly to gh (example: lingo github pr list)",
    "  g02        Inspect recent G02 workflow runs; never dispatches or enables runners",
    "  cloudflare Check Wrangler availability and authentication status",
    "  supabase   Check Supabase CLI availability and local project status",
    "  liquidators Inspect LINGO LIQUIDATORS role map and adapter readiness",
    "  verify     Run local package build/tests and governance checks",
    "  report     Print a timestamped JSON diagnostic report",
    "  release    Evaluate release gates; never deploys or changes production",
    "  help       Show this help",
    "",
    "Safety: read-only by default. No DNS, payment, production, runner-admission,",
    "workflow-dispatch, secret, or release mutation is performed by this CLI."
  ].join("\n"));
}
async function status() {
  const c = readConfig(); heading("STATUS");
  for (const [label, repo] of Object.entries(c.repositories)) {
    const out = cmd("gh", ["repo", "view", repo, "--json", "name,url,defaultBranchRef"], true);
    console.log(`${label.toUpperCase()}: ${out.trim() || "UNAVAILABLE"}`);
  }
  const g02 = cmd("gh", ["run", "list", "--repo", c.repositories.core, "--workflow", c.g02Workflow || "lingo-legacy-g02", "--limit", "5", "--json", "databaseId,status,conclusion,createdAt,url"], true);
  console.log("G02 recent runs:", g02.trim() || "UNAVAILABLE");
}
async function doctor() {
  heading("DOCTOR");
  for (const [bin, args] of [["node", ["--version"]], ["npm", ["--version"]], ["git", ["--version"]], ["gh", ["--version"]], ["wrangler", ["--version"]], ["supabase", ["--version"]]] as [string,string[]][]) {
    const out = cmd(bin, args, true).trim();
    console.log(`${bin}: ${out.split("\n")[0] || "NOT FOUND"}`);
  }
  console.log(`config: ${existsSync(configPath) ? configPath : "not initialized (run lingo init)"}`);
  if (existsSync(configPath)) { try { readConfig(); console.log("config JSON: valid"); } catch { console.log("config JSON: INVALID"); process.exitCode = 1; } }
}
async function init() {
  heading("INIT");
  if (existsSync(configPath)) { console.log(`Preserved existing config: ${configPath}`); return; }
  const { mkdirSync } = await import("node:fs");
  mkdirSync(resolve(process.cwd(), ".lingo"), { recursive: true });
  writeFileSync(configPath, JSON.stringify(defaults, null, 2) + "\n", { flag: "wx" });
  console.log(`Created ${configPath}. Review repository names before use.`);
}
async function github(args: string[]) { heading("GITHUB"); console.log(cmd("gh", args)); }
async function g02() {
  const c = readConfig(); heading("G02 DIAGNOSTICS");
  const raw = cmd("gh", ["run", "list", "--repo", c.repositories.core, "--workflow", c.g02Workflow || "lingo-legacy-g02", "--limit", "10", "--json", "databaseId,status,conclusion,createdAt,url"], true);
  if (!raw.trim()) { console.log("UNVERIFIED: no run data returned. This does not prove runner admission."); return; }
  try {
    const runs = JSON.parse(raw) as Array<{databaseId:number;status:string;conclusion:string|null;url:string}>;
    if (!runs.length) console.log("UNVERIFIED: no matching workflow runs.");
    for (const r of runs) console.log(`run=${r.databaseId} status=${r.status} conclusion=${r.conclusion ?? "pending"} url=${r.url}`);
    console.log("Interpretation: workflow presence is not runner admission; inspect jobs and logs before classifying startup_failure.");
  } catch { console.log(raw); }
}
async function cloudflare() {
  heading("CLOUDFLARE");
  console.log("Wrangler:", cmd("wrangler", ["--version"], true).trim() || "NOT INSTALLED");
  console.log("Authentication check (read-only):", cmd("wrangler", ["whoami"], true).trim() || "NOT AUTHENTICATED / UNAVAILABLE");
}
async function supabase() {
  heading("SUPABASE");
  console.log("Supabase CLI:", cmd("supabase", ["--version"], true).trim() || "NOT INSTALLED");
  console.log("Local status:", cmd("supabase", ["status"], true).trim() || "No local Supabase stack detected; remote database state is not inferred.");
}
async function liquidators(args: string[]) {
  const c = readConfig();
  const configured = c.liquidators ?? defaults.liquidators!;
  heading("LINGO LIQUIDATORS");
  console.log("Adapter:", configured.adapter ?? "external-agent-runtime");
  console.log("Roles:", (configured.roles ?? defaults.liquidators!.roles!).join(", "));
  console.log("Endpoint configured:", process.env.LINGO_LIQUIDATORS_URL ? "yes" : "no");
  console.log("Credential configured:", process.env.LINGO_LIQUIDATORS_TOKEN ? "yes (value hidden)" : "no");
  console.log("Runtime connection: NOT VERIFIED");
  console.log("No agents are started, assigned, or modified by this diagnostic.");
  if (args.includes("--require-config") && (!process.env.LINGO_LIQUIDATORS_URL || !process.env.LINGO_LIQUIDATORS_TOKEN)) {
    console.error("Liquidators adapter configuration is incomplete.");
    process.exitCode = 2;
  }
}
async function repair(args: string[]) {
  heading("SAFE REPAIR");
  console.log("No automatic repair is authorized. Suggested first steps: preserve logs/artifacts; inspect workflow run and job records; verify branch and runner labels; reproduce on GitHub-hosted ubuntu-latest.");
  if (!args.includes("--apply")) { console.log("DRY RUN only. Add --apply to run the limited, non-destructive 'git fetch --all --prune' operation."); return; }
  console.log(cmd("git", ["fetch", "--all", "--prune"]));
}
async function verify() {
  heading("VERIFY");
  const pkg = resolve(process.cwd(), "packages/lingo-cli/package.json");
  if (!existsSync(pkg)) { console.log("Run from repository root or install the CLI package first."); process.exitCode = 1; return; }
  const result = cmd("npm", ["test", "--prefix", "packages/lingo-cli"], true);
  console.log(result);
  console.log("Governance: release remains blocked unless independent G02 acceptance and explicit human authorization are recorded.");
}
async function release() {
  heading("RELEASE GATE");
  const checks = [
    ["G02_ACCEPTED", process.env.G02_ACCEPTED === "true"],
    ["LINGO_RELEASE_AUTHORIZED", process.env.LINGO_RELEASE_AUTHORIZED === "true"],
    ["ROLLBACK_VERIFIED", process.env.ROLLBACK_VERIFIED === "true"]
  ];
  for (const [name, ok] of checks) console.log(`${ok ? "PASS" : "BLOCK"} ${name}`);
  console.log("This command only evaluates local gate declarations. It never deploys, publishes, changes DNS, or moves production traffic.");
  if (checks.some(([,ok]) => !ok)) { console.log("RELEASE: BLOCKED"); process.exitCode = 2; } else console.log("RELEASE: ELIGIBLE FOR SEPARATE HUMAN REVIEW (not released)");
}
async function report() {
  const c = readConfig(); heading("REPORT");
  const report = { generatedAt: new Date().toISOString(), config: c, environment: { node: process.version, platform: process.platform }, governance: { productionHold: true, g02Accepted: process.env.G02_ACCEPTED === "true", releaseAuthorized: process.env.LINGO_RELEASE_AUTHORIZED === "true" } };
  console.log(JSON.stringify(report, null, 2));
}
export async function run(command: string, args: string[]) {
  switch (command) {
    case "help": case "--help": case "-h": help(); break;
    case "init": await init(); break;
    case "status": await status(); break;
    case "doctor": await doctor(); break;
    case "repair": await repair(args); break;
    case "github": await github(args); break;
    case "g02": await g02(); break;
    case "cloudflare": await cloudflare(); break;
    case "supabase": await supabase(); break;
    case "liquidators": await liquidators(args); break;
    case "verify": await verify(); break;
    case "report": await report(); break;
    case "release": await release(); break;
    default: console.error(`Unknown command: ${command}`); help(); process.exitCode = 1;
  }
}
