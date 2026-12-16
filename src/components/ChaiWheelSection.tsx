import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Coffee,
  Copy,
  Dices,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { StudentProfile } from '../types';
import { TiltCard } from './TiltCard';

interface ChaiWheelSectionProps {
  students: StudentProfile[];
  onNotify: (msg: string) => void;
}

type WheelPresetId = 'chai' | 'hangout' | 'dare';

interface WheelPreset {
  id: WheelPresetId;
  label: string;
  title: string;
  subtitle: string;
  verdictPrefix: string;
  verdictSuffix: string;
  items: string[];
}

const WHEEL_COLORS = [
  '#2563EB',
  '#F97316',
  '#10B981',
  '#8B5CF6',
  '#EC4899',
  '#EAB308',
  '#06B6D4',
  '#EF4444',
  '#6366F1',
  '#14B8A6',
];

const FUNNY_QUIPS = [
  'No excuses, open UPI right now!',
  'Screenshot this and drop it in the class group.',
  'The wheel has spoken. Respect the physics.',
  'Everyone else: order extra bun maska.',
  'Statistically fair. Emotionally devastating.',
];

const PRESETS: WheelPreset[] = [
  {
    id: 'chai',
    label: '☕ Who Pays for Chai?',
    title: 'Who Pays for Chai?',
    subtitle: 'Add the squad sitting at the canteen table and let destiny pick the bill payer.',
    verdictPrefix: '☕ Bill Payer:',
    verdictSuffix: 'is buying chai for everyone!',
    items: ['Aarav', 'Diya', 'Kabir', 'Sana', 'Rohan', 'Meera'],
  },
  {
    id: 'hangout',
    label: '🍕 Hangout Spot',
    title: 'Where Are We Going?',
    subtitle: 'Can’t decide after lectures? Spin once and go wherever it lands.',
    verdictPrefix: '📍 Destination:',
    verdictSuffix: '— pack your bags!',
    items: ['Night Canteen', 'Maggi Point', 'Momos Stall', 'Rooftop Cafe', 'Bowling Alley', 'Main Lawn'],
  },
  {
    id: 'dare',
    label: '🎲 Campus Dare',
    title: 'Truth or Campus Dare',
    subtitle: 'Bored between classes? Spin for a harmless campus dare.',
    verdictPrefix: '🎲 Dare:',
    verdictSuffix: '',
    items: [
      'Buy 1 samosa for the group',
      'Ask a prof a funny question',
      'Sing 10s of a song',
      'Show your last photo',
      'No phone for 30 mins',
      'Compliment a stranger',
    ],
  },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSector(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function playTickSound(audioCtxRef: React.MutableRefObject<AudioContext | null>, enabled: boolean) {
  if (!enabled) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.03);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  } catch {
    // Ignore audio errors
  }
}

function playWinChime(audioCtxRef: React.MutableRefObject<AudioContext | null>, enabled: boolean) {
  if (!enabled) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    const ctx = audioCtxRef.current;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.08;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  } catch {
    // Ignore audio errors
  }
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vRot: number;
}

