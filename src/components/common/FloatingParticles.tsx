import { useEffect, useRef, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  delay: number;
}

const COLORS = ['#D98DA3', '#FFFFFF', '#E4AAB9', '#F3D299', '#FFB24D', '#29487D'];

export function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleIdRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initial particles
    const initial: Particle[] = [];
    for (let i = 0; i < 12; i++) {
      particleIdRef.current += 1;
      initial.push({
        id: particleIdRef.current,
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random(),
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.2 - Math.random() * 0.3,
        size: 2 + Math.random() * 4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
        delay: Math.random() * 5,
      });
    }
    setParticles(initial);

    const interval = window.setInterval(() => {
      setParticles((prev) => {
        if (prev.length >= 15) return prev;
        particleIdRef.current += 1;
        return [
          ...prev,
          {
            id: particleIdRef.current,
            x: Math.random() * 100,
            y: 100,
            z: Math.random(),
            vx: (Math.random() - 0.5) * 0.3,
            vy: -0.2 - Math.random() * 0.3,
            size: 2 + Math.random() * 4,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            life: 1,
            delay: 0,
          },
        ];
      });
    }, 800);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (particles.length === 0) return;
    const raf = window.requestAnimationFrame(() => {
      setParticles((prev) => {
        const now = Date.now();
        return prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            life: Math.max(0, p.life - 0.002),
          }))
          .filter((p) => p.life > 0 && p.y > -20);
      });
      window.requestAnimationFrame(() => {});
    });
    return () => window.cancelAnimationFrame(raf);
  }, [particles]);

  if (particles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full blur-sm"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            opacity: Math.max(0, p.life * 0.5),
            filter: 'blur(2px)',
            animation: 'float 6s ease-in-out infinite',
            animationDelay: `${p.delay}s`,
          }}
          aria-hidden="true"
        />
      ))}
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0) translateX(0); }
            33% { transform: translateY(-8px) translateX(4px); }
            66% { transform: translateY(4px) translateX(-4px); }
          }
        `}
      </style>
    </div>
  );
}
