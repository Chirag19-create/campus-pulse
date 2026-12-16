import {
  BookOpen,
  Calendar,
  Camera,
  Coffee,
  Flame,
  Moon,
  PenSquare,
  Share2,
  Sun,
  Users,
} from 'lucide-react';
import type { SiteConfig } from '../types';

export type PageTab = 'pulse' | 'study' | 'batch' | 'memories' | 'events' | 'wheel' | 'studio';

interface NavbarProps {
  config: SiteConfig;
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onShareSite: () => void;
}

const NAV_ITEMS: { id: PageTab; label: string; icon: typeof Flame }[] = [
  { id: 'pulse', label: 'Pulse', icon: Flame },
  { id: 'study', label: 'Study Vault', icon: BookOpen },
  { id: 'batch', label: 'The Batch', icon: Users },
  { id: 'memories', label: 'Memories', icon: Camera },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'wheel', label: 'Chai Wheel', icon: Coffee },
];

export function Navbar({
  config,
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  onShareSite,
}: NavbarProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand" onClick={() => onSelectTab('pulse')} role="button" tabIndex={0}>
          <div className="brand-mark">{config.siteName.slice(0, 2).toUpperCase()}</div>
          <div>
            <div className="brand-title font-display">{config.siteName}</div>
            <div className="brand-sub">{config.batchLabel}</div>
          </div>
        </div>

        <nav className="nav-pills" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-pill ${activeTab === id ? 'active' : ''}`}
              onClick={() => onSelectTab(id)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title="Toggle light/dark mode"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <button type="button" className="btn btn-sm" onClick={onShareSite}>
            <Share2 size={14} />
            Share
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'studio' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => onSelectTab('studio')}
          >
            <PenSquare size={14} />
            Studio
          </button>
        </div>
      </div>

      <div className="mobile-nav">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`chip ${activeTab === id ? 'active' : ''}`}
            onClick={() => onSelectTab(id)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Icon size={13} />
              {label}
            </span>
          </button>
        ))}
      </div>
    </header>
  );
}
