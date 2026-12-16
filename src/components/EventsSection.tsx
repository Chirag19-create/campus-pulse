import { Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
import type { CampusEvent } from '../types';
import { buildGoogleCalendarUrl, getCountdownParts, sanitizeExternalUrl } from '../lib/utils';
import { TiltCard } from './TiltCard';

interface EventsSectionProps {
  events: CampusEvent[];
  onOpenStudio: () => void;
}

export function EventsSection({ events, onOpenStudio }: EventsSectionProps) {
  const sorted = [...events].sort(
    (a, b) => new Date(a.dateIso).getTime() - new Date(b.dateIso).getTime(),
  );

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <Calendar size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              Deadlines, Exams & Campus Events
            </h2>
            <p className="section-desc">
              Live countdowns so nobody misses a viva, submission, hackathon, or fest night.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenStudio}>
            + Add Event / Deadline
          </button>
        </div>

        <div className="grid-2">
          {sorted.map((evt, idx) => {
            const countdown = getCountdownParts(evt.dateIso);
            const dateObj = new Date(evt.dateIso);
            const formattedDate = Number.isNaN(dateObj.getTime())
              ? evt.dateIso
              : dateObj.toLocaleString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

            return (
              <TiltCard
                key={evt.id}
                maxTilt={6}
                style={{ animationDelay: `${idx * 45}ms` }}
              >
                <div className="card-meta">
                  <span className="tag tag-accent">{evt.category}</span>
                  <span
                    className="tag font-mono"
                    style={{
                      color: countdown.isPast ? 'var(--text-muted)' : 'var(--accent)',
                    }}
                  >
                    <Clock size={12} />
                    {countdown.label}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.15rem' }}>{evt.title}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {evt.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>📅 {formattedDate}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} />
                    {evt.location}
                  </span>
                </div>

                <div className="reaction-row">
                  <a
                    href={buildGoogleCalendarUrl(evt)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-soft"
                  >
                    Add to Google Calendar
                    <ExternalLink size={12} />
                  </a>
                  {evt.rsvpUrl && (
                    <a
                      href={sanitizeExternalUrl(evt.rsvpUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-primary"
                    >
                      Register / RSVP
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
