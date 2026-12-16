import { Camera, HeartHandshake } from 'lucide-react';
import type { MemoryItem, ShoutoutItem } from '../types';
import { sanitizeExternalUrl } from '../lib/utils';
import { TiltCard } from './TiltCard';

interface MemoriesSectionProps {
  memories: MemoryItem[];
  shoutouts: ShoutoutItem[];
  onOpenStudio: () => void;
}

export function MemoriesSection({ memories, shoutouts, onOpenStudio }: MemoriesSectionProps) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <Camera size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              Memory Wall & Campus Vibes
            </h2>
            <p className="section-desc">
              Hackathon nights, fest moments, class trips, and late-night chai runs captured in one feed.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenStudio}>
            + Add Photo or Shoutout
          </button>
        </div>

        <div className="grid-3">
          {memories.map((mem, idx) => (
            <TiltCard
              key={mem.id}
              maxTilt={9}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="memory-visual" style={{ background: mem.bgGradient }}>
                {mem.imageUrl && (
                  <img src={sanitizeExternalUrl(mem.imageUrl)} alt={mem.title} />
                )}
                <span className="memory-overlay">
                  {mem.tag} • {mem.date}
                </span>
              </div>
              <h3 style={{ fontSize: '1.05rem' }}>{mem.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                {mem.caption}
              </p>
            </TiltCard>
          ))}
        </div>

        <div style={{ marginTop: 38 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">
                <HeartHandshake size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
                Class Shoutouts & Kudos
              </h2>
              <p className="section-desc">
                Thank notes, birthday wishes, study-hero appreciation, and harmless class lore.
              </p>
            </div>
          </div>

          <div className="grid-3">
            {shoutouts.map((s, idx) => (
              <TiltCard
                key={s.id}
                maxTilt={7}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="card-meta">
                  <span className="tag tag-accent">{s.vibe}</span>
                  <span className="font-mono">{s.date}</span>
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 500 }}>“{s.message}”</div>
                <div className="reaction-row">
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    To <strong>{s.to}</strong>
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    — {s.from}
                  </span>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
