import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { TyzenUser } from "@/lib/types/user";
import { getSql } from "@/lib/db/client";
import { isDatabaseConfigured } from "@/lib/db/url";

interface UserRow {
  id: string;
  email: string;
  display_name: string | null;
  password_hash: string;
  last_login_at: string | null;
  created_at: string;
}

function rowToUser(row: UserRow): TyzenUser {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name ?? undefined,
    lastLoginAt: row.last_login_at ?? undefined,
    createdAt: row.created_at,
  };
}

export async function ensureUsersTable() {
  const sql = getSql();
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
}

export async function seedDefaultAdminIfEmpty() {
  const sql = getSql();
  const existing = await sql`select count(*)::int as count from tyzen_users`;
  const count = (existing[0] as { count: number }).count;
  if (count > 0) return;

  const email = process.env.TYZEN_ADMIN_EMAIL ?? "admin@tyzen.uk";
  const password = process.env.TYZEN_ADMIN_PASSWORD ?? "changeme";

  await createUser({
    email,
    password,
    displayName: "Administrator",
  });
}

export async function listUsers(): Promise<TyzenUser[]> {
  if (!isDatabaseConfigured()) return [];

  const sql = getSql();
  await ensureUsersTable();
  await seedDefaultAdminIfEmpty();

  const rows = await sql`
    select id, email, display_name, password_hash, last_login_at, created_at
    from tyzen_users
    order by created_at asc
  `;

  return (rows as UserRow[]).map(rowToUser);
}

export async function getUserById(id: string): Promise<TyzenUser | null> {
  if (!isDatabaseConfigured()) return null;

  const sql = getSql();
  const rows = await sql`
    select id, email, display_name, password_hash, last_login_at, created_at
    from tyzen_users
    where id = ${id}
    limit 1
  `;

  const row = rows[0] as UserRow | undefined;
  return row ? rowToUser(row) : null;
}

export async function getUserByEmail(email: string): Promise<(TyzenUser & { passwordHash: string }) | null> {
  if (!isDatabaseConfigured()) return null;

  const sql = getSql();
  await ensureUsersTable();
  await seedDefaultAdminIfEmpty();

  const normalized = email.trim().toLowerCase();
  const rows = await sql`
    select id, email, display_name, password_hash, last_login_at, created_at
    from tyzen_users
    where lower(email) = ${normalized}
    limit 1
  `;

  const row = rows[0] as UserRow | undefined;
  if (!row) return null;

  return { ...rowToUser(row), passwordHash: row.password_hash };
}

export async function createUser(input: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<TyzenUser> {
  const sql = getSql();
  await ensureUsersTable();

  const email = input.email.trim().toLowerCase();
  const passwordHash = hashPassword(input.password);

  const rows = await sql`
    insert into tyzen_users (email, password_hash, display_name)
    values (${email}, ${passwordHash}, ${input.displayName ?? null})
    returning id, email, display_name, password_hash, last_login_at, created_at
  `;

  return rowToUser(rows[0] as UserRow);
}

export async function recordUserLogin(userId: string): Promise<void> {
  const sql = getSql();
  await sql`
    update tyzen_users
    set last_login_at = now(), updated_at = now()
    where id = ${userId}
  `;
}

export async function verifyUserCredentials(
  email: string,
  password: string
): Promise<TyzenUser | null> {
  const user = await getUserByEmail(email);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;

  await recordUserLogin(user.id);
  const updated = await getUserById(user.id);
  return updated;
}
