import type { ReactNode } from 'react';
import { useScrollFormation } from '../../hooks/useScrollFormation';

interface ScrollFormBlockProps {
  children: ReactNode;
  direction?: 'up' | 'left' | 'right' | 'scale';
  className?: string;
}

/**
 * Wraps content in a deterministic scroll-driven forming/deforming container.
 * Scrolling down forms (progress -> 1); scrolling up reverses (progress -> 0).
 * Remains completely stable when scrolling pauses.
 */
export function ScrollFormBlock({
  children,
  direction = 'up',
  className = '',
}: ScrollFormBlockProps) {
  const { ref, progress, reducedMotion } = useScrollFormation();

  const inv = 1 - progress;
  let transform = 'none';

  if (!reducedMotion) {
    if (direction === 'up') {
      transform = `translate3d(0, ${(inv * 36).toFixed(2)}px, 0) scale(${(0.95 + progress * 0.05).toFixed(4)})`;
    } else if (direction === 'left') {
      transform = `translate3d(${(-inv * 36).toFixed(2)}px, ${(inv * 14).toFixed(2)}px, 0) scale(${(0.96 + progress * 0.04).toFixed(4)})`;
    } else if (direction === 'right') {
      transform = `translate3d(${(inv * 36).toFixed(2)}px, ${(inv * 14).toFixed(2)}px, 0) scale(${(0.96 + progress * 0.04).toFixed(4)})`;
    } else {
      transform = `scale(${(0.92 + progress * 0.08).toFixed(4)})`;
    }
  }

  return (
    <div
      ref={ref}
      data-scroll-progress={progress.toFixed(2)}
      className={className}
      style={{
        opacity: reducedMotion ? 1 : Number((0.55 + progress * 0.45).toFixed(3)),
        transform,
        willChange: reducedMotion ? 'auto' : 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}
