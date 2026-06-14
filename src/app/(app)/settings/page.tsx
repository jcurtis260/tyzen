"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useTyzenStore } from "@/lib/data/store";
import { downloadStoreBackup, parseImportedStore } from "@/lib/data/sync";
import { getAllModules } from "@/modules/registry";
import { MODULE_UK_COMPLIANCE } from "@/lib/uk/compliance";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default function SettingsPage() {
  const {
    store,
    ready,
    usingDatabase,
    dbError,
    refreshFromDatabase,
    updateSettings,
    replaceStore,
  } = useTyzenStore();
  const modules = getAllModules();
  const importRef = useRef<HTMLInputElement>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState<{
    connected?: boolean;
    counts?: { sites: number; quotes: number; plans: number };
    message?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/store/status", { credentials: "same-origin", cache: "no-store" })
      .then((r) => r.json())
      .then(setDbStatus)
      .catch(() => setDbStatus({ connected: false, message: "Could not check database" }));
  }, [usingDatabase, store.quotes.length]);

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Company details for PDF quotes, quoting defaults, and service modules."
      />

      {(dbError || dbStatus) && (
        <Card
          padding="sm"
          className={`mb-8 ${
            usingDatabase && dbStatus?.connected
              ? "border-success/30 bg-success/5"
              : "border-warning/30 bg-warning/5"
          }`}
        >
          <p className="text-sm font-medium text-foreground">
            {usingDatabase && dbStatus?.connected
              ? "Database connected"
              : "Database not syncing"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {dbError ??
              (dbStatus?.connected
                ? `Stored in Neon: ${dbStatus.counts?.quotes ?? 0} quote(s), ${dbStatus.counts?.plans ?? 0} plan(s), ${dbStatus.counts?.sites ?? 0} site(s).`
                : dbStatus?.message ??
                  "Set DATABASE_URL on Vercel and redeploy.")}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => refreshFromDatabase()}
          >
            Refresh from database
          </Button>
        </Card>
      )}

      <div className="mb-8 grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader
            title="Users"
            description="Manage team logins, passwords, and view last sign-in times."
          />
          <Link href="/settings/users">
            <Button variant="secondary">Manage users</Button>
          </Link>
        </Card>

        <Card>
          <CardHeader
            title="Backup & restore"
            description="Quotes, plans, jobs, and settings save to the database automatically. Use backup files for exports or migration."
          />
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => downloadStoreBackup(store)}>
              Export backup
            </Button>
            <Button type="button" onClick={() => importRef.current?.click()}>
              Import backup
            </Button>
          </div>
        </Card>
      </div>

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const text = await file.text();
            replaceStore(parseImportedStore(text));
            setSyncMessage("Data imported successfully. Open Jobs or Quotes to continue.");
          } catch {
            setSyncMessage("Could not import file. Check it is a Tyzen backup.");
          }
          e.target.value = "";
        }}
      />
      {syncMessage && (
        <p className="mb-8 text-sm text-muted">{syncMessage}</p>
      )}

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Appearance" description="Light, dark, or match system preference." />
          <ThemeToggle />
        </Card>

        <Card>
          <CardHeader title="Quoting defaults" />
          <div className="space-y-4">
            <Input
              label="Default hourly rate (£)"
              type="number"
              min={0}
              step={0.01}
              value={store.settings.defaultHourlyRate}
              onChange={(e) =>
                updateSettings({ defaultHourlyRate: parseFloat(e.target.value) || 0 })
              }
            />
            <Input
              label="VAT rate (%)"
              type="number"
              min={0}
              max={100}
              value={store.settings.vatRatePercent}
              onChange={(e) =>
                updateSettings({ vatRatePercent: parseFloat(e.target.value) || 0 })
              }
            />
            <Input
              label="Quote validity (days)"
              type="number"
              min={1}
              value={store.settings.quoteValidityDays}
              onChange={(e) =>
                updateSettings({ quoteValidityDays: parseInt(e.target.value, 10) || 30 })
              }
            />
            <p className="text-xs text-muted">Changes save automatically.</p>
          </div>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader
          title="Company details"
          description="Shown on client-facing quote PDFs. Tyzen is the system — your company name appears on the document."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Company / trading name"
            value={store.settings.companyName}
            onChange={(e) => updateSettings({ companyName: e.target.value })}
            placeholder="e.g. Western Cleaning Services Ltd"
          />
          <Input
            label="VAT registration number"
            value={store.settings.vatNumber ?? ""}
            onChange={(e) => updateSettings({ vatNumber: e.target.value })}
            placeholder="GB 123 4567 89"
          />
          <Input
            label="Address line 1"
            value={store.settings.companyAddressLine1 ?? ""}
            onChange={(e) => updateSettings({ companyAddressLine1: e.target.value })}
          />
          <Input
            label="Address line 2"
            value={store.settings.companyAddressLine2 ?? ""}
            onChange={(e) => updateSettings({ companyAddressLine2: e.target.value })}
          />
          <Input
            label="City"
            value={store.settings.companyCity ?? ""}
            onChange={(e) => updateSettings({ companyCity: e.target.value })}
          />
          <Input
            label="Postcode"
            value={store.settings.companyPostcode ?? ""}
            onChange={(e) => updateSettings({ companyPostcode: e.target.value })}
          />
          <Input
            label="Phone"
            value={store.settings.companyPhone ?? ""}
            onChange={(e) => updateSettings({ companyPhone: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={store.settings.companyEmail ?? ""}
            onChange={(e) => updateSettings({ companyEmail: e.target.value })}
          />
        </div>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">
            Default terms & conditions (on PDF)
          </span>
          <textarea
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
            rows={4}
            value={store.settings.quoteTerms ?? ""}
            onChange={(e) => updateSettings({ quoteTerms: e.target.value })}
          />
        </label>
      </Card>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">
          Service modules
        </h2>
        <p className="mb-4 text-sm text-muted">
          Enabled service types, UK standards, and certificate wording per module.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {modules.map((mod) => (
            <Card key={mod.id} padding="sm">
              <div className="flex items-start gap-3">
                <span
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-border"
                  style={{ backgroundColor: mod.colour }}
                />
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{mod.name}</p>
                  <p className="mt-1 text-sm text-muted">{mod.description}</p>
                  <p className="mt-3 text-xs font-medium uppercase tracking-wider text-muted">
                    UK standards
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {MODULE_UK_COMPLIANCE[mod.id].primaryStandards.join(", ")}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {MODULE_UK_COMPLIANCE[mod.id].certificateDisclaimer}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
