import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onTriggerConfetti?: () => void;
}

export function HeroSection({ onTriggerConfetti }: HeroSectionProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);

  const [isReady, setIsReady] = useState(false);

  // GSAP text animations
  useEffect(() => {
    if (!isReady) return;

    const tl = gsap.timeline();

    if (titleRef.current) {
      const chars = titleRef.current.querySelectorAll('.char');
      tl.from(chars, {
        y: 120,
        opacity: 0,
        duration: 1.2,
        stagger: 0.04,
        ease: 'power4.out',
      });
    }

    if (subtitleRef.current) {
      const lines = subtitleRef.current.querySelectorAll('.sub-line');
      tl.from(
        lines,
        {
          y: 40,
          opacity: 0,
          duration: 1,
          stagger: 0.15,
          ease: 'power3.out',
        },
        '-=0.6'
      );
    }
  }, [isReady]);

  const splitText = (text: string) =>
    text.split('').map((char, i) => <span key={i} className="char">{char === ' ' ? '\u00A0' : char}</span>);

  return (
    <section ref={contentRef} className="hero-section relative min-h-screen w-full overflow-hidden bg-transparent">
      {/* Content overlay */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-white text-center">
        <h1
          ref={titleRef}
          className="font-display text-6xl font-semibold tracking-tight leading-[1.05] text-white sm:text-7xl lg:text-8xl [text-wrap:balance] mb-4"
        >
          {splitText('Happy 20th Birthday, Aryan')}
        </h1>

        <div ref={subtitleRef} className="max-w-2xl mx-auto text-white/85 sm:text-lg leading-relaxed space-y-3">
          <p className="sub-line">A milestone chapter — twenty years, celebrated one stage at a time.</p>
          <p className="sub-line">Crafted with love by Jiya for her bestest friend.</p>
        </div>
      </div>
    </section>
  );
}
