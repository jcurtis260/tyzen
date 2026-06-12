import { createClient } from "@supabase/supabase-js";

function hasSupabaseConfig() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function verifyCredentials(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (hasSupabaseConfig()) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  const adminEmail = process.env.TYZEN_ADMIN_EMAIL ?? "admin@tyzen.uk";
  const adminPassword = process.env.TYZEN_ADMIN_PASSWORD ?? "changeme";

  if (email === adminEmail && password === adminPassword) {
    return { ok: true };
  }

  return { ok: false, error: "Invalid email or password" };
}
