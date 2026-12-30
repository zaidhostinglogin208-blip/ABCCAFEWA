"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ChevronDown, ChevronUp, Eye, EyeOff, ImagePlus, Lock, LogOut, Plus, Save, Trash2, Check,
} from "lucide-react";
import { slugify, uid, type MenuData, type MenuItem } from "@/lib/menu";

const inputCls =
  "w-full rounded-lg border border-line bg-cream px-3 py-2 text-[13.5px] text-coffee placeholder:text-muted/70 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/25";
const labelCls = "block text-[10px] font-bold uppercase tracking-[0.18em] text-muted";

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [menu, setMenu] = useState<MenuData | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [openCat, setOpenCat] = useState<string | null>(null);
  const fileRef = useRef<{ catId: string; itemId: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin", { cache: "no-store" })
      .then((r) => r.json())
      .then(async (d) => {
        setAuthed(!!d.authenticated);
        if (d.authenticated) loadMenu();
      })
      .catch(() => setAuthed(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMenu = useCallback(async () => {
    const r = await fetch("/api/menu", { cache: "no-store" });
    const d = await r.json();
    setMenu(d.menu);
    setDirty(false);
    if (d.menu?.categories?.[0]) setOpenCat(d.menu.categories[0].id);
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const r = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!r.ok) { setLoginError("That password did not match. Please try again."); return; }
    setAuthed(true);
    setPassword("");
    loadMenu();
  }

  async function logout() {
    await fetch("/api/admin", { method: "DELETE" });
    setAuthed(false);
    setMenu(null);
  }

  async function save() {
    if (!menu) return;
    setSaving(true);
    setSavedMsg("");
    const r = await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(menu),
    });
    setSaving(false);
    if (r.ok) {
      const d = await r.json();
      setMenu(d.menu);
      setDirty(false);
      setSavedMsg("Saved. The customer menu book has been updated.");
    } else {
      setSavedMsg("Could not save — please log in again and retry.");
    }
  }

  /* -------- mutations (local state until Save) -------- */
  const touch = (fn: (m: MenuData) => MenuData) => {
    setMenu((m) => (m ? fn(structuredClone(m)) : m));
    setDirty(true);
    setSavedMsg("");
  };

  const updateItem = (catId: string, itemId: string, patch: Partial<MenuItem>) =>
    touch((m) => {
      const c = m.categories.find((x) => x.id === catId);
      const it = c?.items.find((x) => x.id === itemId);
      if (it) Object.assign(it, patch);
      return m;
    });

  const moveItem = (catId: string, itemId: string, dir: -1 | 1) =>
    touch((m) => {
      const c = m.categories.find((x) => x.id === catId);
      if (!c) return m;
      const i = c.items.findIndex((x) => x.id === itemId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= c.items.length) return m;
      [c.items[i], c.items[j]] = [c.items[j], c.items[i]];
      return m;
    });

  const moveCategory = (catId: string, dir: -1 | 1) =>
    touch((m) => {
      const i = m.categories.findIndex((x) => x.id === catId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= m.categories.length) return m;
      [m.categories[i], m.categories[j]] = [m.categories[j], m.categories[i]];
      return m;
    });

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const target = fileRef.current;
    e.target.value = "";
    if (!file || !target) return;
    const reader = new FileReader();
    reader.onload = () => updateItem(target.catId, target.itemId, { image: String(reader.result) });
    reader.readAsDataURL(file);
  }

  if (authed === null) {
    return <main className="flex min-h-dvh items-center justify-center bg-cream text-sm text-muted">Opening the owner panel…</main>;
  }

  if (!authed) {
    return (
      <main className="paper-tex flex min-h-dvh items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-2xl border border-line bg-cream p-7 shadow-book">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-terra text-cream">
            <Lock className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-serif text-[26px] font-semibold text-coffee">Owner panel</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
            Rahat Café menu management. Changes here update the customer menu book instantly — no code editing.
          </p>
          <form onSubmit={login} className="mt-5 space-y-3">
            <div>
              <label htmlFor="pw" className={labelCls}>Owner password</label>
              <input id="pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className={`${inputCls} mt-1.5`} placeholder="Enter password" autoComplete="current-password" />
            </div>
            {loginError && <p role="alert" className="rounded-lg bg-parchment px-3 py-2 text-[12.5px] font-semibold text-terra">{loginError}</p>}
            <button type="submit" className="w-full rounded-full bg-terra py-2.5 text-[13.5px] font-bold text-cream transition-colors hover:bg-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60">
              Log in
            </button>
          </form>
          <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
            Set your own password with <code className="rounded bg-parchment px-1 py-0.5 font-mono text-[11px]">ADMIN_PASSWORD</code> in the server environment. See README.
          </p>
          <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-terra hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the menu book
          </Link>
        </div>
      </main>
    );
  }

  if (!menu) {
    return <main className="flex min-h-dvh items-center justify-center bg-cream text-sm text-muted">Loading menu…</main>;
  }

  const totalItems = menu.categories.reduce((a, c) => a + c.items.length, 0);

  return (
    <main className="min-h-dvh bg-cream">
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} aria-hidden tabIndex={-1} />
      {/* admin header */}
      <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <div>
            <h1 className="font-serif text-[20px] font-semibold leading-none text-coffee">Rahat Café — menu editor</h1>
            <p className="mt-1 text-[11.5px] text-muted">{menu.categories.length} categories · {totalItems} dishes · pages rebuild themselves on save</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {savedMsg && <span role="status" className="hidden items-center gap-1.5 text-[12.5px] font-semibold text-terra sm:flex"><Check className="h-4 w-4" /> {savedMsg}</span>}
            <button type="button" onClick={save} disabled={!dirty || saving}
              className="flex items-center gap-1.5 rounded-full bg-terra px-4 py-2 text-[12.5px] font-bold text-cream shadow-sm transition-all hover:bg-clay disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60">
              <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
            </button>
            <Link href="/" className="rounded-full border border-line bg-paper px-3.5 py-2 text-[12.5px] font-bold text-bark hover:border-clay hover:text-terra">View book</Link>
            <button type="button" onClick={logout} className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[12.5px] font-bold text-bark hover:border-clay hover:text-terra">
              <LogOut className="h-3.5 w-3.5" /> Log out
            </button>
          </div>
        </div>
        {dirty && <p className="bg-parchment px-4 py-1.5 text-center text-[11.5px] font-semibold text-terra">Unsaved changes — press “Save changes” to update the customer menu book.</p>}
      </header>

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 pb-24">
        {/* add category */}
        <div className="paper-tex rounded-2xl border border-line p-5 shadow-lift">
          <h2 className="font-serif text-[18px] font-semibold text-coffee">Add a new category</h2>
          <p className="mt-1 text-[12.5px] text-muted">New chapters get their own pages in the book automatically, in the order shown.</p>
          <NewCategoryForm onAdd={(title, blurb) =>
            touch((m) => {
              const id = slugify(title) || uid("cat");
              m.categories.push({ id: m.categories.some((c) => c.id === id) ? `${id}-${Math.random().toString(36).slice(2, 6)}` : id, title: title.toUpperCase(), blurb, items: [] });
              return m;
            })
          } />
        </div>

        {menu.categories.map((cat, ci) => {
          const open = openCat === cat.id;
          return (
            <section key={cat.id} className="rounded-2xl border border-line bg-paper shadow-lift">
              <div className="flex flex-wrap items-center gap-2 px-5 py-4">
                <button type="button" onClick={() => setOpenCat(open ? null : cat.id)} aria-expanded={open}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/50 rounded-md">
                  {open ? <ChevronDown className="h-4 w-4 shrink-0 text-clay" /> : <ChevronUp className="h-4 w-4 shrink-0 rotate-180 text-clay" />}
                  <span className="truncate font-serif text-[17px] font-semibold text-coffee">{cat.title}</span>
                  <span className="shrink-0 rounded-full bg-parchment px-2 py-0.5 text-[10.5px] font-bold tabular text-bark">{cat.items.length}</span>
                </button>
                <button type="button" onClick={() => moveCategory(cat.id, -1)} disabled={ci === 0} className="rounded-md border border-line bg-cream p-1.5 text-bark disabled:opacity-35 hover:border-clay" aria-label={`Move ${cat.title} up`}>↑</button>
                <button type="button" onClick={() => moveCategory(cat.id, 1)} disabled={ci === menu.categories.length - 1} className="rounded-md border border-line bg-cream p-1.5 text-bark disabled:opacity-35 hover:border-clay" aria-label={`Move ${cat.title} down`}>↓</button>
                <button type="button"
                  onClick={() => { if (confirm(`Delete category “${cat.title}” and its ${cat.items.length} dishes? This applies after Save.`)) touch((m) => { m.categories = m.categories.filter((c) => c.id !== cat.id); return m; }); }}
                  className="rounded-md border border-line bg-cream p-1.5 text-terra hover:border-clay" aria-label={`Delete ${cat.title}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {open && (
                <div className="space-y-4 border-t border-line px-5 py-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls} htmlFor={`t-${cat.id}`}>Category title</label>
                      <input id={`t-${cat.id}`} className={`${inputCls} mt-1`} value={cat.title}
                        onChange={(e) => touch((m) => { const c = m.categories.find((x) => x.id === cat.id); if (c) c.title = e.target.value; return m; })} />
                    </div>
                    <div>
                      <label className={labelCls} htmlFor={`b-${cat.id}`}>Chapter line (optional)</label>
                      <input id={`b-${cat.id}`} className={`${inputCls} mt-1`} value={cat.blurb} placeholder="A short line under the chapter title"
                        onChange={(e) => touch((m) => { const c = m.categories.find((x) => x.id === cat.id); if (c) c.blurb = e.target.value; return m; })} />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {cat.items.map((item, ii) => (
                      <ItemRow
                        key={item.id}
                        item={item}
                        index={ii}
                        isFirst={ii === 0}
                        isLast={ii === cat.items.length - 1}
                        onChange={(patch) => updateItem(cat.id, item.id, patch)}
                        onMove={(d) => moveItem(cat.id, item.id, d)}
                        onDelete={() => touch((m) => { const c = m.categories.find((x) => x.id === cat.id); if (c) c.items = c.items.filter((x) => x.id !== item.id); return m; })}
                        onPhoto={() => { fileRef.current = { catId: cat.id, itemId: item.id }; fileInputRef.current?.click(); }}
                      />
                    ))}
                    {cat.items.length === 0 && <p className="rounded-lg border border-dashed border-line px-4 py-5 text-center text-[12.5px] text-muted">No dishes yet in this category.</p>}
                  </div>

                  <NewDishForm onAdd={(name, pieces, price) =>
                    touch((m) => {
                      const c = m.categories.find((x) => x.id === cat.id);
                      if (c) c.items.push({ id: uid(slugify(name) || "dish"), name, pieces, price, image: "", status: "available", visible: true });
                      return m;
                    })
                  } />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}

function NewCategoryForm({ onAdd }: { onAdd: (title: string, blurb: string) => void }) {
  const [title, setTitle] = useState("");
  const [blurb, setBlurb] = useState("");
  return (
    <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; onAdd(title.trim(), blurb.trim()); setTitle(""); setBlurb(""); }}>
      <div><label className={labelCls} htmlFor="nc-title">Title</label><input id="nc-title" className={`${inputCls} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. KHAZANA MUTTON GRAVY" /></div>
      <div><label className={labelCls} htmlFor="nc-blurb">Chapter line</label><input id="nc-blurb" className={`${inputCls} mt-1`} value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="Optional short line" /></div>
      <button type="submit" className="self-end flex items-center gap-1.5 rounded-full bg-bark px-4 py-2 text-[12.5px] font-bold text-cream hover:bg-terra focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60">
        <Plus className="h-3.5 w-3.5" /> Add category
      </button>
    </form>
  );
}

function NewDishForm({ onAdd }: { onAdd: (name: string, pieces: string, price: number | null) => void }) {
  const [name, setName] = useState("");
  const [pieces, setPieces] = useState("");
  const [price, setPrice] = useState("");
  return (
    <form className="grid gap-3 rounded-xl border border-dashed border-line bg-cream/60 p-4 sm:grid-cols-[2fr_1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onAdd(name.trim(), pieces.trim(), price === "" ? null : Number(price)); setName(""); setPieces(""); setPrice(""); }}>
      <div><label className={labelCls}>New dish name</label><input className={`${inputCls} mt-1`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Dish name exactly as it should print" /></div>
      <div><label className={labelCls}>Pieces</label><input className={`${inputCls} mt-1`} value={pieces} onChange={(e) => setPieces(e.target.value)} placeholder="e.g. 4 pcs" /></div>
      <div><label className={labelCls}>Price ₹</label><input className={`${inputCls} mt-1`} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="Blank = no price shown" /></div>
      <button type="submit" className="self-end flex items-center gap-1.5 rounded-full bg-terra px-4 py-2 text-[12.5px] font-bold text-cream hover:bg-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/60">
        <Plus className="h-3.5 w-3.5" /> Add dish
      </button>
    </form>
  );
}

function ItemRow({
  item, index, isFirst, isLast, onChange, onMove, onDelete, onPhoto,
}: {
  item: MenuItem; index: number; isFirst: boolean; isLast: boolean;
  onChange: (patch: Partial<MenuItem>) => void;
  onMove: (d: -1 | 1) => void;
  onDelete: () => void;
  onPhoto: () => void;
}) {
  const hidden = !item.visible;
  return (
    <div className={`rounded-xl border border-line bg-cream p-3.5 ${hidden ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-start gap-3">
        <span className="mt-2 w-6 shrink-0 text-center font-serif text-[13px] italic tabular text-clay">{index + 1}</span>
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-line" />
        ) : (
          <button type="button" onClick={onPhoto} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-line bg-paper text-mitti hover:border-clay" aria-label={`Upload photo for ${item.name}`}>
            <ImagePlus className="h-5 w-5" strokeWidth={1.75} />
          </button>
        )}
        <div className="grid min-w-[220px] flex-1 gap-2.5 sm:grid-cols-[2fr_0.8fr_0.8fr]">
          <div><label className={labelCls}>Dish name</label><input className={`${inputCls} mt-1`} value={item.name} onChange={(e) => onChange({ name: e.target.value })} /></div>
          <div><label className={labelCls}>Pieces</label><input className={`${inputCls} mt-1`} value={item.pieces} onChange={(e) => onChange({ pieces: e.target.value })} placeholder="—" /></div>
          <div>
            <label className={labelCls}>Price ₹</label>
            <input className={`${inputCls} mt-1`} inputMode="decimal" value={item.price ?? ""} placeholder="Price —"
              onChange={(e) => { const v = e.target.value.replace(/[^0-9.]/g, ""); onChange({ price: v === "" ? null : Number(v) }); }} />
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 pl-9">
        <div className="flex overflow-hidden rounded-full border border-line" role="group" aria-label={`Availability for ${item.name}`}>
          <button type="button" onClick={() => onChange({ status: "available" })} aria-pressed={item.status === "available"}
            className={`px-3 py-1.5 text-[11.5px] font-bold ${item.status === "available" ? "bg-terra text-cream" : "bg-paper text-bark hover:text-terra"}`}>Available</button>
          <button type="button" onClick={() => onChange({ status: "unavailable" })} aria-pressed={item.status === "unavailable"}
            className={`px-3 py-1.5 text-[11.5px] font-bold ${item.status === "unavailable" ? "bg-bark text-cream" : "bg-paper text-bark hover:text-terra"}`}>Unavailable</button>
        </div>
        <button type="button" onClick={() => onChange({ visible: !item.visible })} aria-pressed={hidden}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold ${hidden ? "border-clay bg-parchment text-terra" : "border-line bg-paper text-bark hover:border-clay"}`}>
          {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {hidden ? "Hidden — tap to restore" : "Visible to guests"}
        </button>
        <button type="button" onClick={onPhoto} className="flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[11.5px] font-bold text-bark hover:border-clay hover:text-terra">
          <ImagePlus className="h-3.5 w-3.5" /> {item.image ? "Replace photo" : "Add photo"}
        </button>
        {item.image && (
          <button type="button" onClick={() => onChange({ image: "" })} className="rounded-full border border-line bg-paper px-3 py-1.5 text-[11.5px] font-bold text-terra hover:border-clay">Remove photo</button>
        )}
        <span className="ml-auto flex items-center gap-1.5">
          <button type="button" onClick={() => onMove(-1)} disabled={isFirst} className="rounded-md border border-line bg-paper px-2 py-1.5 text-bark disabled:opacity-35 hover:border-clay" aria-label="Move dish up">↑</button>
          <button type="button" onClick={() => onMove(1)} disabled={isLast} className="rounded-md border border-line bg-paper px-2 py-1.5 text-bark disabled:opacity-35 hover:border-clay" aria-label="Move dish down">↓</button>
          <button type="button" onClick={() => { if (confirm(`Delete “${item.name}”? This applies after Save.`)) onDelete(); }} className="rounded-md border border-line bg-paper p-1.5 text-terra hover:border-clay" aria-label={`Delete ${item.name}`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      </div>
    </div>
  );
}
