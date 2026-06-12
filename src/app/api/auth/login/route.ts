import { NextResponse } from "next/server";
import { verifyCredentials } from "@/lib/auth/login";
import { attachSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  const result = await verifyCredentials(email, password);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const response = NextResponse.json({
    ok: true,
    user: result.user
      ? {
          id: result.user.id,
          email: result.user.email,
          displayName: result.user.displayName,
          lastLoginAt: result.user.lastLoginAt,
        }
      : undefined,
  });
  return attachSessionCookie(response, result.userId);
}
