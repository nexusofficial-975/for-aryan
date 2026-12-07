import { useRef } from 'react';
import { SITE_CONTENT } from '../../data/content';

const HEADLINE_LINES = ['Happy 20th', 'Birthday, Aryan'];

/** Per-word spans for the editorial rise. */
const splitWords = (words: string[], lineIndex: number) =>
  words.map((word, i) => (
    <span
      key={`${lineIndex}-${i}`}
      className="hero-word inline-block"
      style={{ animationDelay: `${120 + (lineIndex * 2 + i) * 90}ms` }}
    >
      {word}&nbsp;
    </span>
  ));

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-dvh w-full items-center overflow-hidden bg-transparent px-5 py-16 text-white sm:px-8"
      aria-labelledby="hero-title"
    >
      {/* Divine gold glow — the single warm light in the dark. */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute -top-1/4 left-1/2 h-[70vh] w-[80vw] max-w-[1100px] -translate-x-1/2 rounded-full opacity-50 blur-[110px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,178,77,0.18) 0%, rgba(243,210,153,0.08) 35%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-8">
        <div>
          {/* Kicker: thin, editorial, gold. */}
          <div className="hero-kicker mb-4 flex items-center gap-4">
            <span className="h-px w-10 bg-[#F3D299]" aria-hidden="true" />
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.32em] text-[#F3D299]">
              {SITE_CONTENT.birthdayDate} · turning twenty
            </p>
          </div>

          {/* Headline: editorial word-rise on an invisible grid. */}
          <h1
            id="hero-title"
            className="font-display text-[clamp(3.5rem,11vw,8.5rem)] font-semibold leading-[1.06] tracking-[-0.02em]"
            aria-label="Happy 20th Birthday, Aryan"
          >
            <span className="block">{splitWords([HEADLINE_LINES[0]], 0)}</span>
            <span className="mt-2 block sm:mt-3">{splitWords(HEADLINE_LINES[1].split(' '), 1)}</span>
          </h1>

          {/* Gold rule that draws across on entry. */}
          <div
            aria-hidden="true"
            className="hero-rule mt-5 h-px w-full max-w-3xl origin-left bg-gradient-to-r from-[#FFB24D] via-[#F3D299]/50 to-transparent"
          />

          {/* Meta line: quiet, understated, bottom-left. */}
          <div className="hero-meta mt-3 flex flex-col gap-1 text-sm text-white/70 sm:flex-row sm:items-baseline sm:gap-6">
            <p className="font-sans">
              For <span className="text-white">{SITE_CONTENT.recipientName}</span> — a night made just for you.
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F3D299]">Twenty · undefined</p>
          </div>

          {/* Mobile-only scroll nudge, kept minimal. */}
          <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.3em] text-white/35 sm:hidden">
            Scroll to begin
          </p>
        </div>

        {/* Side portrait — the one warm image beside the hero. */}
        <figure className="hero-side-photo relative w-full max-w-[320px] justify-self-center lg:max-w-[220px] lg:justify-self-end">
          <img
            src="/assets/images/hero/hero-side.webp"
            alt="Aryan at a celebration in December 2026"
            loading="eager"
            decoding="async"
            className="aspect-[4/3] w-full rounded-2xl border border-[#F3D299]/35 object-cover object-center shadow-[0_18px_60px_rgba(0,0,0,0.35)] sm:aspect-[4/3] lg:aspect-[4/5]"
          />
          <figcaption className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-white/45">
            Aryan · December 2026
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
