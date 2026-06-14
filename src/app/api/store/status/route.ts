import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db/url";
import { getSql } from "@/lib/db/client";
import { ensureTyzenSchema } from "@/lib/db/schema";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const configured = isDatabaseConfigured();

  if (!configured) {
    return NextResponse.json({
      configured: false,
      connected: false,
      message: "DATABASE_URL is not set — data is saved in the browser only.",
    });
  }

  if (!(await getSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = getSql();
    await ensureTyzenSchema();

    const [sites, quotes, plans, users] = await Promise.all([
      sql`select count(*)::int as c from sites`,
      sql`select count(*)::int as c from quotes`,
      sql`select count(*)::int as c from work_plans`,
      sql`select count(*)::int as c from tyzen_users`,
    ]);

    return NextResponse.json({
      configured: true,
      connected: true,
      counts: {
        sites: (sites[0] as { c: number }).c,
        quotes: (quotes[0] as { c: number }).c,
        plans: (plans[0] as { c: number }).c,
        users: (users[0] as { c: number }).c,
      },
    });
  } catch (err) {
    console.error("Database status check failed", err);
    return NextResponse.json({
      configured: true,
      connected: false,
      message: err instanceof Error ? err.message : "Database connection failed",
    });
  }
}
