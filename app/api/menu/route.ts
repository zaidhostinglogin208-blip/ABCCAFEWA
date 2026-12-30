import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { normaliseMenu } from "@/lib/menu";
import { readMenu, storeMeta, writeMenu } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Public read of the customer-facing menu (hidden dishes removed). */
export async function GET() {
  const admin = await isAdmin();
  const menu = readMenu();
  const customer = {
    ...menu,
    categories: menu.categories.map((c) => ({
      ...c,
      items: admin ? c.items : c.items.filter((i) => i.visible),
    })),
  };
  return NextResponse.json({ menu: customer, isAdmin: admin, store: storeMeta() });
}

/** Admin save: replaces the whole structured menu. The 3D book re-paginates itself. */
export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Owner login required." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid menu data." }, { status: 400 });
  const clean = normaliseMenu(body);
  const saved = writeMenu(clean);
  return NextResponse.json({ ok: true, menu: saved, store: storeMeta() });
}
