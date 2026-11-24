import { useEffect, useState } from 'react';

interface PageTransitionProps {
  isTransitioning: boolean;
  pageName: string;
  onTransitionEnd: () => void;
}

const PAGE_LABELS: Record<string, string> = {
  lock: 'Lock Screen',
  birthday: 'Birthday Celebration',
  arcade: 'Mini Arcade',
  memories: 'Moments & Memories',
  message: 'Final Message',
};

export function PageTransition({ isTransitioning, pageName }: PageTransitionProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isTransitioning) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 1500);
    return () => clearTimeout(timer);
  }, [isTransitioning]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#172B4D] flex items-center justify-center pointer-events-none"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 1.5s ease' }}
    >
      <div className="text-center">
        <h2 className="font-display text-3xl font-semibold text-white tracking-widest">
          {PAGE_LABELS[pageName] || pageName}
        </h2>
      </div>
    </div>
  );
}
