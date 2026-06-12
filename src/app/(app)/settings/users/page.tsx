"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { TyzenUser } from "@/lib/types/user";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from "@/components/ui/DataTable";

function formatWhen(iso?: string): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SettingsUsersPage() {
  const [users, setUsers] = useState<TyzenUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [useLegacy, setUseLegacy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/users", { credentials: "same-origin" });
      if (!res.ok) throw new Error("Could not load users");
      const data = await res.json();
      setUsers(data.users ?? []);
      setCurrentUserId(data.currentUserId ?? null);
      setUseLegacy(Boolean(data.useLegacy));
    } catch {
      setError("Could not load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const currentUser = users.find((u) => u.id === currentUserId);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setCreating(true);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create user");
        return;
      }
      setEmail("");
      setPassword("");
      setDisplayName("");
      setMessage(`User ${data.user.email} created. They can sign in from the login page.`);
      await loadUsers();
    } catch {
      setError("Could not create user.");
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Team accounts sign in with email and password. Last login is recorded on each sign-in."
        actions={
          <Link href="/settings">
            <Button variant="secondary">Back to settings</Button>
          </Link>
        }
      />

      {currentUser && (
        <Card padding="sm" className="border-primary/20 bg-primary/5">
          <p className="text-sm font-medium text-foreground">Signed in as</p>
          <p className="mt-1 text-lg font-semibold text-foreground">
            {currentUser.displayName ?? currentUser.email}
          </p>
          <p className="text-sm text-muted">{currentUser.email}</p>
          <p className="mt-3 text-sm text-muted">
            Last login:{" "}
            <span className="font-medium text-foreground">
              {formatWhen(currentUser.lastLoginAt)}
            </span>
          </p>
        </Card>
      )}

      {useLegacy && (
        <Card padding="sm" className="border-warning/30 bg-warning/5">
          <p className="text-sm text-muted">
            User accounts are managed via environment variables until a database is connected.
            Add <code className="text-foreground">DATABASE_URL</code> on Vercel to enable team
            users.
          </p>
        </Card>
      )}

      <Card>
        <CardHeader
          title="Team members"
          description="Everyone listed here can sign in at the login page with their email and password."
        />
        <DataTable
          empty={
            users.length === 0 ? (
              <DataTableEmpty>No users yet.</DataTableEmpty>
            ) : undefined
          }
        >
          <DataTableHead>
            <DataTableTh>Name</DataTableTh>
            <DataTableTh className="hidden sm:table-cell">Email</DataTableTh>
            <DataTableTh>Last login</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {users.map((user) => (
              <DataTableRow key={user.id}>
                <DataTableTd>
                  <span className="font-medium text-foreground">
                    {user.displayName ?? "—"}
                  </span>
                  {user.id === currentUserId && (
                    <span className="ml-2 text-xs text-primary">(you)</span>
                  )}
                  <p className="mt-0.5 text-sm text-muted sm:hidden">{user.email}</p>
                </DataTableTd>
                <DataTableTd className="hidden text-muted sm:table-cell">
                  {user.email}
                </DataTableTd>
                <DataTableTd className="text-muted">{formatWhen(user.lastLoginAt)}</DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      </Card>

      {!useLegacy && (
        <Card>
          <CardHeader
            title="Add user"
            description="Create a new login. Password must be at least 8 characters."
          />
          <form onSubmit={handleCreate} className="grid max-w-md gap-4">
            <Input
              label="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. James Curtis"
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
            {error && (
              <p className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}
            {message && (
              <p className="rounded-lg border border-success/30 bg-success/5 px-3 py-2 text-sm text-foreground">
                {message}
              </p>
            )}
            <Button type="submit" disabled={creating}>
              {creating ? "Creating…" : "Create user"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
