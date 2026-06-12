import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { loadAppStateFromDb, saveAppStateToDb } from "@/lib/db/app-state";
import { isDatabaseConfigured } from "@/lib/db/url";
import type { TyzenStore } from "@/lib/data/types";

export async function GET() {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ useLocal: true }, { status: 503 });
  }

  try {
    const store = await loadAppStateFromDb();
    return NextResponse.json(store);
  } catch (err) {
    console.error("Failed to load store from database", err);
    return NextResponse.json({ error: "Database load failed" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ useLocal: true }, { status: 503 });
  }

  try {
    const store = (await request.json()) as TyzenStore;
    await saveAppStateToDb(store);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to save store to database", err);
    return NextResponse.json({ error: "Database save failed" }, { status: 500 });
  }
}
