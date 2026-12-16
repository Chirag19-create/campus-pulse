import { useMemo, useState } from 'react';
import { ExternalLink, Search, Sparkles, Star, Users } from 'lucide-react';
import type { StudentProfile, StudentRoleTag } from '../types';
import { getInitials, sanitizeExternalUrl } from '../lib/utils';
import { TiltCard } from './TiltCard';

interface BatchSectionProps {
  students: StudentProfile[];
  onOpenStudio: () => void;
}

const ROLE_TAGS: ('All' | StudentRoleTag)[] = [
  'All',
  'Developer',
  'Designer',
  'Builder',
  'Creator',
  'Music & Art',
  'Athlete',
];

export function BatchSection({ students, onOpenStudio }: BatchSectionProps) {
  const [role, setRole] = useState<'All' | StudentRoleTag>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...students]
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
      .filter((s) => (role === 'All' ? true : s.roleTag === role))
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.handle.toLowerCase().includes(q) ||
          s.bio.toLowerCase().includes(q) ||
          s.featuredProject.toLowerCase().includes(q) ||
          s.skills.some((sk) => sk.toLowerCase().includes(q)),
      );
  }, [students, role, query]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <Users size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              The Batch Showcase
            </h2>
            <p className="section-desc">
              Meet the developers, designers, creators, athletes, and builders in our class — find teammates or discover what everyone’s shipping.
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
                placeholder="Search name, skill, project..."
              />
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenStudio}>
              + Add Classmate
            </button>
          </div>
        </div>

        <div className="filter-bar">
          {ROLE_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`chip ${role === tag ? 'active' : ''}`}
              onClick={() => setRole(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="grid-3">
          {filtered.map((student, idx) => (
            <TiltCard
              key={student.id}
              maxTilt={9}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="card-meta">
                <span className="tag tag-accent">{student.roleTag}</span>
                {student.featured && (
                  <span className="tag">
                    <Star size={11} />
                    Spotlight
                  </span>
                )}
              </div>

              <div className="student-head">
                <div className="avatar" style={{ background: student.avatarColor }}>
                  {student.avatarUrl ? (
                    <img src={sanitizeExternalUrl(student.avatarUrl)} alt={student.name} />
                  ) : (
                    getInitials(student.name)
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.08rem' }}>{student.name}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span className="font-mono">{student.handle}</span> • {student.yearBranch}
                  </div>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--text-muted)' }}>
                {student.bio}
              </p>

              {student.featuredProject && (
                <div className="project-callout">
                  <div
                    style={{
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      color: 'var(--accent)',
                      fontWeight: 700,
                      marginBottom: 2,
                    }}
                  >
                    <Sparkles size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                    Highlight / Project
                  </div>
                  <strong>{student.featuredProject}</strong>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {student.skills.map((skill) => (
                  <span key={skill} className="tag">
                    {skill}
                  </span>
                ))}
              </div>

              {student.currentlyInto && (
                <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                  Currently into: <strong>{student.currentlyInto}</strong>
                </div>
              )}

              <div className="reaction-row">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {student.links.github && (
                    <a
                      href={sanitizeExternalUrl(student.links.github)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      GitHub <ExternalLink size={11} />
                    </a>
                  )}
                  {student.links.linkedin && (
                    <a
                      href={sanitizeExternalUrl(student.links.linkedin)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      LinkedIn <ExternalLink size={11} />
                    </a>
                  )}
                  {student.links.instagram && (
                    <a
                      href={sanitizeExternalUrl(student.links.instagram)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      Instagram <ExternalLink size={11} />
                    </a>
                  )}
                  {student.links.portfolio && (
                    <a
                      href={sanitizeExternalUrl(student.links.portfolio)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      Portfolio <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
