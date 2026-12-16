import { useEffect, useState } from 'react';
import { DEFAULT_SITE_DATA } from './data/defaultData';
import type { GitHubPublishConfig, SiteData } from './types';
import {
  checkLocalDevServer,
  clearLocalDraft,
  fetchPublishedSiteData,
  loadGitHubConfig,
  loadLocalDraft,
  loadPollVote,
  loadThemePreference,
  loadUserReactions,
  saveGitHubConfig,
  saveLocalDraft,
  savePollVote,
  saveThemePreference,
  saveToLocalDevServer,
  saveUserReactions,
  uploadToLocalDevServer,
} from './lib/storage';
import { publishSiteDataToGitHub, uploadFileToGitHub } from './lib/github';
import { fileToBase64 } from './lib/utils';
import { Navbar, type PageTab } from './components/Navbar';
import { PulseSection } from './components/PulseSection';
import { StudyVaultSection } from './components/StudyVaultSection';
import { BatchSection } from './components/BatchSection';
import { MemoriesSection } from './components/MemoriesSection';
import { EventsSection } from './components/EventsSection';
import { ChaiWheelSection } from './components/ChaiWheelSection';
import { StudioSection } from './components/StudioSection';

const VALID_TABS: PageTab[] = ['pulse', 'study', 'batch', 'memories', 'events', 'wheel', 'studio'];

function readTabFromHash(): PageTab {
  const hash = window.location.hash.replace('#', '') as PageTab;
  return VALID_TABS.includes(hash) ? hash : 'pulse';
}

