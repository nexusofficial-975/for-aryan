import { RotateCcw, Lock } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { soundEngine } from '../utils/soundEngine';
import { assetUrl } from '../utils/assetUrl';

interface FinalMessagePageProps {
  onRestartJourney: () => void;
  onLockExperience: () => void;
}

export function FinalMessagePage({
  onRestartJourney,
  onLockExperience,
}: FinalMessagePageProps) {
  const { finalMessagePage } = SITE_CONTENT;

  return (
    <main
      data-stage="message"
      className="animate-stage-enter mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12"
    >
      <article className="mx-auto w-full surface-modal p-6 sm:p-10 sm:py-12 animate-soft-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#172B4D]/12 pb-3">
          <span className="text-xs font-semibold tracking-[0.2em] text-[#F3D299] uppercase">
            {finalMessagePage.eyebrow}
          </span>
          {finalMessagePage.isPlaceholder ? (
            <span className="text-xs text-white/60">
              Placeholder · Editable in src/data/content.ts
            </span>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)] lg:items-start lg:gap-10">
          {/* First frame: top-left on phones, top of the side column on desktop. */}
          <figure className="order-1 w-[68%] max-w-[260px] self-start lg:order-2 lg:col-start-2 lg:row-start-1 lg:w-auto lg:max-w-none lg:self-auto">
            <img
              src={assetUrl("/assets/images/final/letter-01.webp")}
              alt="Aryan posing at a decorated celebration"
              loading="lazy"
              decoding="async"
              className="aspect-[5/4] w-full rounded-xl border border-[#F3D299]/25 object-cover object-center lg:aspect-[4/5]"
            />
            <figcaption className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.24em] text-white/45">
              One evening
            </figcaption>
          </figure>

          {/* Letter text flows between the two photos on phones. */}
          <div className="order-2 max-w-[62ch] lg:order-1 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {finalMessagePage.heading}
            </h1>

            <div className="mt-6 space-y-5 text-lg leading-[1.75] text-white/95 sm:text-xl">
              {finalMessagePage.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="animate-soft-fade-in" style={{ animationDelay: `${idx * 150}ms` }}>
                  {paragraph}
                </p>
              ))}
            </div>

            <footer className="mt-8 border-t border-[#172B4D]/12 pt-6">
              <p className="font-display text-3xl font-semibold text-white sm:text-4xl">
                {finalMessagePage.closingLine}
              </p>
              <p className="mt-2 text-sm font-medium text-[#F3D299]">
                {finalMessagePage.signatureLine}
              </p>
            </footer>
          </div>

          {/* Second frame: bottom-right on phones, below the first on desktop. */}
          <figure className="order-3 w-[68%] max-w-[260px] self-end lg:order-3 lg:col-start-2 lg:row-start-2 lg:w-auto lg:max-w-none lg:self-auto">
            <img
              src={assetUrl("/assets/images/final/letter-02.webp")}
              alt="Aryan in front of a floral celebration backdrop"
              loading="lazy"
              decoding="async"
              className="aspect-[5/4] w-full rounded-xl border border-[#F3D299]/25 object-cover object-center lg:aspect-[4/5]"
            />
            <figcaption className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.24em] text-white/45">
              Another frame
            </figcaption>
          </figure>
        </div>
      </article>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('click');
            onRestartJourney();
          }}
          className="btn-ghost inline-flex min-h-11 items-center gap-2 text-sm"
        >
          <RotateCcw className="h-4 w-4 text-[#F3D299]" />
          <span>Return to Celebration</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('click');
            onLockExperience();
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white/75 transition-colors hover:border-white/35 hover:text-white"
        >
          <Lock className="h-4 w-4" />
          <span>Lock Screen</span>
        </button>
      </div>
    </main>
  );
}
