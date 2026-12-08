import { useState } from 'react';
import { ArrowRight, Image as ImageIcon } from 'lucide-react';
import { SITE_CONTENT, type MemoryItem } from '../data/content';
import { ScrollFormBlock } from '../components/common/ScrollFormBlock';
import { soundEngine } from '../utils/soundEngine';

interface MemoriesPageProps {
  onContinueToFinalMessage: () => void;
}

function MemoryVisualFrame({
  memory,
  index,
}: {
  memory: MemoryItem;
  index: number;
}) {
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const showImage = Boolean(memory.image) && !imgFailed;

  if (showImage) {
    return (
      <div className="overflow-hidden surface-card aspect-[4/3]">
        <img
          src={memory.image}
          alt={memory.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      data-testid={`memory-placeholder-${memory.id}`}
      className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#F3D299]/45 bg-[#132442] p-6 text-center animate-glow-pulse"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#1F3863] text-[#F3D299] mb-4">
        <ImageIcon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="font-display text-lg font-medium text-white">
        Memory Photo 0{index + 1}
      </p>
      <p className="mt-1 text-xs text-white/60">
        Placeholder frame for Jiya&apos;s photograph
      </p>
      <p className="mt-3 font-mono text-[11px] text-[#FBE3B3]/80">
        {memory.suggestedAssetPath}
      </p>
    </div>
  );
}

export function MemoriesPage({ onContinueToFinalMessage }: MemoriesPageProps) {
  return (
    <main data-stage="memories" className="animate-stage-enter pb-28">
      {/* Header */}
      <section className="mx-auto max-w-5xl px-5 pt-14 pb-12 sm:px-8 sm:pt-20 animate-soft-fade-in">
        <p className="text-xs font-medium tracking-[0.2em] text-[#F3D299] uppercase mb-2">
          {SITE_CONTENT.memoriesPage.eyebrow}
        </p>
        <h1 className="font-display text-4xl font-semibold text-white sm:text-5xl lg:text-6xl [text-wrap:balance] animate-soft-fade-in">
          {SITE_CONTENT.memoriesPage.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg animate-soft-fade-in">
          {SITE_CONTENT.memoriesPage.intro}
        </p>
      </section>

      {/* Memory Grid */}
      <section className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-8 space-y-20 sm:space-y-28">
        {SITE_CONTENT.memoriesPage.memories.map((memory, index) => {
          const isLeft = memory.composition === 'editorial-left' || memory.composition === 'framed-duo';
          const isPanoramic = memory.composition === 'panoramic';

          if (isPanoramic) {
            return (
              <ScrollFormBlock key={memory.id} direction="scale" revealOnMobile revealDelay={40}>
                <article className="surface-card p-6 sm:p-10">
                  <div className="mx-auto max-w-3xl">
                    <MemoryVisualFrame memory={memory} index={index} />
                    <div className="mt-7 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                      <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                        {memory.title}
                      </h2>
                      {memory.date ? (
                        <span className="text-xs font-medium text-[#F3D299]">{memory.date}</span>
                      ) : null}
                    </div>
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
                      {memory.note}
                    </p>
                  </div>
                </article>
              </ScrollFormBlock>
            );
          }

          return (
            <article key={memory.id} className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10">
              <ScrollFormBlock direction={isLeft ? 'left' : 'right'} className={isLeft ? 'md:col-span-7' : 'md:col-span-7 md:order-2'} revealOnMobile revealDelay={index % 2 === 0 ? 0 : 60}>
                <MemoryVisualFrame memory={memory} index={index} />
              </ScrollFormBlock>
              <ScrollFormBlock direction={isLeft ? 'right' : 'left'} className={isLeft ? 'md:col-span-5' : 'md:col-span-5 md:order-1'} revealOnMobile revealDelay={index % 2 === 0 ? 130 : 190}>
                <div
                  className="surface-card bg-white p-6 sm:p-8 text-[#172B4D]"
                  style={{ backgroundColor: '#FFFFFF', textShadow: 'none' }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#172B4D]/75">
                    <span>0{index + 1}</span>
                    {memory.date && <span>{memory.date}</span>}
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-[#172B4D]">{memory.title}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#172B4D]/85">{memory.note}</p>
                </div>
              </ScrollFormBlock>
            </article>
          );
        })}
      </section>

      {/* Final Transition CTA */}
      <section className="mx-auto mt-8 max-w-3xl px-4 text-center sm:px-6 animate-soft-fade-in">
        <ScrollFormBlock direction="up" revealOnMobile revealDelay={80}>
          <div className="surface-card p-6 sm:p-8">
            <p className="text-xs font-medium tracking-[0.2em] text-[#F3D299] uppercase mb-2">
              Final Chapter
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white sm:text-3xl">
              One Last Page
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Continue to Jiya&apos;s personal birthday letter for your 20th year.
            </p>
            <button
              type="button"
              data-testid="continue-to-message-btn"
              onClick={() => {
                soundEngine.playSfx('click');
                onContinueToFinalMessage();
              }}
              className="btn-primary mt-6 inline-flex items-center gap-2 px-8 py-3 text-base"
            >
              <span>Read Final Message</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </ScrollFormBlock>
      </section>
    </main>
  );
}