"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Flame, ListOrdered, X } from "lucide-react";
import type { MenuData, MenuItem } from "@/lib/menu";
import { formatPrice } from "@/lib/menu";
import { buildLeaves, buildPages, categoryAtLeaf } from "@/lib/paginate";
import Book, { PAGE_H, PAGE_W } from "./Book";
import Host, { hostLine, type Gesture } from "./Host";
import MenuListView from "./MenuListView";

interface Zoomed { item: MenuItem; categoryTitle: string }

export default function Experience({ menu }: { menu: MenuData }) {
  const pages = useMemo(() => buildPages(menu), [menu]);
  const leaves = useMemo(() => buildLeaves(pages), [pages]);
  const leafCount = leaves.length;

  const [mode, setMode] = useState<"book" | "list">("book");
  const [progress, setProgress] = useState(0);
  const [zoomed, setZoomed] = useState<Zoomed | null>(null);
  const [scale, setScale] = useState(1);

  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const sectionHeightVh = leafCount + 1.4; // one pin per leaf + breathing room

  /* --- responsive book scale --- */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const hostAllowance = window.innerWidth >= 1024 ? 300 : 0;
      const avail = Math.max(280, w - hostAllowance - 16);
      setScale(Math.min(1, avail / (PAGE_W * 2 + 24)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [mode]);

  /* --- scroll-driven page turns --- */
  useEffect(() => {
    if (mode !== "book") return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const total = el.offsetHeight - vh;
        const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
        setProgress((scrolled / Math.max(total, 1)) * leafCount);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [mode, leafCount]);

  const scrollToProgress = useCallback((target: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + (Math.min(Math.max(target, 0), leafCount) / leafCount) * total + 2;
    window.scrollTo({ top: y, behavior: "smooth" });
  }, [leafCount]);

  const goToCategory = useCallback((categoryId: string) => {
    const pageIdx = pages.findIndex((p) => p.kind === "category" && p.category.id === categoryId);
    if (pageIdx < 0) return;
    // even page = right side of leaf floor(idx/2); odd page = back of that leaf
    const target = pageIdx % 2 === 0 ? pageIdx / 2 : Math.floor(pageIdx / 2) + 1;
    scrollToProgress(target);
  }, [pages, scrollToProgress]);

  const currentLeaf = Math.min(leafCount - 1, Math.max(0, Math.floor(progress)));
  const phase: "closed" | "welcome" | "menu" | "end" =
    progress < 0.15 ? "closed" : progress < 1.6 ? "welcome" : progress >= leafCount - 0.25 ? "end" : "menu";
  const currentCategory = phase === "menu" || phase === "end" ? categoryAtLeaf(pages, currentLeaf) : null;

  const gesture: Gesture = zoomed ? "point" : phase === "closed" ? "wave" : phase === "welcome" ? "welcome" : "present";
  const speech = zoomed
    ? `${zoomed.item.name} — here it is, closer. ${zoomed.item.pieces ? `It comes as ${zoomed.item.pieces}.` : ""}`.trim()
    : hostLine(currentCategory?.title ?? null, phase);

  const handleItem = useCallback((item: MenuItem, categoryTitle: string) => {
    setZoomed({ item, categoryTitle });
  }, []);

  /* keyboard arrows while the book is pinned */
  useEffect(() => {
    if (mode !== "book") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight || r.bottom < 0) return;
      e.preventDefault();
      scrollToProgress(Math.round(progress) + (e.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, progress, scrollToProgress]);

  const zoomScale = zoomed ? 1.32 : 1;

  return (
    <div>
      {/* mode toggle + category nav */}
      <div className="sticky top-0 z-30 border-b border-line/70 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2">
          <div className="flex shrink-0 gap-1 rounded-lg border border-line bg-paper p-1 shadow-sm" role="group" aria-label="Menu view">
            <button type="button" onClick={() => setMode("book")} aria-pressed={mode === "book"}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors ${mode === "book" ? "bg-terra text-cream" : "text-bark hover:text-terra"}`}>
              <BookOpen className="h-4 w-4" strokeWidth={1.75} /> Book
            </button>
            <button type="button" onClick={() => setMode("list")} aria-pressed={mode === "list"}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors ${mode === "list" ? "bg-terra text-cream" : "text-bark hover:text-terra"}`}>
              <ListOrdered className="h-4 w-4" strokeWidth={1.75} /> List
            </button>
          </div>
          {mode === "book" && (
            <nav aria-label="Menu categories" className="flex flex-1 items-center gap-1.5 overflow-x-auto whitespace-nowrap py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {menu.categories.map((c) => {
                const active = currentCategory?.id === c.id;
                return (
                  <button key={c.id} type="button" onClick={() => goToCategory(c.id)} aria-current={active ? "true" : undefined}
                    className={`shrink-0 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60 ${active ? "border-clay bg-clay text-cream shadow-sm" : "border-line bg-paper text-bark hover:border-clay hover:text-terra"}`}>
                    {c.title}
                  </button>
                );
              })}
            </nav>
          )}
          <span className="ml-auto hidden shrink-0 text-[12px] font-medium text-muted xl:block">
            {mode === "book" ? "Scroll to turn pages · Arrow keys work too" : "A calm list reading of the same book"}
          </span>
        </div>
      </div>

      {mode === "list" ? (
        <div className="bg-cream pt-6">
          <MenuListView menu={menu} onItemClick={handleItem} />
        </div>
      ) : (
        <div ref={sectionRef} style={{ height: `${sectionHeightVh * 100}vh` }} className="room-bg relative">
          <div className="sticky top-0 flex h-dvh flex-col overflow-hidden">
            {/* warm table light */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#d4a06a]/10 to-transparent" />
            <div ref={stageRef} className="relative flex flex-1 items-center justify-center px-2 pt-16 lg:px-6">
              <div className="flex w-full max-w-[1180px] items-center justify-center gap-2 lg:justify-between">
                {/* host — desktop standing figure */}
                <div className="relative hidden w-[250px] shrink-0 lg:block" aria-live="polite">
                  <div key={speech} className="absolute -top-2 left-0 right-2 z-10 rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-3 shadow-lift">
                    <p className="text-[13px] leading-relaxed text-bark">{speech}</p>
                  </div>
                  <Host gesture={gesture} className="mx-auto mt-24 h-[430px] w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.4)]" />
                  <p className="mt-1 text-center text-[12px] font-medium text-cream/60">Your host · Rahat Café</p>
                </div>

                {/* book stage */}
                <div className="relative" style={{ width: (PAGE_W * 2 + 24) * scale * zoomScale, height: (PAGE_H + 24) * scale * zoomScale }}>
                  {/* mobile host strip */}
                  <div className="absolute -top-14 left-0 right-0 z-20 flex items-end gap-3 px-2 lg:hidden">
                    <Host gesture={gesture} className="h-20 w-auto shrink-0" />
                    <p className="mb-2 flex-1 rounded-2xl rounded-bl-sm border border-line bg-paper px-3 py-2 text-[11.5px] leading-snug text-bark shadow-lift">{speech}</p>
                  </div>
                  <div className="absolute left-1/2 top-0 origin-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `translateX(-50%) scale(${scale * zoomScale})` }}>
                    <Book
                      pages={pages}
                      progress={progress}
                      onItemClick={handleItem}
                      onGoCategory={goToCategory}
                      onPrev={() => scrollToProgress(Math.round(progress) - 1)}
                      onNext={() => scrollToProgress(Math.round(progress) + 1)}
                    />
                  </div>
                </div>

                {/* right spacer balances the host on desktop */}
                <div className="hidden w-[250px] shrink-0 lg:block" aria-hidden />
              </div>
            </div>

            {/* page controls */}
            <div className="relative z-20 flex items-center justify-center gap-3 pb-5 pt-1">
              <button type="button" onClick={() => scrollToProgress(Math.round(progress) - 1)} disabled={progress < 0.05}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-coffee/60 text-cream transition-colors hover:bg-terra disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/70"
                aria-label="Previous page">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-1.5" aria-hidden>
                {leaves.map((l) => (
                  <span key={l.index} className={`h-1.5 w-1.5 rounded-full transition-[transform,background-color] duration-300 ${Math.round(progress) === l.index || (l.index === 0 && progress < 1) ? "scale-150 bg-cream" : "bg-cream/40"}`} />
                ))}
              </div>
              <span className="min-w-[74px] text-center text-[11px] font-semibold tabular tracking-wide text-cream/70">
                {progress < 0.15 ? "Closed book" : `${Math.min(leafCount, Math.floor(progress) + 1)} / ${leafCount} leaves`}
              </span>
              <button type="button" onClick={() => scrollToProgress(Math.round(progress) + 1)} disabled={progress > leafCount - 0.05}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-coffee/60 text-cream transition-colors hover:bg-terra disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/70"
                aria-label="Next page">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* camera zoom-in card for a dish */}
      {zoomed && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-5" role="dialog" aria-label={`${zoomed.item.name} details`} aria-modal="false">
          <div className="fade-up paper-tex flex w-full max-w-md items-center gap-4 rounded-2xl border border-line p-4 shadow-book">
            {zoomed.item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={zoomed.item.image} alt={zoomed.item.name} className="h-16 w-16 rounded-xl object-cover ring-1 ring-line" />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-parchment text-clay ring-1 ring-line" aria-hidden><Flame className="h-6 w-6" strokeWidth={1.5} /></div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-clay">{zoomed.categoryTitle}</p>
              <p className="truncate font-serif text-[20px] font-semibold text-coffee">{zoomed.item.name}</p>
              <p className="text-[12px] text-muted">
                {zoomed.item.pieces ? `${zoomed.item.pieces} · ` : ""}
                {formatPrice(zoomed.item.price) ?? "Price confirmed at the counter"}
                {zoomed.item.status === "unavailable" ? " · Currently unavailable" : ""}
              </p>
            </div>
            <button type="button" onClick={() => setZoomed(null)} aria-label="Close dish view"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-cream text-bark transition-colors hover:bg-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
