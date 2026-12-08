import { ArrowRight, CheckCircle2, Gamepad2, Lock, Music2, Play } from 'lucide-react';
import { ARCADE_GAMES, type GameId } from '../data/games';
import { getCompletionCount, isArcadeUnlocked } from '../utils/stageLogic';
import { WhackHamster } from '../games/WhackHamster';
import { QuizTime } from '../games/QuizTime';
import { MemoryCardGame } from '../games/MemoryCardGame';
import { soundEngine } from '../utils/soundEngine';

interface ArcadePageProps {
  completedGames: Set<GameId>;
  activeGame: GameId | null;
  onSelectGame: (gameId: GameId | null) => void;
  onCompleteGame: (gameId: GameId) => void;
  onContinueToMemories: () => void;
}

export function ArcadePage({
  completedGames,
  activeGame,
  onSelectGame,
  onCompleteGame,
  onContinueToMemories,
}: ArcadePageProps) {
  const completedCount = getCompletionCount(completedGames);
  const unlocked = isArcadeUnlocked(completedGames);

  if (activeGame === 'whack') {
    return (
      <main data-stage="arcade-playing" className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <WhackHamster
          onComplete={() => onCompleteGame('whack')}
          onExit={() => onSelectGame(null)}
        />
      </main>
    );
  }

  if (activeGame === 'quiz') {
    return (
      <main data-stage="arcade-playing" className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <QuizTime
          onComplete={() => onCompleteGame('quiz')}
          onExit={() => onSelectGame(null)}
        />
      </main>
    );
  }

  if (activeGame === 'memory') {
    return (
      <main data-stage="arcade-playing" className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <MemoryCardGame
          onComplete={() => onCompleteGame('memory')}
          onExit={() => onSelectGame(null)}
        />
      </main>
    );
  }

  return (
    <main data-stage="arcade" className="animate-stage-enter mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 border-b border-white/15 pb-4 sm:flex-row sm:items-end sm:justify-between animate-soft-fade-in">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-[#F3D299] uppercase mb-1">
            Birthday Mini Arcade
          </p>
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Three Games to Play
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            Play all three mini-games at least once to unlock the Moments &amp; Memories chapter. Replay any game as often as you like.
          </p>
          <p className="mt-3 inline-flex max-w-xl items-center gap-2 rounded-xl border border-[#F3D299]/35 bg-[#F3D299]/10 px-3 py-2 text-sm font-medium text-[#FBE3B3]">
            <Music2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Since we are gonna play some games, let&apos;s play a banger music.</span>
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-white/15 bg-[#1F3863] px-4 py-2.5 tabular-nums animate-soft-fade-in" style={{ animationDelay: '100ms' }}>
          <span className="block text-[10px] font-medium tracking-wider text-white/60 uppercase">
            Arcade Progress
          </span>
          <span data-testid="arcade-progress" className="mt-0.5 block font-mono text-lg font-semibold text-white">
            {completedCount} / 3 Completed
          </span>
        </div>
      </div>

      {/* 3 Game Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 animate-soft-fade-in" style={{ animationDelay: '200ms' }}>
        {ARCADE_GAMES.map((game) => {
          const isDone = completedGames.has(game.id);
          return (
            <article
              key={game.id}
              data-testid={`game-card-${game.id}`}
              className="flex flex-col justify-between surface-card p-4 sm:p-5 transition-colors hover:border-[#F3D299]/50 group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-mono font-medium text-white/60">
                    {game.number} · {game.accentLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isDone ? 'text-[#F3D299]' : 'text-white/75'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Completed</span>
                      </>
                    ) : (
                      <>
                        <Gamepad2 className="h-4 w-4" />
                        <span>Not Played</span>
                      </>
                    )}
                  </span>
                </div>

                <h2 className="mt-1 font-display text-xl font-semibold text-white sm:text-2xl">
                  {game.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-white/85">
                  {game.tagline}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-white/10">
                <button
                  type="button"
                  data-testid={`play-${game.id}`}
                  onClick={() => {
                    soundEngine.playSfx('click');
                    onSelectGame(game.id);
                  }}
                  className="btn-primary inline-flex items-center gap-2 w-full text-base"
                >
                  <Play className="h-5 w-5 text-[#172B4D]" />
                  <span>{isDone ? 'Play Again' : 'Play Game'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Continue to Memories Gate */}
      <section className="mt-6 surface-card p-4 sm:p-6 animate-soft-fade-in" style={{ animationDelay: '300ms' }}>
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
              {unlocked ? 'Memories Chapter Unlocked' : 'Complete All 3 Games to Continue'}
            </h2>
            <p className="mt-1 text-sm text-white/80">
              {unlocked
                ? 'Every arcade game has been played. Step forward into Moments & Memories.'
                : `${3 - completedCount} ${3 - completedCount === 1 ? 'game' : 'games'} remaining before the Memories page opens.`}
            </p>
          </div>

          <button
            type="button"
            data-testid="continue-to-memories-btn"
            disabled={!unlocked}
            onClick={() => {
              if (!unlocked) return;
              soundEngine.playSfx('click');
              onContinueToMemories();
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-[transform,opacity,background-color,border-color] whitespace-nowrap shrink-0 ${
              unlocked
                ? 'bg-[#F3D299] text-[#172B4D] hover:bg-[#FBE3B3] active:scale-[0.98]'
                : 'cursor-not-allowed border border-white/15 bg-white/5 text-white/40'
            }`}
          >
            {unlocked ? (
              <>
                <span>Continue to Memories</span>
                <ArrowRight className="h-5 w-5" />
              </>
            ) : (
              <>
                <Lock className="h-5 w-5" />
                <span>Locked ({completedCount}/3)</span>
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}
