import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  BookOpen,
  Coffee,
  ExternalLink,
  Pin,
  Search,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CampusUpdate, ClassPoll, SiteConfig, UpdateCategory } from '../types';
import { formatRelativeDate, sanitizeExternalUrl } from '../lib/utils';
import type { PageTab } from './Navbar';
import { TiltCard } from './TiltCard';

interface PulseSectionProps {
  config: SiteConfig;
  updates: CampusUpdate[];
  poll: ClassPoll;
  votedOptionId: string | null;
  onVotePoll: (optionId: string) => void;
  reactions: Record<string, string[]>;
  onToggleReaction: (updateId: string, emoji: string) => void;
  onNavigate: (tab: PageTab) => void;
  onCopyShareLink: (title: string) => void;
}

const CATEGORIES: ('All' | UpdateCategory)[] = [
  'All',
  'Campus News',
  'Academics & Exams',
  'Events & Fests',
  'Opportunities',
  'Class Buzz',
];

const REACTION_EMOJIS = ['🔥', '💯', '👏', '😭'];

export function PulseSection({
  config,
  updates,
  poll,
  votedOptionId,
  onVotePoll,
  reactions,
  onToggleReaction,
  onNavigate,
  onCopyShareLink,
}: PulseSectionProps) {
  const [selectedCat, setSelectedCat] = useState<'All' | UpdateCategory>('All');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pinnedUpdate = useMemo(() => updates.find((u) => u.pinned) || updates[0], [updates]);

  const filteredUpdates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...updates]
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
      .filter((u) => (selectedCat === 'All' ? true : u.category === selectedCat))
      .filter(
        (u) =>
          !q ||
          u.title.toLowerCase().includes(q) ||
          u.summary.toLowerCase().includes(q) ||
          u.body.toLowerCase().includes(q) ||
          u.author.toLowerCase().includes(q),
      );
  }, [updates, selectedCat, query]);

  const totalVotes = useMemo(
    () =>
      poll.options.reduce(
        (acc, opt) => acc + opt.votes + (votedOptionId === opt.id ? 1 : 0),
        0,
      ),
    [poll.options, votedOptionId],
  );

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-top">
            <div className="hero-card">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="status-chip">
                  <span className="live-dot" />
                  <span>{config.collegeName}</span>
                  <span>•</span>
                  <span>{config.statusMood}</span>
                </div>
                <h1 className="hero-title">{config.heroTitle}</h1>
                <p className="hero-subtitle">{config.heroSubtitle}</p>
              </div>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('study')}
                >
                  <BookOpen size={16} />
                  Open Study Vault
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => onNavigate('batch')}
                >
                  <Users size={16} />
                  Explore The Batch
                </button>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => onNavigate('wheel')}
                >
                  <Coffee size={16} />
                  Who Pays for Chai?
                </button>
                {config.communityLink && (
                  <a
                    href={sanitizeExternalUrl(config.communityLink)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-soft"
                  >
                    <Sparkles size={15} />
                    {config.communityLabel || 'Join Class Group'}
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>

            <div className="poll-card">
              <div>
                <div className="card-meta" style={{ marginBottom: 8 }}>
                  <span className="tag tag-accent">Live Class Poll</span>
                  <span className="font-mono">{totalVotes} votes</span>
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>{poll.question}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {poll.options.map((opt) => {
                    const count = opt.votes + (votedOptionId === opt.id ? 1 : 0);
                    const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`poll-option ${votedOptionId === opt.id ? 'voted' : ''}`}
                        onClick={() => onVotePoll(opt.id)}
                      >
                        <div className="poll-fill" style={{ width: `${pct}%` }} />
                        <span className="poll-label">
                          {votedOptionId === opt.id ? '✓ ' : ''}
                          {opt.label}
                        </span>
                        <span className="poll-pct">{pct}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Tap an option to vote. Edit poll questions anytime in Studio.
              </div>
            </div>
          </div>

          {pinnedUpdate && (
            <div className="pinned-strip">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="pinned-badge">
                  <Pin size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                  Pinned Today
                </span>
                <strong>{pinnedUpdate.title}</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  — {pinnedUpdate.summary}
                </span>
              </div>
              {pinnedUpdate.linkUrl && (
                <button
                  type="button"
                  className="btn btn-sm btn-soft"
                  onClick={() => {
                    if (pinnedUpdate.linkUrl === '#study') onNavigate('study');
                    else if (pinnedUpdate.linkUrl === '#events') onNavigate('events');
                    else if (pinnedUpdate.linkUrl === '#batch') onNavigate('batch');
                    else window.open(sanitizeExternalUrl(pinnedUpdate.linkUrl || ''), '_blank');
                  }}
                >
                  {pinnedUpdate.linkLabel || 'Open'}
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">
                <BellRing size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
                Campus Pulse Feed
              </h2>
              <p className="section-desc">
                Daily updates on lectures, campus fests, internships, and everything our class needs to know.
              </p>
            </div>
            <div className="search-input-wrap">
              <Search size={15} />
              <input
                className="input search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search campus updates..."
              />
            </div>
          </div>

          <div className="filter-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${selectedCat === cat ? 'active' : ''}`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredUpdates.length === 0 ? (
            <div className="card">
              <strong>No updates match your filter.</strong>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Try another category or add a fresh update from the Studio tab.
              </span>
            </div>
          ) : (
            <div className="grid-2">
              {filteredUpdates.map((item, idx) => {
                const isExpanded = expandedId === item.id;
                const itemReacts = reactions[item.id] || [];
                return (
                  <TiltCard
                    key={item.id}
                    maxTilt={6}
                    style={{ animationDelay: `${idx * 45}ms` }}
                  >
                    <div className="card-meta">
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span className="tag tag-accent">{item.category}</span>
                        {item.pinned && (
                          <span className="tag">
                            <Pin size={11} />
                            Pinned
                          </span>
                        )}
                      </div>
                      <span className="font-mono">
                        {item.author} • {formatRelativeDate(item.createdAt)}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.15rem', lineHeight: 1.25 }}>{item.title}</h3>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.93rem' }}>
                      {isExpanded ? item.body || item.summary : item.summary}
                    </p>

                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      {item.body && item.body !== item.summary && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        >
                          {isExpanded ? 'Show less' : 'Read full note'}
                        </button>
                      )}
                      {item.linkUrl && (
                        <button
                          type="button"
                          className="btn btn-sm btn-soft"
                          onClick={() => {
                            if (item.linkUrl === '#study') onNavigate('study');
                            else if (item.linkUrl === '#events') onNavigate('events');
                            else if (item.linkUrl === '#batch') onNavigate('batch');
                            else window.open(sanitizeExternalUrl(item.linkUrl || ''), '_blank');
                          }}
                        >
                          {item.linkLabel || 'Open link'}
                          <ExternalLink size={12} />
                        </button>
                      )}
                    </div>

                    <div className="reaction-row">
                      <div className="reaction-group">
                        {REACTION_EMOJIS.map((emoji) => {
                          const active = itemReacts.includes(emoji);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              className={`react-btn ${active ? 'reacted' : ''}`}
                              onClick={() => onToggleReaction(item.id, emoji)}
                            >
                              {emoji} {active ? '1' : ''}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onCopyShareLink(item.title)}
                        title="Share this update"
                      >
                        <Share2 size={12} />
                        Share
                      </button>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
