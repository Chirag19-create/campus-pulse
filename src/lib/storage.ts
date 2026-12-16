import { DEFAULT_SITE_DATA } from '../data/defaultData';
import type { GitHubPublishConfig, SiteData } from '../types';

const DRAFT_STORAGE_KEY = 'campus_pulse_studio_draft_v1';
const GITHUB_CONFIG_KEY = 'campus_pulse_github_config_v1';
const THEME_KEY = 'campus_pulse_theme_v1';
const REACTIONS_KEY = 'campus_pulse_reactions_v1';
const POLL_VOTE_KEY = 'campus_pulse_poll_vote_v1';

export async function fetchPublishedSiteData(): Promise<SiteData> {
  try {
    const res = await fetch(`./data/site-data.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = (await res.json()) as SiteData;
    if (!parsed || !parsed.config || !Array.isArray(parsed.updates)) {
      return DEFAULT_SITE_DATA;
    }
    return parsed;
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function loadLocalDraft(): SiteData | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SiteData;
    return parsed?.config ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalDraft(data: SiteData): void {
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
}

export function clearLocalDraft(): void {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}

export async function checkLocalDevServer(): Promise<boolean> {
  try {
    const res = await fetch('/__studio/health', { cache: 'no-store' });
    if (!res.ok) return false;
    const json = (await res.json()) as { ok?: boolean };
    return Boolean(json.ok);
  } catch {
    return false;
  }
}

export async function saveToLocalDevServer(data: SiteData): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/__studio/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return (await res.json()) as { ok: boolean; error?: string };
}

export async function uploadToLocalDevServer(
  filename: string,
  base64: string,
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const res = await fetch('/__studio/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename, base64 }),
  });
  return (await res.json()) as { ok: boolean; url?: string; error?: string };
}

export function loadGitHubConfig(): GitHubPublishConfig {
  try {
    const raw = localStorage.getItem(GITHUB_CONFIG_KEY);
    if (!raw) return { owner: '', repo: '', branch: 'main', token: '' };
    const parsed = JSON.parse(raw) as Partial<GitHubPublishConfig>;
    return {
      owner: parsed.owner || '',
      repo: parsed.repo || '',
      branch: parsed.branch || 'main',
      token: parsed.token || '',
    };
  } catch {
    return { owner: '', repo: '', branch: 'main', token: '' };
  }
}

export function saveGitHubConfig(cfg: GitHubPublishConfig): void {
  localStorage.setItem(GITHUB_CONFIG_KEY, JSON.stringify(cfg));
}

export function loadThemePreference(): 'light' | 'dark' {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function loadUserReactions(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(REACTIONS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export function saveUserReactions(map: Record<string, string[]>): void {
  localStorage.setItem(REACTIONS_KEY, JSON.stringify(map));
}

export function loadPollVote(pollId: string): string | null {
  try {
    const raw = localStorage.getItem(POLL_VOTE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { pollId?: string; optionId?: string };
    return parsed.pollId === pollId ? parsed.optionId || null : null;
  } catch {
    return null;
  }
}

export function savePollVote(pollId: string, optionId: string): void {
  localStorage.setItem(POLL_VOTE_KEY, JSON.stringify({ pollId, optionId }));
}
