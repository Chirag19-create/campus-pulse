import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  scale?: number;
  style?: React.CSSProperties;
}

export function TiltCard({
  children,
  className = 'card',
  maxTilt = 8,
  scale = 1.015,
  style,
}: TiltCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [transform, setTransform] = useState<string>('');
  const [glare, setGlare] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  function isInteractiveTiltEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    return !reducedMotion && finePointer;
  }

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    if (!isInteractiveTiltEnabled()) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    setTransform(
      `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`,
    );
    setGlare({ x: px * 100, y: py * 100, active: true });
  }

  function handleMouseLeave() {
    setTransform('');
    setGlare((prev) => ({ ...prev, active: false }));
  }

  return (
    <article
      ref={cardRef}
      className={`${className} tilt-card`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...style,
        transform: transform || undefined,
      }}
    >
      <div
        className="tilt-glare"
        aria-hidden="true"
        style={{
          opacity: glare.active ? 1 : 0,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.04) 45%, transparent 72%)`,
        }}
      />
      {children}
    </article>
  );
}
