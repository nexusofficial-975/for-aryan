import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, ArrowLeft, Play } from 'lucide-react';
import { evaluateHamsterTap } from '../utils/stageLogic';
import { soundEngine } from '../utils/soundEngine';

interface WhackHamsterProps {
  onComplete: (score: number) => void;
  onExit: () => void;
}

interface HoleState {
  active: boolean;
  hit: boolean;
  missFlash: boolean;
  imageIndex: number;
  spawnId: number;
}

const ROUND_SECONDS = 25;
const HOLE_COUNT = 9;

// Pre-load all hamster images at module level
const HAMSTER_MODULES = import.meta.glob('./hamsters replacement/hamster-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;
const HAMSTER_IMAGES = Object.keys(HAMSTER_MODULES)
  .sort()
  .map((key) => HAMSTER_MODULES[key]);

function createInitialHoles(): HoleState[] {
  return Array.from({ length: HOLE_COUNT }, () => ({
    active: false,
    hit: false,
    missFlash: false,
    imageIndex: 0,
    spawnId: 0,
  }));
}

// Preload all hamster images as Image objects so they're ready instantly
const hamsterImageObjects = HAMSTER_IMAGES.map((src) => {
  const img = new Image();
  img.src = src;
  return img;
});

export function WhackHamster({ onComplete, onExit }: WhackHamsterProps) {
  const [phase, setPhase] = useState<'instructions' | 'playing' | 'complete'>('instructions');
  const [holes, setHoles] = useState<HoleState[]>(createInitialHoles);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);

  // Ensure images are preloaded when component mounts
  useEffect(() => {
    hamsterImageObjects.forEach((img) => {
      if (!img.complete) {
        img.decode?.().catch(() => {});
      }
    });
  }, []);

  // Refs for stable access in callbacks
  const holesRef = useRef(holes);
  const scoreRef = useRef(0);
  const hitsRef = useRef(0);
  const completedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const spawnRef = useRef<number | null>(null);
  const hideTimeoutsRef = useRef<number[]>([]);
  const lastImageRef = useRef(-1);
  const spawnIdCounter = useRef(0);

  // Keep refs in sync with state
  useEffect(() => {
    holesRef.current = holes;
  }, [holes]);

  const clearAllTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (spawnRef.current !== null) {
      window.clearTimeout(spawnRef.current);
      spawnRef.current = null;
    }
    for (const id of hideTimeoutsRef.current) {
      window.clearTimeout(id);
    }
    hideTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Pre-warm the sound engine for punch SFX
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const audio = new Audio(new URL('./hamsters replacement/punch-gaming-sound-effect-hd_RzlG1GE.mp3', import.meta.url).href);
      audio.preload = 'auto';
      audio.volume = 0.55;
    }
  }, []);

  const scheduleNextHamster = useCallback((remainingSecRef: { current: number }) => {
    const delay = 420 + Math.random() * 380;
    spawnRef.current = window.setTimeout(() => {
      if (remainingSecRef.current <= 0) return;

      const imageCount = HAMSTER_IMAGES.length;
      const imageIndex =
        lastImageRef.current < 0 || imageCount < 2
          ? Math.floor(Math.random() * imageCount)
          : (lastImageRef.current + 1 + Math.floor(Math.random() * (imageCount - 1))) % imageCount;
      lastImageRef.current = imageIndex;

      setHoles((prev) => {
        const inactiveIndices = prev
          .map((h, i) => (!h.active && h.spawnId === 0 ? i : -1))
          .filter((i) => i !== -1);
        if (inactiveIndices.length === 0) return prev;
        const chosen = inactiveIndices[Math.floor(Math.random() * inactiveIndices.length)];
        const newSpawnId = ++spawnIdCounter.current;
        const next = prev.map((h, idx) =>
          idx === chosen ? { active: true, hit: false, missFlash: false, imageIndex, spawnId: newSpawnId } : h
        );

        const stayDuration = 760 + Math.random() * 420;
        const hideId = window.setTimeout(() => {
          setHoles((curr) =>
            curr.map((h, idx) =>
              idx === chosen && h.spawnId === newSpawnId
                ? { ...h, active: false, hit: false, spawnId: 0 }
                : h
            )
          );
        }, stayDuration);
        hideTimeoutsRef.current.push(hideId);

        return next;
      });

      scheduleNextHamster(remainingSecRef);
    }, delay);
  }, []);

  const startGame = useCallback(() => {
    clearAllTimers();
    soundEngine.playSfx('click');
    scoreRef.current = 0;
    hitsRef.current = 0;
    completedRef.current = false;
    lastImageRef.current = -1;
    spawnIdCounter.current = 0;
    setScore(0);
    setHits(0);
    setTimeLeft(ROUND_SECONDS);
    setHoles(createInitialHoles());
    setPhase('playing');

    const remainingRef = { current: ROUND_SECONDS };

    timerRef.current = window.setInterval(() => {
      remainingRef.current -= 1;
      setTimeLeft(remainingRef.current);

      if (remainingRef.current <= 0) {
        clearAllTimers();
        setHoles(createInitialHoles());
        setPhase('complete');
        if (!completedRef.current) {
          completedRef.current = true;
          soundEngine.playSfx('win');
          onComplete(scoreRef.current);
        }
      }
    }, 1000);

    scheduleNextHamster(remainingRef);
  }, [clearAllTimers, onComplete, scheduleNextHamster]);

  const handleHoleTap = useCallback((index: number) => {
    if (phase !== 'playing') return;
    
    // Use ref to get current holes state (avoids stale closure)
    const target = holesRef.current[index];
    if (!target) return;
    
    const result = evaluateHamsterTap(target);

    if (result.scored) {
      // Play sound IMMEDIATELY before any state updates
      soundEngine.playSfx('punch');
      
      scoreRef.current += result.pointsDelta;
      hitsRef.current += 1;
      setScore(scoreRef.current);
      setHits(hitsRef.current);
      
      setHoles((prev) =>
        prev.map((h, i) =>
          i === index && h.spawnId === target.spawnId
            ? { ...h, hit: true, active: false }
            : h
        )
      );
      
      // Clear the hit visual after a brief moment
      const clearId = window.setTimeout(() => {
        setHoles((prev) =>
          prev.map((h, i) =>
            i === index && h.spawnId === target.spawnId
              ? { ...h, hit: false, spawnId: 0 }
              : h
          )
        );
      }, 180);
      hideTimeoutsRef.current.push(clearId);
    } else if (!target.active) {
      soundEngine.playSfx('miss');
      setHoles((prev) =>
        prev.map((h, i) => (i === index ? { ...h, missFlash: true } : h))
      );
      const flashId = window.setTimeout(() => {
        setHoles((prev) =>
          prev.map((h, i) => (i === index ? { ...h, missFlash: false } : h))
        );
      }, 200);
      hideTimeoutsRef.current.push(flashId);
    }
  }, [phase]);

  if (phase === 'instructions') {
    return (
      <div className="mx-auto max-w-xl surface-card p-6 sm:p-8 animate-page-enter">
        <div className="flex items-center gap-3 text-xs font-medium tracking-widest text-[#F3D299] uppercase mb-2 animate-shimmer">
          <span className="w-8 h-8 rounded-full bg-[#F3D299]/20 flex items-center justify-center text-[#172B4D] text-xs font-bold">
            01
          </span>
          <span>Reflexes</span>
        </div>
        <h2 className="mt-2 font-display text-3xl font-semibold text-white">
          Whack the Hamster
        </h2>
        <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-white/85">
          <li>1. Funny faces pop up from nine burrows for a brief moment.</li>
          <li>2. Tap or click a face while it is visible to earn +10 points.</li>
          <li>3. Empty burrows give zero points. Beat the 25-second clock!</li>
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="btn-gold inline-flex items-center gap-2 hover-lift"
          >
            <Play className="h-4 w-4" />
            <span>Start Game</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('click');
              onExit();
            }}
            className="btn-ghost inline-flex items-center gap-2 hover-lift"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Arcade</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl surface-card p-4 sm:p-6 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 animate-soft-fade-in">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Whack the Hamster</h2>
          <p className="text-xs text-white/65">Tap the faces before they duck back down</p>
        </div>
        <div className="flex items-center gap-6 tabular-nums">
          <div className="text-right">
            <span className="block text-[11px] font-medium tracking-wider text-white/60 uppercase">
              Score
            </span>
            <span data-testid="whack-score" className="font-mono text-2xl font-semibold text-white animate-heart-beat">
              {score}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] font-medium tracking-wider text-white/60 uppercase">
              Time
            </span>
            <span
              data-testid="whack-timer"
              className={`font-mono text-2xl font-semibold ${
                timeLeft <= 5 && phase === 'playing' ? 'text-[#F3D299] animate-glow-pulse' : 'text-white'
              }`}
            >
              {timeLeft}s
            </span>
          </div>
        </div>
      </div>

      {phase === 'playing' ? (
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
          {holes.map((hole, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleHoleTap(idx)}
              aria-label={hole.active ? `Funny face in burrow ${idx + 1}` : `Empty burrow ${idx + 1}`}
              className={`relative flex h-28 sm:h-32 flex-col items-center justify-end overflow-hidden rounded-2xl border transition-[transform,opacity,border-color,background-color] duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D299] ${
                hole.missFlash
                  ? 'border-[#F3D299]/60 bg-[#0E1B33]'
                  : 'border-white/15 bg-[#132442] hover:border-white/30 hover-lift'
              }`}
            >
              {hole.hit ? (
                <span className="absolute top-2 z-20 font-mono text-xs font-bold text-[#F3D299] animate-soft-fade-in">
                  +10
                </span>
              ) : null}

              <div
                className={`relative z-10 transition-[transform,opacity] duration-150 ${
                  hole.active
                    ? hole.hit
                      ? 'translate-y-2 scale-90'
                      : 'translate-y-0 scale-100'
                      : 'translate-y-16 scale-75 opacity-0'
                }`}
              >
                <img
                  key={hole.spawnId}
                  src={HAMSTER_IMAGES[hole.imageIndex % HAMSTER_IMAGES.length]}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="aspect-square h-20 w-20 rounded-full object-cover ring-2 ring-white/15 shadow-[0_8px_24px_rgba(0,0,0,0.35)] sm:h-24 sm:w-24"
                />
              </div>

              <div
                aria-hidden="true"
                className="relative z-20 h-4 w-4/5 rounded-t-full border-t border-white/20 bg-[#0B1528]"
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-6 surface-card p-6 text-center animate-soft-fade-in">
          <p className="text-xs font-medium tracking-widest text-[#F3D299] uppercase mb-2">
            Time&apos;s Up
          </p>
          <h3 className="mt-1 font-display text-3xl font-semibold text-white">
            Final Score: <span className="tabular-nums">{score}</span>
          </h3>
          <p className="mt-2 text-sm text-white/75">
            You caught {hits} {hits === 1 ? 'face' : 'faces'} across 25 seconds.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startGame}
              className="btn-gold inline-flex items-center gap-2 hover-lift"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('click');
                onExit();
              }}
              className="btn-ghost inline-flex items-center gap-2 hover-lift"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Arcade</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}