export function App() {
  const [data, setData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [hasUnsavedDraft, setHasUnsavedDraft] = useState(false);
  const [activeTab, setActiveTab] = useState<PageTab>(readTabFromHash);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadThemePreference);
  const [isLocalDev, setIsLocalDev] = useState(false);
  const [githubConfig, setGithubConfig] = useState<GitHubPublishConfig>(loadGitHubConfig);
  const [isPublishing, setIsPublishing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, string[]>>(loadUserReactions);
  const [votedOptionId, setVotedOptionId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [published, localAvailable] = await Promise.all([
        fetchPublishedSiteData(),
        checkLocalDevServer(),
      ]);
      if (!active) return;
      setIsLocalDev(localAvailable);
      const draft = loadLocalDraft();
      if (draft) {
        setData(draft);
        setHasUnsavedDraft(true);
        setVotedOptionId(loadPollVote(draft.poll.id));
      } else {
        setData(published);
        setVotedOptionId(loadPollVote(published.poll.id));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', data.config.accentTheme || 'cobalt');
    document.title = `${data.config.siteName} — ${data.config.batchLabel}`;
  }, [data.config.accentTheme, data.config.siteName, data.config.batchLabel]);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3400);
  }

  function selectTab(tab: PageTab) {
    setActiveTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleUpdateData(updater: (prev: SiteData) => SiteData) {
    setData((prev) => {
      const next = { ...updater(prev), lastUpdated: new Date().toISOString() };
      saveLocalDraft(next);
      setHasUnsavedDraft(true);
      return next;
    });
  }

  async function handleSaveLocally() {
    setIsPublishing(true);
    try {
      const res = await saveToLocalDevServer(data);
      if (!res.ok) throw new Error(res.error || 'Local save failed');
      clearLocalDraft();
      setHasUnsavedDraft(false);
      notify('Saved directly to public/data/site-data.json!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save locally');
    } finally {
      setIsPublishing(false);
    }
  }

  async function handlePublishToGitHub(overrideConfig?: GitHubPublishConfig) {
    setIsPublishing(true);
    try {
      await publishSiteDataToGitHub(overrideConfig || githubConfig, data);
      clearLocalDraft();
      setHasUnsavedDraft(false);
      notify('Published live to GitHub! Your static host will update in ~30 seconds.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'GitHub publish failed');
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleUploadFile(file: File): Promise<string | null> {
    try {
      const base64 = await fileToBase64(file);
      if (isLocalDev) {
        const res = await uploadToLocalDevServer(file.name, base64);
        if (!res.ok || !res.url) throw new Error(res.error || 'Upload failed');
        return res.url;
      }
      if (githubConfig.owner && githubConfig.repo && githubConfig.token) {
        return await uploadFileToGitHub(githubConfig, file.name, base64);
      }
      notify(
        'To upload files from the browser, run locally (npm run dev) or configure GitHub Sync in Studio → Site & Publish.',
      );
      return null;
    } catch (err) {
      notify(err instanceof Error ? err.message : 'File upload failed');
      return null;
    }
  }

  async function handleDiscardDraft() {
    clearLocalDraft();
    setHasUnsavedDraft(false);
    const fresh = await fetchPublishedSiteData();
    setData(fresh);
    notify('Reverted to published site data.');
  }

  function handleToggleReaction(updateId: string, emoji: string) {
    setReactions((prev) => {
      const existing = prev[updateId] || [];
      const nextList = existing.includes(emoji)
        ? existing.filter((e) => e !== emoji)
        : [...existing, emoji];
      const next = { ...prev, [updateId]: nextList };
      saveUserReactions(next);
      return next;
    });
  }

  function handleVotePoll(optionId: string) {
    savePollVote(data.poll.id, optionId);
    setVotedOptionId(optionId);
    notify('Vote recorded!');
  }

  async function handleShareSite(customTitle?: string) {
    const shareUrl = window.location.href;
    const shareTitle = customTitle || `${data.config.siteName} — ${data.config.batchLabel}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify('Link copied! Share it in your class group.');
    } catch {
      notify(`Copy this link: ${shareUrl}`);
    }
  }

  return (
    <div>
      <Navbar
        config={data.config}
        activeTab={activeTab}
        onSelectTab={selectTab}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onShareSite={() => void handleShareSite()}
      />

      {hasUnsavedDraft && (
        <div className="draft-banner">
          <div className="container draft-banner-inner">
            <span>
              <strong>Previewing browser draft:</strong> These edits are currently only visible on
              this browser until you save or publish them.
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              {isLocalDev && (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={isPublishing}
                  onClick={() => void handleSaveLocally()}
                >
                  Save to Files
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => selectTab('studio')}
              >
                Open Studio
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        {activeTab === 'pulse' && (
          <PulseSection
            config={data.config}
            updates={data.updates}
            poll={data.poll}
            votedOptionId={votedOptionId}
            onVotePoll={handleVotePoll}
            reactions={reactions}
            onToggleReaction={handleToggleReaction}
            onNavigate={selectTab}
            onCopyShareLink={(title) => void handleShareSite(title)}
          />
        )}

        {activeTab === 'study' && (
          <StudyVaultSection
            resources={data.studyResources}
            onOpenStudio={() => selectTab('studio')}
          />
        )}

        {activeTab === 'batch' && (
          <BatchSection
            students={data.students}
            onOpenStudio={() => selectTab('studio')}
          />
        )}

        {activeTab === 'memories' && (
          <MemoriesSection
            memories={data.memories}
            shoutouts={data.shoutouts}
            onOpenStudio={() => selectTab('studio')}
          />
        )}

        {activeTab === 'events' && (
          <EventsSection
            events={data.events}
            onOpenStudio={() => selectTab('studio')}
          />
        )}

        {activeTab === 'wheel' && (
          <ChaiWheelSection students={data.students} onNotify={notify} />
        )}

        {activeTab === 'studio' && (
          <StudioSection
            data={data}
            isLocalDev={isLocalDev}
            githubConfig={githubConfig}
            hasUnsavedDraft={hasUnsavedDraft}
            isPublishing={isPublishing}
            onUpdateData={handleUpdateData}
            onSaveLocally={handleSaveLocally}
            onPublishToGitHub={handlePublishToGitHub}
            onSaveGitHubConfig={(cfg) => {
              setGithubConfig(cfg);
              saveGitHubConfig(cfg);
            }}
            onUploadFile={handleUploadFile}
            onDiscardDraft={() => void handleDiscardDraft()}
            onNotify={notify}
          />
        )}
      </main>

      <footer className="footer">
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span>
            <strong>{data.config.siteName}</strong> • {data.config.collegeName} ({data.config.batchLabel})
          </span>
          <span className="font-mono" style={{ fontSize: '0.78rem' }}>
            Last updated: {new Date(data.lastUpdated).toLocaleString()}
          </span>
        </div>
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
