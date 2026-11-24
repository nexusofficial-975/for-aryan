import { useEffect, useRef, useState } from 'react';

const HEARTS = ['❤️', '🤍', '💖', '✨', '🕊️'];
const COLORS = [
  'var(--color-pink-primary)',
  'var(--color-pink-secondary)',
  'var(--color-gold-warm)',
  'var(--color-bone)',
];

interface HeartParticle {
  id: number;
  char: string;
  color: string;
  left: number;
  duration: number;
  delay: number;
  size: number;
}

export function HeartField() {
  const [particles, setParticles] = useState<HeartParticle[]>([]);
  const particleIdRef = useRef(0);
  const reducedMotionRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    if (reducedMotionRef.current) return;

    const interval = window.setInterval(() => {
      setParticles((prev) => {
        if (prev.length >= 5) return prev;
        const id = particleIdRef.current++;
        const char = HEARTS[Math.floor(Math.random() * HEARTS.length)];
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const left = Math.random() * 100;
        const duration = 4000 + Math.random() * 4000;
        const delay = Math.random() * 1000;
        const size = 16 + Math.random() * 24;

        return [...prev, { id, char, color, left, duration, delay, size }];
      });
    }, 1800);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (reducedMotionRef.current) return;

    const timeout = window.setTimeout(() => {
      setParticles((prev) => {
        if (prev.length === 0) return prev;
        return prev.slice(1);
      });
    }, 1200);

    return () => window.clearTimeout(timeout);
  });

  if (reducedMotionRef.current || particles.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="heart-particle"
          style={{
            left: `${p.left}%`,
            top: '100vh',
            color: p.color,
            fontSize: `${p.size}px`,
            animationDuration: `${p.duration}ms`,
            animationDelay: `${p.delay}ms`,
            animationName: 'heartDrift',
            animationFillMode: 'forwards',
          }}
          aria-hidden="true"
        >
          {p.char}
        </span>
      ))}
    </div>
  );
}
