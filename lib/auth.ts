import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "rahat_admin";

function expectedPassword(): string {
  return process.env.ADMIN_PASSWORD || "rahatcafe123";
}

function tokenFor(password: string): string {
  return crypto.createHash("sha256").update(`rahat-cafe:${password}:${expectedPassword()}`).digest("hex");
}

export function checkPassword(candidate: string): boolean {
  const expected = expectedPassword();
  if (!candidate || candidate.length !== expected.length) {
    // still compare in constant-ish time via timingSafeEqual on same-length buffers
    const a = Buffer.from(candidate || "");
    const b = Buffer.from(expected);
    if (a.length === b.length) crypto.timingSafeEqual(a, b);
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

export async function setSession(password: string) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, tokenFor(password), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  const value = jar.get(COOKIE_NAME)?.value;
  if (!value) return false;
  const expected = tokenFor(expectedPassword());
  if (value.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}
