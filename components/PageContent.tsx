import { Flame } from "lucide-react";
import { formatPrice, type MenuItem } from "@/lib/menu";
import type { Page } from "@/lib/paginate";

function Ornament({ tone = "clay" }: { tone?: "clay" | "cream" }) {
  const c = tone === "cream" ? "bg-cream/60" : "bg-clay";
  return (
    <div className="flex items-center gap-2" aria-hidden>
      <span className={`h-px w-10 ${c} opacity-60`} />
      <span className={`block h-1.5 w-1.5 rotate-45 ${c}`} />
      <Flame className={`h-3.5 w-3.5 ${tone === "cream" ? "text-cream/70" : "text-clay"}`} strokeWidth={1.75} />
      <span className={`block h-1.5 w-1.5 rotate-45 ${c}`} />
      <span className={`h-px w-10 ${c} opacity-60`} />
    </div>
  );
}

function ArchMotif({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden>
      <path d="M14 130 L14 62 Q14 14 60 8 Q106 14 106 62 L106 130" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.55" />
      <path d="M26 130 L26 66 Q26 26 60 20 Q94 26 94 66 L94 130" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      {/* clay diya */}
      <path d="M38 104 Q60 118 82 104 L78 96 L42 96Z" fill="currentColor" opacity="0.85" />
      <path d="M60 94 Q52 82 60 70 Q68 82 60 94Z" fill="currentColor" opacity="0.9" />
      <path d="M44 118 L76 118" stroke="currentColor" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

interface Props {
  page: Page;
  side: "left" | "right";
  onItemClick?: (item: MenuItem, categoryTitle: string) => void;
  onGoCategory?: (categoryId: string) => void;
}

export default function PageContent({ page, side, onItemClick, onGoCategory }: Props) {
  const spineShade = side === "right" ? "bg-gradient-to-r" : "bg-gradient-to-l";
  const outerRadius = side === "right" ? "rounded-r-[14px] rounded-l-[2px]" : "rounded-l-[14px] rounded-r-[2px]";

  if (page.kind === "cover") {
    return (
      <div className={`paper-dark relative h-full w-full overflow-hidden ${outerRadius} text-cream shadow-[inset_0_0_60px_rgba(36,24,17,0.45)]`}>
        <div className="absolute inset-3 rounded-[10px] border border-cream/35" aria-hidden />
        <div className="absolute inset-4 rounded-[8px] border border-cream/15" aria-hidden />
        <div className="relative flex h-full flex-col items-center justify-center px-10 text-center">
          <ArchMotif className="mb-5 h-28 w-24 text-cream/80" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-cream/70">From the mitti oven</p>
          <h2 className="mt-3 font-serif text-5xl font-semibold leading-none tracking-tight">Rahat Café</h2>
          <div className="mt-5"><Ornament tone="cream" /></div>
          <p className="mt-5 font-serif text-xl italic text-cream/90">Menu Book</p>
          <p className="mt-2 max-w-[240px] text-[12px] leading-relaxed text-cream/65">
            Tandoori · Naan / Roti · Handi gravies — cooked slow, served warm.
          </p>
          <p className="absolute bottom-8 text-[10px] uppercase tracking-[0.3em] text-cream/50">Scroll to open</p>
        </div>
      </div>
    );
  }

  if (page.kind === "blank") {
    return (
      <div className={`paper-tex relative h-full w-full overflow-hidden ${outerRadius}`}>
        <div className={`absolute inset-y-0 ${side === "right" ? "left-0" : "right-0"} w-10 ${spineShade} from-coffee/10 to-transparent`} aria-hidden />
        <div className="flex h-full items-center justify-center">
          <ArchMotif className="h-20 w-16 text-mitti/15" />
        </div>
      </div>
    );
  }

  if (page.kind === "welcome") {
    return (
      <div className={`paper-tex relative h-full w-full overflow-hidden ${outerRadius} text-coffee`}>
        <div className={`absolute inset-y-0 ${side === "right" ? "left-0" : "right-0"} w-12 ${spineShade} from-coffee/10 to-transparent`} aria-hidden />
        <div className="relative flex h-full flex-col px-10 py-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-clay">Namaste</p>
          <h3 className="mt-3 font-serif text-[34px] font-semibold leading-tight">Welcome to<br />Rahat Café</h3>
          <div className="mt-4"><Ornament /></div>
          <p className="mt-5 text-[13.5px] leading-relaxed text-bark">
            This book holds our tandoor and handi — kababs from the clay oven,
            breads baked one by one, and gravies kept warm in the khazana.
          </p>
          <p className="mt-4 text-[13.5px] leading-relaxed text-bark">
            Turn each page slowly. Where a dish shows its pieces, that is how
            it comes to your table. If a price is not printed, please ask our
            team — it will be confirmed before you order.
          </p>
          <div className="mt-auto flex items-end justify-between">
            <ArchMotif className="h-16 w-12 text-mitti/30" />
            <p className="font-serif text-sm italic text-mitti">— your host</p>
          </div>
          <PageFooter n={1} label="Welcome" side={side} />
        </div>
      </div>
    );
  }

  if (page.kind === "index") {
    return (
      <div className={`paper-tex relative h-full w-full overflow-hidden ${outerRadius} text-coffee`}>
        <div className={`absolute inset-y-0 ${side === "right" ? "left-0" : "right-0"} w-12 ${spineShade} from-coffee/10 to-transparent`} aria-hidden />
        <div className="relative flex h-full flex-col px-10 py-12">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-clay">Contents</p>
          <h3 className="mt-3 font-serif text-[30px] font-semibold leading-tight">In this book</h3>
          <div className="mt-4"><Ornament /></div>
          <nav className="mt-7 space-y-4" aria-label="Menu contents">
            {page.categories.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onGoCategory?.(c.id)}
                className="group flex w-full items-baseline gap-2 text-left"
              >
                <span className="font-serif text-[13px] italic text-clay">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-serif text-[15px] font-medium leading-snug group-hover:text-terra group-hover:underline group-hover:decoration-clay/50 group-hover:underline-offset-4">
                  {c.title}
                </span>
                <span className="mx-1 flex-1 border-b border-dotted border-mitti/40" aria-hidden />
                <span className="text-[11px] tabular text-muted">{c.items.filter((x) => x.visible).length} items</span>
              </button>
            ))}
          </nav>
          <p className="mt-auto text-[11.5px] leading-relaxed text-muted">
            Tap a chapter to turn straight to it, or keep scrolling to read page by page.
          </p>
          <PageFooter n={2} label="Contents" side={side} />
        </div>
      </div>
    );
  }

  if (page.kind === "closing") {
    return (
      <div className={`paper-tex relative h-full w-full overflow-hidden ${outerRadius} text-coffee`}>
        <div className={`absolute inset-y-0 ${side === "right" ? "left-0" : "right-0"} w-12 ${spineShade} from-coffee/10 to-transparent`} aria-hidden />
        <div className="relative flex h-full flex-col items-center justify-center px-10 text-center">
          <ArchMotif className="h-20 w-16 text-mitti/40" />
          <h3 className="mt-6 font-serif text-[30px] font-semibold leading-tight">Shukriya</h3>
          <div className="mt-4"><Ornament /></div>
          <p className="mt-5 max-w-[280px] text-[13px] leading-relaxed text-bark">
            Thank you for reading our menu book. Please let our team know
            what you would like from the tandoor and the handi today.
          </p>
          <p className="mt-6 font-serif text-base italic text-terra">Rahat Café</p>
          <PageFooter n={page.pageNumber} label="Thank you" side={side} />
        </div>
      </div>
    );
  }

  // category page
  const cat = page.category;
  const priceLabel = (item: MenuItem) => formatPrice(item.price);
  return (
    <div className={`paper-tex relative h-full w-full overflow-hidden ${outerRadius} text-coffee`}>
      <div className={`absolute inset-y-0 ${side === "right" ? "left-0" : "right-0"} w-12 ${spineShade} from-coffee/10 to-transparent`} aria-hidden />
      <div className="relative flex h-full flex-col px-9 py-9">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.28em] text-clay">
            {cat.title}
          </p>
          {page.part > 1 && (
            <span className="rounded-full border border-line bg-cream/70 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-mitti">
              Continued
            </span>
          )}
        </div>

        {page.isFirstOfCategory ? (
          <>
            <h3 className="mt-3 font-serif text-[27px] font-semibold leading-[1.12] tracking-tight">{cat.title}</h3>
            {cat.blurb && <p className="mt-2 font-serif text-[13px] italic leading-snug text-mitti">{cat.blurb}</p>}
            <div className="mt-3.5"><Ornament /></div>
          </>
        ) : (
          <div className="mt-2.5 border-b border-line pb-2.5">
            <p className="font-serif text-[13px] italic text-mitti">{cat.title} — continued</p>
          </div>
        )}

        <ul className="mt-4 flex-1 space-y-1">
          {page.items.map((item) => {
            const price = priceLabel(item);
            const unavailable = item.status === "unavailable";
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onItemClick?.(item, cat.title)}
                  className="group flex w-full items-baseline gap-2 rounded-md px-1.5 py-[5px] text-left transition-colors hover:bg-parchment/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60"
                  aria-label={`${item.name}${item.pieces ? `, ${item.pieces}` : ""}${price ? `, ${price}` : ""}. View closer.`}
                >
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt="" className="h-9 w-9 shrink-0 self-center rounded-md object-cover ring-1 ring-line" />
                  )}
                  <span className={`min-w-0 ${unavailable ? "opacity-45" : ""}`}>
                    <span className="block truncate font-serif text-[15px] font-medium leading-snug text-coffee group-hover:text-terra">
                      {item.name}
                    </span>
                    {item.pieces && (
                      <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-clay/90">
                        {item.pieces}
                      </span>
                    )}
                  </span>
                  <span className="mx-1 flex-1 self-center border-b border-dotted border-mitti/35" aria-hidden />
                  {unavailable ? (
                    <span className="shrink-0 rounded-full bg-beige px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-bark">Unavailable</span>
                  ) : price ? (
                    <span className="shrink-0 text-[14px] font-bold tabular text-coffee">{price}</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>

        <p className="mt-2 text-[10.5px] italic text-muted">Tap any dish to view it closer.</p>
        <PageFooter n={page.pageNumber} label={cat.title} side={side} />
      </div>
    </div>
  );
}

function PageFooter({ n, label, side }: { n: number; label: string; side: "left" | "right" }) {
  if (!n) return null;
  return (
    <div className={`pointer-events-none absolute bottom-4 ${side === "left" ? "left-9" : "right-9"} flex items-center gap-2 text-mitti/70`}>
      <span className="text-[9px] font-semibold uppercase tracking-[0.22em]">{label}</span>
      <span className="text-[11px] tabular">{n}</span>
    </div>
  );
}
