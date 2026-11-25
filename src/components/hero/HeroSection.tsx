import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../../data/content';

gsap.registerPlugin(ScrollTrigger);

const HEADLINE = 'Happy 20th Birthday, Aryan';

/** Per-word spans for the editorial rise. */
const splitWords = (text: string) =>
  text.split(' ').map((word, i) => (
    <span key={i} className="hero-word inline-block will-change-[transform,opacity]">
      {word}&nbsp;
    </span>
  ));

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      if (kickerRef.current) {
        tl.fromTo(kickerRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, 0);
      }
      if (titleRef.current) {
        tl.fromTo(
          titleRef.current.querySelectorAll('.hero-word'),
          { opacity: 0, yPercent: 115 },
          { opacity: 1, yPercent: 0, duration: 0.9, stagger: 0.075 },
          0.1
        );
      }
      if (ruleRef.current) {
        tl.fromTo(ruleRef.current, { scaleX: 0 }, { scaleX: 1, duration: 0.9 }, 0.35);
      }
      if (metaRef.current) {
        tl.fromTo(metaRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, 0.65);
      }

      gsap.to(glowRef.current, {
        yPercent: -18,
        opacity: 0.9,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current!,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroRef);

    setReady(true);
    return () => ctx.revert();
  }, []);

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
        className="pointer-events-none absolute -top-1/4 left-1/2 h-[70vh] w-[80vw] max-w-[1100px] -translate-x-1/2 rounded-full opacity-50 blur-[110px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,178,77,0.18) 0%, rgba(243,210,153,0.08) 35%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-7xl">
        {/* Kicker: thin, editorial, gold. */}
        <div ref={kickerRef} className="mb-4 flex items-center gap-4 opacity-0">
          <span className="h-px w-10 bg-[#F3D299]" aria-hidden="true" />
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.32em] text-[#F3D299]">
            {SITE_CONTENT.birthdayDate} · turning twenty
          </p>
        </div>

        {/* Headline: editorial word-rise on an invisible grid. */}
        <h1
          id="hero-title"
          ref={titleRef}
          className="font-display max-w-7xl text-[clamp(3.5rem,11vw,8.5rem)] font-semibold leading-[0.95] tracking-[-0.02em]"
          aria-label={HEADLINE}
        >
          {splitWords(HEADLINE)}
        </h1>

        {/* Gold rule that draws across on entry. */}
        <div
          ref={ruleRef}
          aria-hidden="true"
          className="mt-5 h-px w-full max-w-3xl origin-left bg-gradient-to-r from-[#FFB24D] via-[#F3D299]/50 to-transparent"
          style={{ transform: 'scaleX(0)' }}
        />

        {/* Meta line: quiet, understated, bottom-left. */}
        <div
          ref={metaRef}
          className="mt-3 flex flex-col gap-1 text-sm text-white/70 opacity-0 sm:flex-row sm:items-baseline sm:gap-6"
        >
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

      <span className="sr-only" aria-live="polite">{ready ? '' : ''}</span>
    </section>
  );
}
