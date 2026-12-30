import Link from "next/link";
import { ArrowDown, Flame, Settings2 } from "lucide-react";
import Experience from "@/components/Experience";
import Host from "@/components/Host";
import { customerMenu } from "@/lib/menu";
import { readMenu } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const menu = customerMenu(readMenu());
  const totalItems = menu.categories.reduce((a, c) => a + c.items.length, 0);

  return (
    <div className="min-h-dvh bg-cream">
      {/* quiet header */}
      <header className="absolute inset-x-0 top-0 z-40 border-b border-line/60 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60 rounded-md">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-terra text-cream">
              <Flame className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <span className="leading-none">
              <span className="block font-serif text-[17px] font-semibold tracking-tight text-coffee">Rahat Café</span>
              <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.3em] text-clay">Menu Book</span>
            </span>
          </Link>
          <nav className="flex items-center gap-2" aria-label="Site">
            <a href="#book" className="hidden rounded-full px-3 py-1.5 text-[13px] font-semibold text-bark transition-colors hover:text-terra sm:block">
              The book
            </a>
            <Link href="/admin" className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-[12.5px] font-bold text-bark shadow-sm transition-colors hover:border-clay hover:text-terra focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60">
              <Settings2 className="h-3.5 w-3.5" strokeWidth={2} /> Owner login
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* opening scene */}
        <section className="room-bg relative overflow-hidden pt-16 text-cream">
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-16 pt-10 md:grid-cols-[1fr_300px] md:pt-16">
            <div>
              <p className="fade-up text-[11px] font-bold uppercase tracking-[0.35em] text-sand">Mitti ke rang mein</p>
              <h1 className="fade-up mt-4 max-w-[560px] font-serif text-[44px] font-semibold leading-[1.05] tracking-tight sm:text-[58px]">
                The menu book,<br />straight from the clay oven.
              </h1>
              <p className="fade-up mt-5 max-w-[480px] text-[15px] leading-relaxed text-cream/75">
                A real book to turn by hand — {menu.categories.length} chapters and {totalItems} dishes,
                from tandoori kababs and fresh naan to slow handi gravies. Scroll, and watch it open.
              </p>
              <div className="fade-up mt-7 flex flex-wrap items-center gap-3">
                <a href="#book" className="flex items-center gap-2 rounded-full bg-terra px-5 py-2.5 text-[13.5px] font-bold text-cream shadow-lift transition-colors hover:bg-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/70">
                  <ArrowDown className="h-4 w-4" strokeWidth={2} /> Open the menu book
                </a>
                <span className="text-[12.5px] text-cream/60">Or use the List view — same menu, calm reading.</span>
              </div>
              <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
                {menu.categories.map((c) => (
                  <div key={c.id}>
                    <dt className="text-[9.5px] font-bold uppercase tracking-[0.22em] text-sand/70">{c.title}</dt>
                    <dd className="mt-0.5 font-serif text-lg tabular text-cream">{c.items.length} <span className="text-[12px] text-cream/60">items</span></dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative hidden md:block">
              <div className="absolute -top-3 right-2 z-10 max-w-[220px] rounded-2xl rounded-bl-sm border border-line bg-paper px-4 py-3 shadow-book">
                <p className="text-[12.5px] leading-relaxed text-bark">Namaste. I am your host — scroll a little and I will open the book for you.</p>
              </div>
              <Host gesture="wave" className="mx-auto mt-16 h-[380px] w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.4)]" />
            </div>
          </div>
        </section>

        {/* the book */}
        <section id="book" className="scroll-mt-12">
          <Experience menu={menu} />
        </section>

        {/* closing note */}
        <section className="paper-tex border-t border-line">
          <div className="mx-auto max-w-3xl px-5 py-16 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-clay">Rahat Café</p>
            <h2 className="mt-3 font-serif text-[32px] font-semibold text-coffee">Shukriya for turning the pages</h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[14px] leading-relaxed text-bark">
              Prices, where printed here, are confirmed by our team before your order.
              Dishes marked unavailable are resting today — please ask what the tandoor holds instead.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {menu.categories.map((c) => (
                <a key={c.id} href="#book" className="rounded-full border border-line bg-cream px-3.5 py-1.5 text-[12px] font-semibold text-bark transition-colors hover:border-clay hover:text-terra">
                  {c.title}
                </a>
              ))}
            </div>
          </div>
          <footer className="border-t border-line py-6 text-center text-[11.5px] text-muted">
            Rahat Café · Menu Book · Owner edits from the <Link href="/admin" className="font-semibold text-terra underline-offset-4 hover:underline">owner panel</Link> — no code changes needed.
          </footer>
        </section>
      </main>
    </div>
  );
}
