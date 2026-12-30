"use client";

import { useMemo } from "react";
import type { MenuItem } from "@/lib/menu";
import { buildLeaves, type Page } from "@/lib/paginate";
import PageContent from "./PageContent";

export const PAGE_W = 440;
export const PAGE_H = 624;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

interface BookProps {
  pages: Page[];
  /** Continuous flip progress: 0 = closed, 1 = cover fully open, N = last leaf turned. */
  progress: number;
  onItemClick?: (item: MenuItem, categoryTitle: string) => void;
  onGoCategory?: (categoryId: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function Book({ pages, progress, onItemClick, onGoCategory, onPrev, onNext }: BookProps) {
  const leaves = useMemo(() => buildLeaves(pages), [pages]);
  const openT = clamp01(progress); // cover opening fraction
  const shiftX = -PAGE_W / 2 * (1 - openT); // centres the closed cover
  const anyFlipped = progress > 0.02;
  const stackRightVisible = progress < leaves.length - 0.01;
  const stackLeftVisible = progress > 0.98;

  return (
    <div
      className="book-scene relative mx-auto"
      style={{ width: PAGE_W * 2 + 24, height: PAGE_H + 24 }}
      aria-label="Interactive 3D menu book. Use the previous and next controls, category buttons, or scrolling to turn pages."
    >
      <div
        className="book-3d absolute left-1/2 top-2"
        style={{
          width: PAGE_W * 2,
          height: PAGE_H,
          transform: `translateX(calc(-50% + ${shiftX}px))`,
          willChange: "transform",
        }}
      >
        {/* hard boards */}
        <div
          aria-hidden
          className="paper-dark absolute top-[-6px] h-[calc(100%+12px)] rounded-l-[16px] rounded-r-[4px] shadow-book"
          style={{
            right: "50%",
            width: PAGE_W + 10,
            transformOrigin: "right center",
            transform: `scaleX(${Math.max(openT, 0.001)})`,
            opacity: openT > 0.01 ? 1 : 0,
          }}
        />
        <div
          aria-hidden
          className="paper-dark absolute top-[-6px] h-[calc(100%+12px)] rounded-r-[16px] rounded-l-[4px] shadow-book"
          style={{ left: "50%", marginLeft: -4, width: PAGE_W + 10 }}
        />
        {/* gilt line on boards */}
        <div aria-hidden className="absolute inset-y-2 left-1/2 w-px bg-espresso/40" />

        {/* page-block thickness — right stack */}
        {stackRightVisible && (
          <div aria-hidden className="absolute right-[2px] top-[3px] h-[calc(100%-6px)] w-[7px] rounded-r-sm"
            style={{ background: "repeating-linear-gradient(to right, #EFE3CC 0px, #EFE3CC 1px, #D8C09A 1px, #D8C09A 2px)" }} />
        )}
        {/* page-block thickness — left stack */}
        {anyFlipped && stackLeftVisible && (
          <div aria-hidden className="absolute left-[2px] top-[3px] h-[calc(100%-6px)] w-[7px] rounded-l-sm"
            style={{ background: "repeating-linear-gradient(to right, #D8C09A 0px, #D8C09A 1px, #EFE3CC 1px, #EFE3CC 2px)" }} />
        )}

        {/* base board page under everything (seen only at the very end) */}
        <div aria-hidden className="paper-tex absolute right-0 top-0 h-full w-[50%] rounded-r-[14px] rounded-l-[2px] shadow-lift" />

        {/* leaves */}
        {leaves.map((leaf) => {
          const local = clamp01(progress - leaf.index);
          const angle = -180 * easeInOut(local);
          const flipped = local >= 0.99;
          const flipping = local > 0.001 && local < 0.999;
          const z = flipping ? 100 : flipped ? leaf.index + 1 : leaves.length - leaf.index;
          return (
            <div
              key={leaf.index}
              className="leaf absolute top-0 h-full"
              style={{
                left: "50%",
                width: PAGE_W,
                transform: `rotateY(${angle}deg)`,
                zIndex: z,
                willChange: "transform",
              }}
            >
              <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
                <PageContent page={leaf.front} side="right" onItemClick={onItemClick} onGoCategory={onGoCategory} />
              </div>
              <div className="leaf-back absolute inset-0">
                <PageContent page={leaf.back} side="left" onItemClick={onItemClick} onGoCategory={onGoCategory} />
                {/* soft shadow that sweeps as the leaf turns */}
                <div aria-hidden className="pointer-events-none absolute inset-0 rounded-l-[14px] rounded-r-[2px]"
                  style={{ background: flipping ? "linear-gradient(to right, rgba(51,36,26,0.28), transparent 45%)" : "linear-gradient(to right, rgba(51,36,26,0.10), transparent 30%)" }} />
              </div>
              {/* moving cast shadow on the right page while flipping */}
              {flipping && (
                <div aria-hidden className="pointer-events-none absolute inset-0 rounded-r-[14px] rounded-l-[2px]"
                  style={{ background: "linear-gradient(to left, rgba(51,36,26,0.18), transparent 55%)" }} />
              )}
            </div>
          );
        })}

        {/* spine crease when open */}
        {anyFlipped && (
          <div aria-hidden className="pointer-events-none absolute inset-y-[3px] left-1/2 z-[120] w-[26px] -translate-x-1/2"
            style={{ background: "linear-gradient(to right, transparent, rgba(51,36,26,0.16) 42%, rgba(51,36,26,0.22) 50%, rgba(51,36,26,0.16) 58%, transparent)" }} />
        )}
      </div>

      {/* corner click zones (invisible buttons outside the 3D stage) */}
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous page"
        className="group absolute inset-y-6 left-0 z-20 w-[16%] rounded-l-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/70"
      >
        <span className="absolute bottom-10 left-2 flex h-9 w-9 items-center justify-center rounded-full bg-coffee/75 font-serif text-lg text-cream opacity-0 shadow-lift transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">‹</span>
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next page"
        className="group absolute inset-y-6 right-0 z-20 w-[16%] rounded-r-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/70"
      >
        <span className="absolute bottom-10 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-coffee/75 font-serif text-lg text-cream opacity-0 shadow-lift transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">›</span>
      </button>
    </div>
  );
}
