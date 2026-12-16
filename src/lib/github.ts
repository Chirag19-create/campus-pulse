import type { GitHubPublishConfig, SiteData } from '../types';

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function getExistingFileSha(cfg: GitHubPublishConfig, repoPath: string): Promise<string | undefined> {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${repoPath}?ref=${encodeURIComponent(cfg.branch || 'main')}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
    },
  });
  if (res.status === 404) return undefined;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub lookup failed (${res.status}): ${errText}`);
  }
  const data = (await res.json()) as { sha?: string };
  return data.sha;
}

async function putGitHubFile(
  cfg: GitHubPublishConfig,
  repoPath: string,
  base64Content: string,
  commitMessage: string,
): Promise<void> {
  const sha = await getExistingFileSha(cfg, repoPath);
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${repoPath}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: commitMessage,
      content: base64Content,
      branch: cfg.branch || 'main',
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub commit failed (${res.status}): ${errText}`);
  }
}

export async function publishSiteDataToGitHub(
  cfg: GitHubPublishConfig,
  data: SiteData,
): Promise<void> {
  if (!cfg.owner.trim() || !cfg.repo.trim() || !cfg.token.trim()) {
    throw new Error('Please fill in GitHub Owner, Repository Name, and Personal Access Token.');
  }
  const payload = JSON.stringify(
    { ...data, lastUpdated: new Date().toISOString() },
    null,
    2,
  );
  await putGitHubFile(
    cfg,
    'public/data/site-data.json',
    utf8ToBase64(payload),
    `chore(campus): update site content (${new Date().toLocaleDateString()})`,
  );
}

export async function uploadFileToGitHub(
  cfg: GitHubPublishConfig,
  filename: string,
  base64Content: string,
): Promise<string> {
  if (!cfg.owner.trim() || !cfg.repo.trim() || !cfg.token.trim()) {
    throw new Error('Configure GitHub Owner, Repo, and Token in Publish Settings to upload files online.');
  }
  const safeBase = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'file';
  const finalName = `${Date.now()}-${safeBase}`;
  const repoPath = `public/uploads/${finalName}`;
  await putGitHubFile(
    cfg,
    repoPath,
    base64Content,
    `chore(uploads): add ${safeBase}`,
  );
  return `./uploads/${finalName}`;
}
