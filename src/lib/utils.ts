import type { CampusEvent } from '../types';

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getCountdownParts(iso: string): {
  label: string;
  isPast: boolean;
  days: number;
  hours: number;
} {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) {
    return { label: 'TBD', isPast: false, days: 0, hours: 0 };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { label: 'Happening / Passed', isPast: true, days: 0, hours: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return { label: `${days}d ${hours}h left`, isPast: false, days, hours };
  if (hours > 0) return { label: `${hours}h ${mins}m left`, isPast: false, days: 0, hours };
  return { label: `${mins}m left`, isPast: false, days: 0, hours: 0 };
}

export function buildGoogleCalendarUrl(evt: CampusEvent): string {
  const start = new Date(evt.dateIso);
  if (Number.isNaN(start.getTime())) return 'https://calendar.google.com/';
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: evt.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: evt.description,
    location: evt.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}
