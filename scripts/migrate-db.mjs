import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";
import { loadEnvFiles } from "./load-env.mjs";

loadEnvFiles();

const url =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.POSTGRES_URL_NON_POOLING;

if (!url) {
  console.error(
    "DATABASE_URL not found. Add it to .env.local (see .env.example) or export it in your shell."
  );
  process.exit(1);
}

const sql = neon(url);

/** Run a SQL file — strips comment lines, does not drop statements that follow a header comment */
async function runSqlFile(relativePath) {
  const path = resolve(process.cwd(), relativePath);
  const content = readFileSync(path, "utf8");
  const withoutComments = content
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  const statements = withoutComments
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await sql.query(statement);
  }
}

console.log("Running migrations…");

await sql`
  create table if not exists tyzen_app_state (
    id text primary key default 'default',
    payload jsonb not null default '{}',
    updated_at timestamptz not null default now()
  )
`;

await sql`
  create table if not exists tyzen_users (
    id uuid primary key default gen_random_uuid(),
    email text not null unique,
    password_hash text not null,
    display_name text,
    last_login_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  )
`;

await runSqlFile("supabase/migrations/004_tyzen_core.sql");

console.log("All tables ready:");
console.log("  - tyzen_settings, tyzen_sequences");
console.log("  - sites, quotes, work_plans, jobs, certificates");
console.log("  - tyzen_users, tyzen_app_state (legacy)");
