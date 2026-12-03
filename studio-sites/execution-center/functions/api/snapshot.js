const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff"
};

export async function onRequest(context) {
  let main = null;
  let mainError = null;
  let runs = [];
  let runsError = null;

  try {
    const response = await fetch("https://api.github.com/repos/thelingolegacy-blip/TheLingoLegacy/commits/main", {
      headers: {
        "Accept": "application/vnd.github+json",
        "User-Agent": "LINGO-Command-Center-ReadOnly"
      }
    });
    if (!response.ok) {
      throw new Error("GitHub main commit request returned HTTP " + response.status);
    }
    const data = await response.json();
    main = {
      sha: data.sha,
      message: data.commit && data.commit.message ? data.commit.message : null,
      html_url: data.html_url
    };
  } catch (error) {
    mainError = String(error);
  }

  try {
    const response = await fetch("https://api.github.com/repos/thelingolegacy-blip/TheLingoLegacy/actions/runs?per_page=10", {
      headers: {
        "Accept": "application/vnd.github+json",
        "User-Agent": "LINGO-Command-Center-ReadOnly"
      }
    });
    if (!response.ok) {
      throw new Error("GitHub Actions request returned HTTP " + response.status);
    }
    const data = await response.json();
    runs = data.workflow_runs || [];
  } catch (error) {
    runsError = String(error);
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    github: {
      main: main,
      runs: runs,
      pullRequests: [],
      pullRequestInventory: {
        totalOpenPullRequestsObserved: 0,
        pagesRead: 0,
        truncated: false,
        scope: "Open pull request listing not yet enabled in this minimal staging adapter"
      }
    },
    sourceErrors: {
      main: mainError,
      actionsRuns: runsError,
      pullRequests: "Not queried in this minimal staging adapter"
    },
    probes: [],
    limitations: [
      "Public GitHub API reads only.",
      "No credentials, secrets, private repository data, Cloudflare account data or SAAAE authorization data.",
      "No writes, deployments, DNS changes, payments, wallet operations, runner controls or release actions.",
      "Unavailable source data is represented as an error, never as a passing result."
    ]
  };

  return new Response(JSON.stringify(payload), { headers: JSON_HEADERS });
}