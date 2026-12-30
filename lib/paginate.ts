import type { MenuCategory, MenuData, MenuItem } from "./menu";

export type Page =
  | { kind: "cover" }
  | { kind: "welcome" }
  | { kind: "index"; categories: MenuCategory[] }
  | {
      kind: "category";
      category: MenuCategory;
      items: MenuItem[];
      isFirstOfCategory: boolean;
      part: number; // 1-based within category
      pageNumber: number; // set after flattening
    }
  | { kind: "closing"; pageNumber: number }
  | { kind: "blank" };

export const FIRST_PAGE_ITEMS = 6;
export const CONTINUATION_ITEMS = 8;

/**
 * Dynamically turns structured menu data into book pages.
 * New categories / dishes added in admin automatically create new pages —
 * nothing about the book's page layout is hardcoded per dish.
 */
export function buildPages(menu: MenuData): Page[] {
  const pages: Page[] = [{ kind: "cover" }, { kind: "welcome" }, { kind: "index", categories: menu.categories }];

  for (const category of menu.categories) {
    const items = category.items;
    if (items.length === 0) continue;
    let cursor = 0;
    let part = 0;
    while (cursor < items.length) {
      const capacity = part === 0 ? FIRST_PAGE_ITEMS : CONTINUATION_ITEMS;
      const slice = items.slice(cursor, cursor + capacity);
      part += 1;
      pages.push({
        kind: "category",
        category,
        items: slice,
        isFirstOfCategory: part === 1,
        part,
        pageNumber: 0,
      });
      cursor += slice.length;
    }
  }

  pages.push({ kind: "closing", pageNumber: 0 });
  // Pad to an even count so leaves pair up cleanly (front/back).
  if (pages.length % 2 === 1) pages.push({ kind: "blank" });

  // Assign printed page numbers (cover is unnumbered, shown as 0).
  let n = 0;
  for (const p of pages) {
    if (p.kind === "cover") continue;
    n += 1;
    if (p.kind === "category") p.pageNumber = n;
    if (p.kind === "closing") p.pageNumber = n;
  }
  return pages;
}

export interface Leaf {
  index: number;
  front: Page;
  back: Page;
}

export function buildLeaves(pages: Page[]): Leaf[] {
  const leaves: Leaf[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    leaves.push({ index: i / 2, front: pages[i], back: pages[i + 1] ?? { kind: "blank" } });
  }
  return leaves;
}

/** Leaf index at which a category first appears (for nav jumps). */
export function leafForCategory(pages: Page[], categoryId: string): number {
  const pageIdx = pages.findIndex((p) => p.kind === "category" && p.category.id === categoryId);
  if (pageIdx < 0) return 0;
  return Math.floor(pageIdx / 2);
}

export function categoryAtLeaf(pages: Page[], leafIndex: number): MenuCategory | null {
  const idx = Math.min(pages.length - 1, Math.max(0, (leafIndex + 1) * 2 - 1));
  for (let i = idx; i >= 0; i--) {
    const p = pages[i];
    if (p.kind === "category") return p.category;
  }
  for (let i = idx + 1; i < pages.length; i++) {
    const p = pages[i];
    if (p.kind === "category") return p.category;
  }
  return null;
}
