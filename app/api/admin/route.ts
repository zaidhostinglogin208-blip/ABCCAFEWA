import { NextResponse } from "next/server";
import { checkPassword, clearSession, isAdmin, setSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const password = String(body.password ?? "");
  if (!checkPassword(password)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  await setSession(password);
  return NextResponse.json({ authenticated: true });
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ authenticated: false });
}
