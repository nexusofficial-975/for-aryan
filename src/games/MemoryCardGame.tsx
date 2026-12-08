import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Heart, Check } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { assetUrl } from '../utils/assetUrl';

/** 8 different kitten images — each used twice for pairs */
const CAT_IMAGES = [
  assetUrl('/assets/images/kittens/1018095060757941451.webp'),
  assetUrl('/assets/images/kittens/1058134874966152925.webp'),
  assetUrl('/assets/images/kittens/1062075524624783160.webp'),
  assetUrl('/assets/images/kittens/1079667710680497215.webp'),
  assetUrl('/assets/images/kittens/856809897893075212.webp'),
  assetUrl('/assets/images/kittens/beluga%20cat.webp'),
  assetUrl('/assets/images/kittens/jaga%20kebersihan%20lingkungan.webp'),
  assetUrl('/assets/images/kittens/muhehehehehe%F0%9F%98%8E.webp'),
];

interface Card {
  id: number;
  image: string;
  matched: boolean;
  flipped: boolean;
}

interface MemoryCardGameProps {
  onComplete: (moves: number) => void;
  onExit: () => void;
}

const PAIR_COUNT = 8;

function createCards(): Card[] {
  const cards: Card[] = [];
  CAT_IMAGES.forEach((image, i) => {
    cards.push({ id: i * 2, image, matched: false, flipped: false });
    cards.push({ id: i * 2 + 1, image, matched: false, flipped: false });
  });
  return cards.sort(() => Math.random() - 0.5);
}

export function MemoryCardGame({ onComplete, onExit }: MemoryCardGameProps) {
  const [cards, setCards] = useState<Card[]>(createCards());
  const [moves, setMoves] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [firstCardId, setFirstCardId] = useState<number | null>(null);
  const [lockBoard, setLockBoard] = useState(false);
  const [phase, setPhase] = useState<'instructions' | 'playing' | 'complete'>('instructions');

  // Refs to avoid stale closure issues
  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const startGame = useCallback(() => {
    soundEngine.playSfx('click');
    setCards(createCards());
    setMoves(0);
    setMatchedCount(0);
    setFirstCardId(null);
    setLockBoard(false);
    setPhase('playing');
  }, []);

  const flipCard = useCallback(
    (cardId: number) => {
      if (lockBoard) return;

      const card = cardsRef.current.find((c) => c.id === cardId);
      if (!card || card.matched || card.flipped) return;

      // Flip this card
      setCards((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, flipped: true } : c))
      );

      if (firstCardId === null) {
        setFirstCardId(cardId);
      } else {
        const firstCard = cardsRef.current.find((c) => c.id === firstCardId);
        setMoves((prev) => prev + 1);

        if (firstCard?.image === card.image) {
          // Match!
          setCards((prev) =>
            prev.map((c) =>
              c.id === cardId || c.id === firstCardId ? { ...c, matched: true } : c
            )
          );
          setMatchedCount((prev) => prev + 1);
          setFirstCardId(null);
          soundEngine.playSfx('win');

          if (matchedCount + 1 >= PAIR_COUNT) {
            setLockBoard(true);
            setTimeout(() => {
              setPhase('complete');
              onComplete(moves + 1);
            }, 800);
          }
        } else {
          // No match — flip both back after delay
          setLockBoard(true);
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === cardId || c.id === firstCardId ? { ...c, flipped: false } : c
              )
            );
            setFirstCardId(null);
            setLockBoard(false);
          }, 1000);
        }
      }
    },
    [firstCardId, lockBoard, matchedCount, moves, onComplete]
  );

  if (phase === 'instructions') {
    return (
      <div className="mx-auto max-w-xl surface-card p-6 sm:p-8 animate-page-enter">
        <div className="flex items-center gap-3 text-xs font-medium tracking-widest text-[#F3D299] uppercase mb-2 animate-shimmer">
          <span className="w-8 h-8 rounded-full bg-[#F3D299]/20 flex items-center justify-center text-[#172B4D] text-xs font-bold">
            03
          </span>
          <span>Memory</span>
        </div>
        <h2 className="mt-2 font-display text-3xl font-semibold text-white">
          Memory Card Game
        </h2>
        <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-white/85">
          <li>1. Flip two cards at a time to find matching kitten pairs.</li>
          <li>2. Remember where each kitten is to match them faster.</li>
          <li>3. Clear all 8 pairs to win.</li>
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

  if (phase === 'complete') {
    return (
      <div className="mx-auto max-w-xl surface-card p-6 sm:p-8 text-center animate-page-enter">
        <Heart className="mb-3 w-12 h-12 text-[#F3D299] animate-heart-beat" />
        <h2 className="font-display text-3xl font-semibold text-white">
          All Pairs Found!
        </h2>
        <p className="mt-2 text-xl text-white/90">
          You completed it in <span className="text-[#F3D299] font-bold">{moves}</span> moves.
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
    );
  }

  return (
    <div className="mx-auto max-w-2xl surface-card p-4 sm:p-6 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3 animate-soft-fade-in">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Memory Card Game
          </h2>
          <p className="text-xs text-white/65">Find all matching kitten pairs</p>
        </div>
        <div className="flex items-center gap-4 tabular-nums">
          <div className="text-right">
            <span className="block text-[11px] font-medium tracking-wider text-white/60 uppercase">
              Moves
            </span>
            <span className="font-mono text-2xl font-semibold text-white">{moves}</span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] font-medium tracking-wider text-white/60 uppercase">
              Pairs
            </span>
            <span className="font-mono text-2xl font-semibold text-[#F3D299]">
              {matchedCount} / {PAIR_COUNT}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-1.5 p-1 sm:gap-2 sm:p-2">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            disabled={lockBoard || card.matched}
            onClick={() => flipCard(card.id)}
            className={`aspect-square rounded-xl overflow-hidden transition-[transform,opacity,border-color,background-color] duration-500 ${
              card.matched
                ? 'bg-[#F3D299]/20 border-[#F3D299] shadow-[0_0_15px_rgba(243,210,153,0.3)]'
                : card.flipped
                ? 'bg-[#1F3863] border-[#F3D299]/50'
                : 'bg-[#132442] border-white/15 hover:border-[#F3D299]/40 hover-lift'
            }`}
          >
            {card.flipped || card.matched ? (
              <img
                src={card.image}
                alt={`Kitten ${card.id}`}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><text x="50%" y="50%" font-size="40" text-anchor="middle" dy=".35em" fill="%23F3D299">%E2%9D%A4</text></svg>';
                }}
              />
            ) : (
              <Heart className="w-10 h-10 text-[#F3D299]/40" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('click');
            onExit();
          }}
          className="text-xs font-medium text-white/65 underline-offset-4 hover:text-white hover:underline"
        >
          Exit to Arcade
        </button>
      </div>
    </div>
  );
}
