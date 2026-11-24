import { useEffect, useRef, useState, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONTENT } from '../../data/content';

gsap.registerPlugin(ScrollTrigger);

const dotSplit = (text: string) =>
  text.split('').map((char, i) => (
    <span key={i} className="opacity-0 origin-[50%_center] scale-y-0">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));

export function HeroSection() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const monoRef = useRef<HTMLParagraphElement | null>(null);
  const dateRef = useRef<HTMLParagraphElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  const date = useMemo(() => SITE_CONTENT.birthdayDate, []);

  let scrollTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      if (titleRef.current) {
        const chars = titleRef.current.querySelectorAll('span');
        tl.fromTo(
          chars,
          { opacity: 0, y: 40, rotateX: 0, scale: 0.96 },
          { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.32, stagger: 0.04, ease: 'power4.out' }
        );
      }

      if (monoRef.current) {
        tl.fromTo(monoRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0.16);
      }

      if (lineRef.current) {
        tl.fromTo(lineRef.current, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' }, 0.05);
      }

      if (revealRef.current) {
        revealRef.current.style.height = '0';
        revealRef.current.style.overflow = 'hidden';
        tl.fromTo(revealRef.current, { height: 'auto' }, { height: 0, opacity: 0, duration: 0.8, ease: 'power3.out', onComplete: () => { revealRef.current!.style.height = ''; } }, 0);
      }

      scrollTrigger = ScrollTrigger.create({
        trigger: heroRef.current!,
        start: 'top top',
        end: '+=1600',
        onEnter: () => {
          gsap.to(heroRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' });
          tl.fromTo(lineRef.current, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }, 0.35);
        },
        once: true,
      });
    }, []);

    setReady(true);
    return () => {
      ctx.revert();
      if (scrollTrigger) scrollTrigger.kill();
    };
  }, [date]);

  return (
    <section ref={heroRef} className="relative min-h-dvh w-full overflow-hidden bg-transparent pt-10 sm:pt-14" aria-labelledby="hero-title">
      <div className="relative grid min-h-dvh grid-cols-1 grid-rows-[1fr] items-stretch px-4 text-white sm:grid-cols-[minmax(0,1fr)_minmax(220px,320px)] sm:px-6">
        <div className="relative flex items-end pb-6 sm:pb-8 sm:order-2">
          <div className="relative" style={{ width: 'min(86%, 220px)' }}>
            <p ref={dateRef} className="font-display text-lg font-semibold uppercase tracking-[0.25em] text-[#F3D299]">
              {SITE_CONTENT.birthdayDate}
            </p>
            <div ref={lineRef} className="pointer-events-none absolute top-full left-0 -mt-1.5 h-0.5 w-1/3 origin-left rounded-full bg-[#FFB24D] opacity-0" />
          </div>
        </div>

        <div className="relative row-start-1 col-start-2 flex flex-col items-start justify-end gap-2 pb-6 pt-4 pl-2 text-base text-white/80 sm:pt-8 sm:pl-4 sm:text-lg">
          <h1
            id="hero-title"
            ref={titleRef}
            className="font-display [text-wrap:balance] text-5xl font-semibold tracking-tight leading-[0.98] sm:text-6xl lg:text-[3.25rem]"
            style={{ transform: 'rotateX(-14deg) rotateZ(2deg)', transformStyle: 'preserve-3d', opacity: 0 }}
          >
            {dotSplit('Happy 20th Birthday, Aryan')}
          </h1>
          <p ref={monoRef} className="mt-4 font-mono text-xs font-medium text-white/55 sm:text-sm">
            {SITE_CONTENT.recipientName} · constant.
          </p>
        </div>


        <div ref={revealRef} className="sr-only" aria-hidden="true" />
      </div>
    </section>
  );
}
