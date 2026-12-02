import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { toIsoDate } from "./dates";
import { cache } from "react";
import { db, schema } from "@/db";

const COOKIE_NAME = "fritz_session";
const SESSION_DAYS = 30;

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: "guest" | "admin";
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Új munkamenetet hoz létre és beállítja a httpOnly cookie-t. */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);

  await db.insert(schema.sessions).values({
    id: hashToken(token),
    userId,
    expiresAt,
  });

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    await db
      .delete(schema.sessions)
      .where(eq(schema.sessions.id, hashToken(token)));
  }
  store.delete(COOKIE_NAME);
}

/**
 * A bejelentkezett felhasználó, vagy null. Kérésenként egyszer fut le
 * (React `cache`), akárhány komponens hívja.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  // Az adatbázis-kapcsolat felépítése véletlenszámot használ, ez nem futhat
  // előrenderelés közben.
  await connection();

  const [row] = await db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      role: schema.users.role,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(
      and(
        eq(schema.sessions.id, hashToken(token)),
        gt(schema.sessions.expiresAt, sql`now()`),
      ),
    )
    .limit(1);

  return row ?? null;
});

/** Védett oldalakhoz és műveletekhez: ha nincs bejelentkezve, átirányít. */
export async function requireUser(next = "/"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/bejelentkezes?next=${encodeURIComponent(next)}`);
  return user;
}

/** Admin oldalakhoz és műveletekhez: vendégnek úgy tesz, mintha nem létezne. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser("/admin");
  if (user.role !== "admin") notFound();
  return user;
}

/**
 * A mai nap a szálláshely időzónájában. A `connection()` jelzi a Next.js-nek,
 * hogy ez kérésenként számolódik, nem kerülhet az előre renderelt oldalba.
 */
export async function getToday(): Promise<string> {
  await connection();
  return toIsoDate(new Date());
}

/** Csak relatív, saját oldalra mutató visszairányítást engedünk. */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\"))
    return "/";
  return value;
}
