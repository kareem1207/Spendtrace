const AppError = require('../utils/AppError');

async function github(path, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Spendtrace',
    'X-GitHub-Api-Version': '2026-03-10',
  };
  // A token belongs to this request only. Never save it with the workspace.
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }
  try {
    const response = await fetch('https://api.github.com/repos/' + path, {
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 404) {
      throw new AppError(404, 'Repository or deployment unavailable. Check the name and read access.');
    }
    if (response.status === 401) {
      throw new AppError(400, 'GitHub rejected the access token.');
    }
    if (response.status === 429 || response.headers.get('x-ratelimit-remaining') === '0' && !response.ok) {
      throw new AppError(429, 'GitHub rate limit reached. Try again later or use a token.');
    }
    if (response.status === 403) {
      throw new AppError(403, 'GitHub denied access. Check the token’s deployment read permission.');
    }
    if (!response.ok) {
      throw new AppError(502, 'GitHub could not return deployment data. Try again later.');
    }
    return await response.json();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(502, 'Could not reach GitHub. Check the repository and try again.');
  }
}

async function readDeployment(repo, deployment, token) {
  const path = repo + '/deployments/' + deployment.id + '/statuses?per_page=100';
  const statuses = await github(path, token);
  // A successful release can become inactive after another deploy replaces it.
  const success = statuses.find(status => status.state === 'success');
  return {
    githubId: String(deployment.id),
    environment: deployment.environment,
    ref: deployment.ref,
    sha: deployment.sha,
    actor: deployment.creator?.login,
    createdAt: deployment.created_at,
    state: statuses[0]?.state || 'unknown',
    succeededAt: success?.created_at,
  };
}

function history(workspace) {
  return {
    repo: workspace.githubRepo || null,
    syncedAt: workspace.githubSyncedAt || null,
    deployments: workspace.deployments,
  };
}

async function sync(workspace, repo, token) {
  if (!repo) {
    throw new AppError(400, 'Link a repository first.');
  }

  const latest = await github(repo + '/deployments?per_page=20', token);
  const records = new Map();
  if (workspace.githubRepo === repo) {
    for (const item of workspace.deployments) {
      records.set(item.githubId, item);
    }
  }

  // Bound concurrent requests and save only once every status request succeeds.
  for (let index = 0; index < latest.length; index += 4) {
    const batch = latest.slice(index, index + 4);
    const updates = await Promise.all(batch.map(item => readDeployment(repo, item, token)));
    for (const item of updates) {
      const previous = records.get(item.githubId);
      if (!item.succeededAt && previous?.succeededAt) {
        item.succeededAt = previous.succeededAt;
      }
      records.set(item.githubId, item);
    }
  }

  const items = Array.from(records.values());
  items.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  workspace.githubRepo = repo;
  workspace.githubSyncedAt = new Date();
  workspace.deployments = items.slice(0, 200);
  await workspace.save();
  return history(workspace);
}

async function unlink(workspace) {
  workspace.githubRepo = undefined;
  workspace.githubSyncedAt = undefined;
  workspace.deployments = [];
  await workspace.save();
}

module.exports = { sync, unlink, history };
