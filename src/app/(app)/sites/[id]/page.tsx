"use client";

import { use } from "react";
import Link from "next/link";
import { SiteForm } from "@/components/sites/SiteForm";
import { useTyzenStore } from "@/lib/data/store";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";

export default function SiteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { store, ready, updateSite } = useTyzenStore();
  const site = store.sites.find((s) => s.id === id);

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }
  if (!site) {
    return (
      <div>
        <p className="text-foreground">Site not found.</p>
        <Link href="/sites">
          <Button variant="secondary" className="mt-4">
            Back to sites
          </Button>
        </Link>
      </div>
    );
  }

  const siteQuotes = store.quotes.filter((q) => q.siteId === id);
  const sitePlans = store.plans.filter((p) => p.siteId === id);

  return (
    <div className="space-y-8">
      <PageHeader
        title={site.name}
        description={site.clientName}
        actions={
          <Link href={`/quotes/new?siteId=${site.id}`}>
            <Button>Quote this site</Button>
          </Link>
        }
      />

      <Card>
        <h2 className="mb-4 text-base font-semibold text-foreground">Edit details</h2>
        <SiteForm
          initial={site}
          onSubmit={(updated) => updateSite(updated)}
          submitLabel="Update site"
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="sm">
          <h2 className="font-semibold text-foreground">Quotes ({siteQuotes.length})</h2>
          {siteQuotes.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No quotes for this site.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {siteQuotes.map((q) => (
                <li key={q.id}>
                  <Link href={`/quotes/${q.id}`} className="text-sm text-primary hover:underline">
                    {q.quoteNumber} — £{q.totalIncVat.toFixed(2)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card padding="sm">
          <h2 className="font-semibold text-foreground">Plans ({sitePlans.length})</h2>
          {sitePlans.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No plans for this site.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {sitePlans.map((p) => (
                <li key={p.id}>
                  <Link href={`/plans/${p.id}`} className="text-sm text-primary hover:underline">
                    {p.planNumber}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
