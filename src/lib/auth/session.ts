import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { getUserById } from "@/lib/db/users";
import { isDatabaseConfigured } from "@/lib/db/url";
import type { TyzenUser } from "@/lib/types/user";

const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
export const LEGACY_SESSION_ID = "legacy";

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: SESSION_MAX_AGE,
    path: "/",
  };
}

export function attachSessionCookie(response: NextResponse, userId: string) {
  response.cookies.set(SESSION_COOKIE, userId, sessionCookieOptions());
  return response;
}

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(SESSION_COOKIE)?.value;
  if (!value) return null;
  return value;
}

export async function getSession(): Promise<boolean> {
  return Boolean(await getSessionUserId());
}

export async function getCurrentUser(): Promise<TyzenUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  if (userId === LEGACY_SESSION_ID || userId === "1" || !isDatabaseConfigured()) {
    const email = process.env.TYZEN_ADMIN_EMAIL ?? "admin@tyzen.uk";
    return {
      id: LEGACY_SESSION_ID,
      email,
      displayName: "Administrator",
      createdAt: new Date().toISOString(),
    };
  }

  return getUserById(userId);
}

export async function setSessionCookie(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, userId, sessionCookieOptions());
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
