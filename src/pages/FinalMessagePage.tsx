import { RotateCcw, Lock } from 'lucide-react';
import { SITE_CONTENT } from '../data/content';
import { soundEngine } from '../utils/soundEngine';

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
      className="animate-stage-enter mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12"
    >
      <article className="mx-auto w-full max-w-[66ch] surface-modal p-6 sm:p-10 sm:py-12 animate-soft-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#172B4D]/12 pb-3">
          <span className="text-xs font-semibold tracking-[0.2em] text-[#D98DA3] uppercase">
            {finalMessagePage.eyebrow}
          </span>
          {finalMessagePage.isPlaceholder ? (
            <span className="text-xs text-white/60">
              Placeholder · Editable in src/data/content.ts
            </span>
          ) : null}
        </div>

        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {finalMessagePage.heading}
        </h1>

        <div className="mt-6 space-y-5 text-base leading-[1.8] text-white/95 sm:text-lg">
          {finalMessagePage.paragraphs.map((paragraph, idx) => (
            <p key={idx} className="animate-soft-fade-in" style={{ animationDelay: `${idx * 150}ms` }}>
              {paragraph}
            </p>
          ))}
        </div>

        <footer className="mt-8 border-t border-[#172B4D]/12 pt-6">
          <p className="font-display text-2xl font-semibold text-white sm:text-3xl">
            {finalMessagePage.closingLine}
          </p>
          <p className="mt-2 text-sm font-medium text-[#D98DA3]">
            {finalMessagePage.signatureLine}
          </p>
        </footer>
      </article>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('click');
            onRestartJourney();
          }}
          className="btn-ghost inline-flex items-center gap-2 text-sm"
        >
          <RotateCcw className="h-4 w-4 text-[#D98DA3]" />
          <span>Return to Celebration</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playSfx('click');
            onLockExperience();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white/75 transition-colors hover:border-white/35 hover:text-white"
        >
          <Lock className="h-4 w-4" />
          <span>Lock Screen</span>
        </button>
      </div>
    </main>
  );
}
