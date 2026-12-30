import seed from "@/data/menu.json";

export type ItemStatus = "available" | "unavailable";

export interface MenuItem {
  id: string;
  name: string;
  pieces: string;
  price: number | null;
  image: string;
  status: ItemStatus;
  visible: boolean;
}

export interface MenuCategory {
  id: string;
  title: string;
  blurb: string;
  items: MenuItem[];
}

export interface MenuData {
  version: number;
  categories: MenuCategory[];
}

export const seedMenu: MenuData = seed as unknown as MenuData;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[éèê]/g, "e")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || `item-${Date.now()}`;
}

export function uid(prefix = "item"): string {
  return `${prefix}-${slugify(String(Date.now()))}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Customer-facing view: hidden dishes are omitted entirely. */
export function customerMenu(menu: MenuData): MenuData {
  return {
    ...menu,
    categories: menu.categories
      .map((c) => ({ ...c, items: c.items.filter((i) => i.visible) }))
      .filter((c) => c.title.trim().length > 0),
  };
}

export function formatPrice(price: number | null): string | null {
  if (price === null || price === undefined || Number.isNaN(price)) return null;
  return `₹${price.toLocaleString("en-IN")}`;
}

/** Validate / normalise untrusted JSON (admin save payload or store file). */
export function normaliseMenu(raw: unknown): MenuData {
  const fallback = seedMenu;
  if (!raw || typeof raw !== "object") return fallback;
  const data = raw as Partial<MenuData>;
  if (!Array.isArray(data.categories)) return fallback;
  const categories: MenuCategory[] = data.categories
    .filter((c) => c && typeof c === "object")
    .map((c: any, ci: number) => ({
      id: typeof c.id === "string" && c.id ? c.id : slugify(c.title || `category-${ci + 1}`),
      title: String(c.title ?? "").trim(),
      blurb: String(c.blurb ?? ""),
      items: Array.isArray(c.items)
        ? c.items
            .filter((i: any) => i && typeof i === "object")
            .map((i: any, ii: number) => ({
              id: typeof i.id === "string" && i.id ? i.id : `${slugify(i.name || "dish")}-${ii}`,
              name: String(i.name ?? "").trim(),
              pieces: String(i.pieces ?? "").trim(),
              price:
                i.price === null || i.price === "" || i.price === undefined
                  ? null
                  : Number.isFinite(Number(i.price))
                    ? Number(i.price)
                    : null,
              image: i.image ? String(i.image) : "",
              status: i.status === "unavailable" ? "unavailable" : "available",
              visible: i.visible !== false,
            }))
            .filter((i: MenuItem) => i.name.length > 0)
        : [],
    }))
    .filter((c) => c.title.length > 0);
  return { version: 1, categories: categories.length ? categories : fallback.categories };
}
