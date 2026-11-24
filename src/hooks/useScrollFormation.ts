import { useEffect, useRef, useState } from 'react';
import { computeScrollFormation } from '../utils/stageLogic';
import { useReducedMotion } from './useReducedMotion';

/**
 * Scroll-driven forming / deforming animation hook.
 * - Scrolling down smoothly forms progress 0 -> 1.
 * - Scrolling up smoothly reverses/deforms progress 1 -> 0.
 * - Remains static when scrolling stops.
 */
export function useScrollFormation() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState<number>(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const next = computeScrollFormation(rect.top, window.innerHeight);
      setProgress((prev) => (Math.abs(prev - next) < 0.005 ? prev : next));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    // Initial evaluation on mount
    update();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return { ref, progress, reducedMotion };
}
