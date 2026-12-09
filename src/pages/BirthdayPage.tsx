import { useState } from 'react';
import { ArrowRight, Flame, Sparkles, Wind } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { Cake3DScene } from '../components/cake/Cake3DScene';
import { ScrollFormBlock } from '../components/common/ScrollFormBlock';
import { HeroSection } from '../components/hero/HeroSection';
import { soundEngine } from '../utils/soundEngine';

interface BirthdayPageProps {
  onContinueToArcade: () => void;
  onTriggerConfetti: () => void;
}

type CakePhase = 'lit' | 'blown' | 'wished';

export function BirthdayPage({
  onContinueToArcade,
  onTriggerConfetti,
}: BirthdayPageProps) {
  const [cakePhase, setCakePhase] = useState<CakePhase>('lit');

  const handleBlowCandles = () => {
    if (cakePhase !== 'lit') return;
    soundEngine.playSfx('blow');
    setCakePhase('blown');
  };

  const handleWishMade = () => {
    if (cakePhase !== 'blown') return;
    soundEngine.playSfx('wish');
    soundEngine.playSfx('confetti');
    setCakePhase('wished');
    onTriggerConfetti();
  };

  return (
    <main data-stage="birthday" className="animate-stage-enter pb-12">
      {/* Section 1: Three.js Hero Section */}
      <HeroSection />

      {/* Section 2: Scroll-Driven Forming Birthday Message */}
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <ScrollFormBlock direction="up">
          <div className="surface-card p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#172B4D]/10 pb-3">
              {SITE_CONTENT.birthdayPage.messageTitle && (
                <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                  {SITE_CONTENT.birthdayPage.messageTitle}
                </h2>
              )}
              {SITE_CONTENT.birthdayPage.isMessagePlaceholder ? (
                <span className="text-xs font-medium text-white/60">
                  Placeholder · Editable in src/data/content.ts
                </span>
              ) : null}
            </div>
            <div className="mt-4 max-w-2xl space-y-3 text-base leading-relaxed text-white/90 sm:text-lg">
              {SITE_CONTENT.birthdayPage.messagePlaceholder.map((para, i) => (
                <p key={i} className="animate-soft-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                  {para}
                </p>
              ))}
            </div>
          </div>
        </ScrollFormBlock>
      </section>

      {/* Section 3: Candle Moment with Balloons */}
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="relative">
          {/* Balloons floating near cake */}
          <div className="absolute -top-16 -left-8 sm:-top-24 sm:-left-12">
            <div className="relative animate-balloon-float" style={{ animationDelay: '0s' }}>
              <div className="w-10 h-12 bg-[#F3D299] rounded-full rounded-t-lg shadow-lg rotate-12"></div>
              <div className="w-0.5 h-8 bg-white/40 absolute top-full left-1/2 -translate-x-1/2" />
            </div>
            <div className="relative animate-balloon-float" style={{ animationDelay: '1.2s', left: '40px' }}>
              <div className="w-10 h-12 bg-[#F3D299] rounded-full rounded-t-lg shadow-lg rotate-[-8deg]"></div>
              <div className="w-0.5 h-8 bg-white/40 absolute top-full left-1/2 -translate-x-1/2" />
            </div>
            <div className="relative animate-balloon-float" style={{ animationDelay: '2.4s', left: '80px' }}>
              <div className="w-10 h-12 bg-[#FFB24D] rounded-full rounded-t-lg shadow-lg rotate-5"></div>
              <div className="w-0.5 h-8 bg-white/40 absolute top-full left-1/2 -translate-x-1/2" />
            </div>
          </div>
          <div className="absolute -top-12 -right-8 sm:-top-20 sm:-right-12">
            <div className="relative animate-balloon-float" style={{ animationDelay: '0.6s' }}>
              <div className="w-10 h-12 bg-[#FBE3B3] rounded-full rounded-t-lg shadow-lg rotate-[-10deg]"></div>
              <div className="w-0.5 h-8 bg-white/40 absolute top-full left-1/2 -translate-x-1/2" />
            </div>
            <div className="relative animate-balloon-float" style={{ animationDelay: '1.8s', right: '40px' }}>
              <div className="w-10 h-12 bg-[#F3D299] rounded-full rounded-t-lg shadow-lg rotate-15"></div>
              <div className="w-0.5 h-8 bg-white/40 absolute top-full left-1/2 -translate-x-1/2" />
            </div>
          </div>

          <ScrollFormBlock direction="scale">
            <div className="surface-card p-4 sm:p-6">
              <div className="mx-auto max-w-2xl text-center">
                <p className="text-xs font-medium tracking-[0.2em] text-[#F3D299] uppercase mb-2">
                  Candlelight Moment
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-white sm:text-4xl">
                  {SITE_CONTENT.birthdayPage.cakeSectionTitle}
                </h2>
                <p data-testid="cake-prompt" className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                  {cakePhase === 'lit'
                    ? SITE_CONTENT.birthdayPage.cakePromptInitial
                    : cakePhase === 'blown'
                    ? SITE_CONTENT.birthdayPage.cakePromptWish
                    : SITE_CONTENT.birthdayPage.cakePromptComplete}
                </p>
              </div>

              <div className="mt-6">
                <Cake3DScene
                  candlesLit={cakePhase === 'lit'}
                  onBlowCandles={handleBlowCandles}
                />
              </div>

              <div className="mt-6 flex flex-col items-center justify-center gap-3">
                {cakePhase === 'lit' ? (
                  <button
                    type="button"
                    data-testid="blow-candles-btn"
                    onClick={handleBlowCandles}
                    className="btn-gold inline-flex items-center gap-2 px-8 py-3 text-base"
                  >
                    <Wind className="h-5 w-5" />
                    <span>Blow out candles</span>
                  </button>
                ) : null}

                {cakePhase === 'blown' ? (
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-[#FBE3B3] animate-glow-pulse">
                      <Flame className="h-5 w-5 opacity-60" />
                      <span>Make a wish…</span>
                    </div>
                    <button
                      type="button"
                      data-testid="wish-made-btn"
                      onClick={handleWishMade}
                      className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-base"
                    >
                      <Sparkles className="h-5 w-5 text-[#F3D299]" />
                      <span>Wish made</span>
                    </button>
                  </div>
                ) : null}

                {cakePhase === 'wished' ? (
                  <div className="flex flex-col items-center gap-3">
                    <p className="font-display text-xl font-medium text-[#FBE3B3] animate-soft-fade-in">
                      Happy 20th Birthday, Aryan!
                    </p>
                    <button
                      type="button"
                      data-testid="continue-to-arcade-btn"
                      onClick={() => {
                        soundEngine.playSfx('click');
                        onContinueToArcade();
                      }}
                      className="btn-gold inline-flex items-center gap-2 px-10 py-4 text-base animate-soft-fade-in" style={{ animationDelay: '200ms' }}
                    >
                      <span>Continue to Mini Arcade</span>
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </ScrollFormBlock>
        </div>
      </section>
    </main>
  );
}
