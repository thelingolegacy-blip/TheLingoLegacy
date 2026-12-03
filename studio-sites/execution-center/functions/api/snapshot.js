const REPO = "thelingolegacy-blip/TheLingoLegacy";
const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff"
};
const MAX_PR_PAGES = 3;
const PAGE_SIZE = 100;

async function github(path) {
  const response = await fetch("https://api.github.com/repos/" + REPO + path, {
    headers: {
      "Accept": "application/vnd.github+json",
      "User-Agent": "LINGO-Command-Center-ReadOnly"
    }
  });
  if (!response.ok) {
    throw new Error("GitHub API HTTP " + response.status + " for " + path);
  }
  return response.json();
}

async function openPullRequests() {
  const all = [];
  let page = 1;
  while (page <= MAX_PR_PAGES) {
    const batch = await github("/pulls?state=open&per_page=" + PAGE_SIZE + "&page=" + page);
    if (!Array.isArray(batch)) {
      throw new Error("GitHub PR endpoint returned an unexpected response");
    }
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
    page += 1;
  }
  return {
    items: all.map(pr => ({
      number: pr.number,
      title: pr.title,
      state: pr.state,
      draft: pr.draft,
      html_url: pr.html_url,
      head_sha: pr.head ? pr.head.sha : null,
      head_branch: pr.head ? pr.head.ref : null,
      updated_at: pr.updated_at
    })),
    pagesRead: Math.min(page, MAX_PR_PAGES),
    truncated: page > MAX_PR_PAGES && all.length === MAX_PR_PAGES * PAGE_SIZE
  };
}

async function probe(path) {
  try {
    const response = await fetch("https://thelingolegacy.com" + path, {
      method: "GET",
      redirect: "manual"
    });
    return {
      path,
      status: response.status,
      ok: response.ok,
      note: response.ok ? "Public GET responded successfully" : "Public GET returned a non-success HTTP status"
    };
  } catch (error) {
    return {
      path,
      status: null,
      ok: false,
      error: String(error),
      note: "Public probe failed before an HTTP response"
    };
  }
}

function settled(result) {
  return result.status === "fulfilled" ? result.value : null;
}

function errorOf(result) {
  return result.status === "rejected" ? String(result.reason) : null;
}

function parseGithubJsonFile(result) {
  const file = settled(result);
  if (!file || !file.content) return null;
  try {
    return JSON.parse(atob(file.content.replace(/\n/g, "")));
  } catch (error) {
    return null;
  }
}

export async function onRequest(context) {
  const requests = [
    github("/commits/main"),
    github("/actions/runs?per_page=10"),
    openPullRequests(),
    probe("/healthz"),
    probe("/api/v1/platform/status"),
    probe("/api/v1/platform/gates"),
    github("/contents/firebase.json"),
    github("/contents/.firebaserc")
  ];
  const results = await Promise.allSettled(requests);
  const main = results[0];
  const actions = results[1];
  const prs = results[2];
  const health = results[3];
  const platform = results[4];
  const gates = results[5];
  const firebase = results[6];
  const firebaserc = results[7];

  const prData = settled(prs);
  const sourceErrors = {
    main: errorOf(main),
    actionsRuns: errorOf(actions),
    pullRequests: errorOf(prs),
    firebaseConfig: errorOf(firebase),
    firebaseProjectAlias: errorOf(firebaserc)
  };

  const probes = [health, platform, gates].map((item, index) => {
    if (item.status === "fulfilled") return item.value;
    const paths = ["/healthz", "/api/v1/platform/status", "/api/v1/platform/gates"];
    return {
      path: paths[index],
      status: null,
      ok: false,
      error: String(item.reason),
      note: "Probe request failed; this is not a passing result"
    };
  });

  for (const entry of Object.entries(sourceErrors)) {
    const source = entry[0];
    const error = entry[1];
    if (error) {
      probes.push({
        path: "github:" + source,
        status: null,
        ok: false,
        error: error,
        note: "Source unavailable; not an empty or successful result"
      });
    }
  }

  const commit = settled(main);
  const runData = settled(actions);
  const firebaseJson = parseGithubJsonFile(firebase);
  const firebaseAlias = parseGithubJsonFile(firebaserc);

  const payload = {
    generatedAt: new Date().toISOString(),
    github: {
      main: commit ? {
        sha: commit.sha,
        message: commit.commit && commit.commit.message ? commit.commit.message : null,
        committedAt: commit.commit && commit.commit.committer ? commit.commit.committer.date : null,
        html_url: commit.html_url
      } : null,
      runs: runData && Array.isArray(runData.workflow_runs) ? runData.workflow_runs : [],
      pullRequests: prData ? prData.items.slice(0, 30) : [],
      pullRequestInventory: {
        totalOpenPullRequestsObserved: prData ? prData.items.length : 0,
        pagesRead: prData ? prData.pagesRead : 0,
        truncated: prData ? prData.truncated : false,
        scope: "Open pull requests only; bounded to three pages"
      }
    },
    sourceErrors: sourceErrors,
    probes: probes,
    firebase: {
      publicDirectory: firebaseJson && firebaseJson.hosting ? firebaseJson.hosting.public || null : null,
      project: firebaseAlias && firebaseAlias.projects ? firebaseAlias.projects.default || null : null
    },
    limitations: [
      "Public GitHub API and public HTTPS GET probes only.",
      "No private repository, runner administration, Cloudflare account, Access, SAAAE or privileged authorization data is queried.",
      "No credentials or secrets are embedded or returned.",
      "No writes, deployments, DNS changes, payments, wallet operations or release actions are available.",
      "Failed sources are explicit errors and must never be treated as passing gates."
    ]
  };

  return new Response(JSON.stringify(payload), { headers: HEADERS });
}