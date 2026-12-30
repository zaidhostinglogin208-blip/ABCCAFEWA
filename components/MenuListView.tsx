import { formatPrice, type MenuData, type MenuItem } from "@/lib/menu";

export default function MenuListView({
  menu,
  onItemClick,
}: {
  menu: MenuData;
  onItemClick?: (item: MenuItem, categoryTitle: string) => void;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-24 pt-4">
      <nav aria-label="Menu categories" className="mb-8 flex flex-wrap gap-2">
        {menu.categories.map((c) => (
          <a
            key={c.id}
            href={`#list-${c.id}`}
            className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-[12px] font-semibold text-bark shadow-sm transition-colors hover:border-clay hover:text-terra focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60"
          >
            {c.title}
          </a>
        ))}
      </nav>

      {menu.categories.map((cat) => (
        <section key={cat.id} id={`list-${cat.id}`} className="mb-12 scroll-mt-32">
          <div className="paper-tex rounded-2xl border border-line p-6 shadow-lift sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-clay">Rahat Café</p>
            <h3 className="mt-1.5 font-serif text-[26px] font-semibold leading-tight text-coffee">{cat.title}</h3>
            {cat.blurb && <p className="mt-1 font-serif text-[13px] italic text-mitti">{cat.blurb}</p>}
            <div className="mb-4 mt-4 h-px bg-line" />
            <ul className="divide-y divide-line/70">
              {cat.items.map((item) => {
                const price = formatPrice(item.price);
                const unavailable = item.status === "unavailable";
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onItemClick?.(item, cat.title)}
                      className="group flex w-full items-baseline gap-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60 rounded-md"
                      aria-label={`${item.name}${item.pieces ? `, ${item.pieces}` : ""}`}
                    >
                      {item.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt="" className="h-11 w-11 shrink-0 self-center rounded-lg object-cover ring-1 ring-line" />
                      )}
                      <span className={unavailable ? "opacity-45" : ""}>
                        <span className="font-serif text-[16px] font-medium text-coffee group-hover:text-terra">{item.name}</span>
                        {item.pieces && (
                          <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-clay">{item.pieces}</span>
                        )}
                      </span>
                      <span className="mx-1 flex-1 border-b border-dotted border-mitti/35" aria-hidden />
                      {unavailable ? (
                        <span className="shrink-0 rounded-full bg-beige px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-bark">Unavailable</span>
                      ) : price ? (
                        <span className="shrink-0 text-[15px] font-bold tabular text-coffee">{price}</span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ))}
      <p className="text-center font-serif text-sm italic text-muted">Shukriya — Rahat Café</p>
    </div>
  );
}
