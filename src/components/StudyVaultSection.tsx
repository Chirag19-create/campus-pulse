import { useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, Search } from 'lucide-react';
import type { StudyResource, StudyType } from '../types';
import { sanitizeExternalUrl } from '../lib/utils';
import { TiltCard } from './TiltCard';

interface StudyVaultSectionProps {
  resources: StudyResource[];
  onOpenStudio: () => void;
}

const STUDY_TYPES: ('All' | StudyType)[] = [
  'All',
  'Notes',
  'PYQs',
  'Assignment',
  'Cheat Sheet',
  'Video / Link',
];

export function StudyVaultSection({ resources, onOpenStudio }: StudyVaultSectionProps) {
  const [selectedType, setSelectedType] = useState<'All' | StudyType>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [query, setQuery] = useState('');

  const subjects = useMemo(() => {
    const set = new Set<string>();
    resources.forEach((r) => {
      if (r.subject.trim()) set.add(r.subject.trim());
    });
    return ['All', ...Array.from(set)];
  }, [resources]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources
      .filter((r) => (selectedType === 'All' ? true : r.type === selectedType))
      .filter((r) => (selectedSubject === 'All' ? true : r.subject === selectedSubject))
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.semester.toLowerCase().includes(q),
      );
  }, [resources, selectedType, selectedSubject, query]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <BookOpen size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              Study Vault
            </h2>
            <p className="section-desc">
              All lecture notes, past-year papers (PYQs), lab files, and cheat sheets organized by subject.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="search-input-wrap">
              <Search size={15} />
              <input
                className="input search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes, subjects, PYQs..."
              />
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenStudio}>
              + Upload Study Work
            </button>
          </div>
        </div>

        <div className="filter-bar" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {STUDY_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`chip ${selectedType === type ? 'active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 180 }}
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            aria-label="Filter by subject"
          >
            {subjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj === 'All' ? 'All Subjects' : subj}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="card">
            <strong>No study files match your search yet.</strong>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Upload a PDF, slides, or Drive link from Studio → Study Vault.
            </span>
          </div>
        ) : (
          <div className="grid-2">
            {filtered.map((item, idx) => {
              const safeUrl = sanitizeExternalUrl(item.url);
              const isLocalUpload = safeUrl.startsWith('./uploads/');
              return (
                <TiltCard
                  key={item.id}
                  maxTilt={6}
                  style={{ animationDelay: `${idx * 45}ms` }}
                >
                  <div className="card-meta">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="tag tag-accent">{item.subject}</span>
                      <span className="tag">{item.type}</span>
                      <span className="tag font-mono">{item.semester}</span>
                    </div>
                    <span className="tag font-mono">{item.format}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: 'var(--accent-soft)',
                        color: 'var(--accent)',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <FileText size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.08rem', lineHeight: 1.25 }}>{item.title}</h3>
                      <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="reaction-row">
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Shared by <strong>{item.uploadedBy}</strong> • {item.updatedAt}
                    </span>
                    <a
                      href={safeUrl}
                      target={isLocalUpload ? undefined : '_blank'}
                      download={isLocalUpload ? '' : undefined}
                      rel="noreferrer"
                      className="btn btn-sm btn-primary"
                    >
                      {isLocalUpload ? <Download size={13} /> : <ExternalLink size={13} />}
                      {isLocalUpload ? 'Download File' : 'Open Resource'}
                    </a>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