export function ChaiWheelSection({ students, onNotify }: ChaiWheelSectionProps) {
  const [presetId, setPresetId] = useState<WheelPresetId>('chai');
  const [items, setItems] = useState<string[]>(() => {
    const names = students.map((s) => s.name.split(' ')[0]).filter(Boolean);
    return names.length >= 3 ? names.slice(0, 10) : PRESETS[0].items;
  });
  const [newEntry, setNewEntry] = useState('');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pointerKick, setPointerKick] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [winner, setWinner] = useState<{ label: string; quip: string } | null>(null);
  const [history, setHistory] = useState<{ id: string; mode: string; label: string; time: string }[]>([]);

  const confettiRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const activePreset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) || PRESETS[0],
    [presetId],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function fireConfetti() {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces: ConfettiPiece[] = Array.from({ length: 90 }, () => ({
      x: canvas.width * (0.3 + Math.random() * 0.4),
      y: canvas.height * 0.38,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 13 - 4,
      size: Math.random() * 7 + 5,
      color: WHEEL_COLORS[Math.floor(Math.random() * WHEEL_COLORS.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 14,
    }));

    const start = performance.now();
    function tick(now: number) {
      if (!ctx || !canvas) return;
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.38;
        p.vx *= 0.99;
        p.rot += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });

      if (elapsed < 2200) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  function switchPreset(id: WheelPresetId) {
    if (isSpinning) return;
    setPresetId(id);
    setWinner(null);
    if (id === 'chai') {
      const names = students.map((s) => s.name.split(' ')[0]).filter(Boolean);
      setItems(names.length >= 2 ? names.slice(0, 10) : PRESETS[0].items);
    } else {
      const found = PRESETS.find((p) => p.id === id);
      if (found) setItems(found.items);
    }
  }

  function loadClassmates() {
    if (isSpinning) return;
    const names = students.map((s) => s.name.split(' ')[0]).filter(Boolean);
    if (names.length < 2) {
      onNotify('Add at least 2 classmates in The Batch first!');
      return;
    }
    setItems(names.slice(0, 12));
    setWinner(null);
    onNotify(`Loaded ${Math.min(names.length, 12)} classmates onto the wheel!`);
  }

  function handleAddEntry(e: FormEvent) {
    e.preventDefault();
    const trimmed = newEntry.trim();
    if (!trimmed || isSpinning) return;
    if (items.length >= 14) {
      onNotify('Max 14 slices on the wheel at once for readability.');
      return;
    }
    setItems((prev) => [...prev, trimmed]);
    setNewEntry('');
    setWinner(null);
  }

  function handleRemoveEntry(idx: number) {
    if (isSpinning || items.length <= 2) {
      if (items.length <= 2) onNotify('Keep at least 2 options on the wheel!');
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== idx));
    setWinner(null);
  }

  function spinWheel() {
    if (isSpinning || items.length < 2) return;
    setIsSpinning(true);
    setWinner(null);

    const n = items.length;
    const sliceAngle = 360 / n;
    const startRotation = rotation;
    const extraSpins = 360 * (5 + Math.floor(Math.random() * 3));
    const randomOffset = Math.random() * 360;
    const targetRotation = startRotation + extraSpins + randomOffset;
    const duration = 4300;
    const startTime = performance.now();

    let lastSliceIdx = Math.floor(((360 - (startRotation % 360)) % 360) / sliceAngle) % n;

    function animate(now: number) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3.3);
      const current = startRotation + (targetRotation - startRotation) * eased;
      setRotation(current);

      const theta = (360 - (current % 360) + 360) % 360;
      const currIdx = Math.floor(theta / sliceAngle) % n;
      if (currIdx !== lastSliceIdx) {
        lastSliceIdx = currIdx;
        playTickSound(audioCtxRef, soundOn);
        setPointerKick(true);
        window.setTimeout(() => setPointerKick(false), 75);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        const finalTheta = (360 - (targetRotation % 360) + 360) % 360;
        const winIdx = Math.floor(finalTheta / sliceAngle) % n;
        const chosen = items[winIdx];
        const quip = FUNNY_QUIPS[Math.floor(Math.random() * FUNNY_QUIPS.length)];
        setWinner({ label: chosen, quip });
        setHistory((prev) => [
          {
            id: `${Date.now()}`,
            mode: activePreset.label,
            label: chosen,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.slice(0, 6),
        ]);
        playWinChime(audioCtxRef, soundOn);
        fireConfetti();
      }
    }

    rafRef.current = requestAnimationFrame(animate);
  }

  async function copyVerdict() {
    if (!winner) return;
    const text = `${activePreset.verdictPrefix} ${winner.label} ${activePreset.verdictSuffix} — spun on CampusPulse (${window.location.href})`;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Verdict copied! Paste it in the class WhatsApp group.');
    } catch {
      onNotify(text);
    }
  }

  const sliceAngle = 360 / items.length;

  return (
    <section className="section">
      <canvas ref={confettiRef} className="confetti-canvas" aria-hidden="true" />

      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <Coffee size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              {activePreset.title}
            </h2>
            <p className="section-desc">{activePreset.subtitle}</p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSoundOn((s) => !s)}
              title="Toggle wheel sound effects"
            >
              {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {soundOn ? 'Sound On' : 'Muted'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-soft"
              onClick={loadClassmates}
              disabled={isSpinning}
            >
              <Users size={14} />
              Load Classmates
            </button>
          </div>
        </div>

        <div className="filter-bar">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`chip ${presetId === p.id ? 'active' : ''}`}
              onClick={() => switchPreset(p.id)}
              disabled={isSpinning}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="wheel-layout">
          <div className="wheel-stage">
            <div className={`wheel-pointer ${pointerKick ? 'kick' : ''}`} aria-hidden="true" />

            <div className="wheel-frame">
              <svg
                viewBox="0 0 360 360"
                className="wheel-svg"
                style={{ transform: `rotate(${rotation}deg)` }}
                role="img"
                aria-label="Spin the wheel"
              >
                <circle cx="180" cy="180" r="175" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="4" />
                {items.map((label, idx) => {
                  const startDeg = idx * sliceAngle - 90;
                  const endDeg = (idx + 1) * sliceAngle - 90;
                  const midDeg = startDeg + sliceAngle / 2;
                  const color = WHEEL_COLORS[idx % WHEEL_COLORS.length];
                  const shortLabel = label.length > 15 ? `${label.slice(0, 14)}…` : label;

                  return (
                    <g key={`${label}-${idx}`}>
                      <path
                        d={describeSector(180, 180, 168, startDeg, endDeg)}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="2.5"
                      />
                      <text
                        x="180"
                        y="180"
                        fill="#ffffff"
                        fontSize={items.length > 8 ? '11.5' : '13'}
                        fontWeight="700"
                        fontFamily="Space Grotesk, sans-serif"
                        textAnchor="end"
                        dominantBaseline="middle"
                        transform={`rotate(${midDeg} 180 180) translate(152 0)`}
                        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.45)' }}
                      >
                        {shortLabel}
                      </text>
                    </g>
                  );
                })}
                <circle cx="180" cy="180" r="28" fill="#ffffff" stroke="rgba(0,0,0,0.12)" strokeWidth="3" />
              </svg>

              <button
                type="button"
                className="wheel-center-btn"
                onClick={spinWheel}
                disabled={isSpinning}
              >
                {isSpinning ? '...' : 'SPIN'}
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 18, padding: '12px 26px', fontSize: '0.98rem' }}
              onClick={spinWheel}
              disabled={isSpinning}
            >
              <Dices size={18} />
              {isSpinning ? 'Spinning...' : 'Spin the Wheel!'}
            </button>

            {winner && (
              <TiltCard className="card winner-card" maxTilt={7}>
                <div className="card-meta">
                  <span className="tag tag-accent">
                    <Sparkles size={12} />
                    Official Verdict
                  </span>
                  <button type="button" className="btn btn-sm" onClick={() => void copyVerdict()}>
                    <Copy size={12} />
                    Copy for Group Chat
                  </button>
                </div>
                <h3 style={{ fontSize: '1.45rem' }}>
                  {activePreset.verdictPrefix}{' '}
                  <span style={{ color: 'var(--accent)' }}>{winner.label}</span>{' '}
                  {activePreset.verdictSuffix}
                </h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {winner.quip}
                </p>
              </TiltCard>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div className="card-meta">
                <strong>Customize Slices ({items.length}/14)</strong>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={isSpinning}
                  onClick={() => switchPreset(presetId)}
                >
                  <RotateCcw size={12} />
                  Reset
                </button>
              </div>

              <form onSubmit={handleAddEntry} style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  value={newEntry}
                  onChange={(e) => setNewEntry(e.target.value)}
                  placeholder="Add name, spot, or dare..."
                  disabled={isSpinning}
                />
                <button type="submit" className="btn btn-primary" disabled={isSpinning}>
                  <Plus size={16} />
                  Add
                </button>
              </form>

              <div className="wheel-slice-list">
                {items.map((item, idx) => (
                  <div key={`${item}-${idx}`} className="wheel-slice-chip">
                    <span
                      className="wheel-swatch"
                      style={{ background: WHEEL_COLORS[idx % WHEEL_COLORS.length] }}
                    />
                    <span>{item}</span>
                    <button
                      type="button"
                      className="wheel-remove-btn"
                      onClick={() => handleRemoveEntry(idx)}
                      aria-label={`Remove ${item}`}
                      disabled={isSpinning}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {history.length > 0 && (
              <div className="card">
                <strong style={{ fontSize: '0.95rem' }}>Recent Spins (This Session)</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {history.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: '0.84rem',
                        padding: '7px 10px',
                        borderRadius: 10,
                        background: 'var(--bg-subtle)',
                      }}
                    >
                      <span>
                        <strong>{h.label}</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>({h.mode})</span>
                      </span>
                      <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                        {h.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
