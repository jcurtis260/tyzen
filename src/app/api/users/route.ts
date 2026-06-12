import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { createUser, listUsers } from "@/lib/db/users";
import { isDatabaseConfigured } from "@/lib/db/url";

export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      useLegacy: true,
      users: [
        {
          id: current.id,
          email: current.email,
          displayName: current.displayName,
          lastLoginAt: current.lastLoginAt,
          createdAt: current.createdAt,
        },
      ],
      currentUserId: current.id,
    });
  }

  const users = await listUsers();
  return NextResponse.json({ users, currentUserId: current.id });
}

export async function POST(request: Request) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Connect a database to add team users." },
      { status: 503 }
    );
  }

  const body = await request.json();
  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");
  const displayName = String(body.displayName ?? "").trim() || undefined;

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 }
    );
  }

  try {
    const user = await createUser({ email, password, displayName });
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create user";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json({ error: "A user with this email already exists" }, { status: 409 });
    }
    console.error("Create user failed", err);
    return NextResponse.json({ error: "Could not create user" }, { status: 500 });
  }
}
