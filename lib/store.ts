import fs from "fs";
import path from "path";
import { normaliseMenu, seedMenu, type MenuData } from "./menu";

const STORE_PATH = path.join(process.cwd(), "data", "menu-store.json");

/**
 * File-backed menu store. The owner edits via /admin (no code changes);
 * saves land in data/menu-store.json and are read on every request.
 * For multi-instance hosting, run supabase/setup.sql and point reads/writes
 * at Supabase instead — the MenuData shape is identical.
 */
export function readMenu(): MenuData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      return normaliseMenu(JSON.parse(raw));
    }
  } catch {
    // fall through to the seed menu
  }
  return seedMenu;
}

export function writeMenu(menu: MenuData): MenuData {
  const clean = normaliseMenu(menu);
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(clean, null, 2), "utf8");
  return clean;
}

export function storeMeta(): { usingStore: boolean; updatedAt: string | null } {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const stat = fs.statSync(STORE_PATH);
      return { usingStore: true, updatedAt: stat.mtime.toISOString() };
    }
  } catch {}
  return { usingStore: false, updatedAt: null };
}
