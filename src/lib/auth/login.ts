import { createClient } from "@supabase/supabase-js";
import { LEGACY_SESSION_ID } from "@/lib/auth/session";
import { verifyUserCredentials } from "@/lib/db/users";
import { isDatabaseConfigured } from "@/lib/db/url";
import type { TyzenUser } from "@/lib/types/user";

function hasSupabaseConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export type LoginResult =
  | { ok: true; userId: string; user?: TyzenUser }
  | { ok: false; error: string };

export async function verifyCredentials(
  email: string,
  password: string
): Promise<LoginResult> {
  if (hasSupabaseConfig()) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, userId: LEGACY_SESSION_ID };
  }

  if (isDatabaseConfigured()) {
    const user = await verifyUserCredentials(email, password);
    if (!user) return { ok: false, error: "Invalid email or password" };
    return { ok: true, userId: user.id, user };
  }

  const adminEmail = (process.env.TYZEN_ADMIN_EMAIL ?? "admin@tyzen.uk").toLowerCase();
  const adminPassword = process.env.TYZEN_ADMIN_PASSWORD ?? "changeme";

  if (email.trim().toLowerCase() === adminEmail && password === adminPassword) {
    return { ok: true, userId: LEGACY_SESSION_ID };
  }

  return { ok: false, error: "Invalid email or password" };
}
