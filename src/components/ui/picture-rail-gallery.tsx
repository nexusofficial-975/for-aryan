"use client";

import { useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";

export type PictureFrameStyle = "black" | "oak" | "white";

export interface PictureRailItem {
  id: string;
  image: string;
  title: string;
  date?: string;
  note?: string;
  composition?: "editorial-left" | "editorial-right" | "panoramic" | "framed-duo";
}

export interface PictureRailGalleryProps extends React.ComponentPropsWithoutRef<"section"> {
  items: PictureRailItem[];
  eyebrow?: string;
  heading?: string;
  caption?: string;
  onImageClick?: (id: string) => void;
  className?: string;
}

export interface PictureRailGalleryLabels {
  front: string;
  back: string;
  close: string;
  open: string;
}

const DEFAULT_LABELS: PictureRailGalleryLabels = {
  front: "Front",
  back: "Back",
  close: "Close",
  open: "Lift to view",
};

export function PictureRailGallery({
  items,
  eyebrow,
  heading,
  caption,
  onImageClick,
  className,
}: PictureRailGalleryProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const openImage = (index: number) => {
    setOpenIndex(index);
  };

  const closeImage = () => {
    setOpenIndex(null);
  };

  return (
    <section ref={contentRef} className={`mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-8 ${className ?? ""}`}>
      {eyebrow && (
        <p className="text-xs font-medium tracking-[0.2em] text-[#F3D299] uppercase mb-2">{eyebrow}</p>
      )}
      {heading && (
        <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl mb-4">{heading}</h1>
      )}
      {caption && (
        <p className="text-base leading-relaxed text-white/75 mb-6">{caption}</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 p-2">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => (openIndex === i ? closeImage() : setOpenIndex(i))}
            className={`aspect-square rounded-xl overflow-hidden border border-white/10 transition-[transform,opacity,border-color,background-color] duration-300 ${openIndex === i ? "border-[#F3D299] shadow-[0_0_25px_rgba(243,210,153,0.4)]" : "bg-[#132442] hover:border-[#F3D299]/50 hover-lift"}`}
          >
            <div className="relative w-full h-full overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover transition-opacity duration-300"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><text x='50%' y='50%' font-size='40' text-anchor='middle' fill='%23F3D299'>%E2%9D%A4</text></svg>";
                }}
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-opacity" />
              <span className="absolute bottom-1 left-1 bg-black/50 px-2 py-0.5 rounded text-[10px] text-white/90">
                {item.title}
              </span>
            </div>
          </button>
        ))}
      </div>

      {openIndex !== null && items[openIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90" onClick={closeImage}>
          <button type="button" onClick={closeImage} className="absolute top-4 right-4 z-50 text-white/60 hover:text-white" aria-label="Close">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="relative max-w-[70vw] max-h-[80vh]">
            <img src={items[openIndex].image} alt={items[openIndex].title} className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl border border-white/20" />
            <div className="mt-4 text-center">
              <h3 className="font-display text-xl font-semibold text-white">{items[openIndex].title}</h3>
              {items[openIndex].date && <p className="text-sm text-white/70">{items[openIndex].date}</p>}
              {items[openIndex].note && <p className="mt-2 text-sm text-white/80">{items[openIndex].note}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function shuffleItems(items: PictureRailItem[]): PictureRailItem[] {
  return [...items].sort(() => Math.random() - 0.5);
}