"use client";

import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, FileText } from "lucide-react";
import { useTyzenStore } from "@/lib/data/store";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";

export default function DashboardPage() {
  const { store, ready } = useTyzenStore();

  if (!ready) {
    return (
      <div className="flex h-40 items-center justify-center text-muted">Loading…</div>
    );
  }

  const openQuotes = store.quotes.filter((q) =>
    ["draft", "sent", "accepted", "planning"].includes(q.status)
  );
  const activePlans = store.plans.filter((p) =>
    ["draft", "scheduled", "in_progress"].includes(p.status)
  );

  const stats = [
    { label: "Sites", value: store.sites.length, href: "/sites", icon: Building2 },
    { label: "Open quotes", value: openQuotes.length, href: "/quotes", icon: FileText },
    { label: "Active plans", value: activePlans.length, href: "/plans", icon: CalendarDays },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Quote work, plan jobs, complete on site, and issue UK-compliant certificates."
        actions={
          <Link href="/quotes/new">
            <Button>New quote</Button>
          </Link>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href}>
              <Card className="group transition hover:border-primary/30 hover:shadow-elevated">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted opacity-0 transition group-hover:opacity-100" />
                </div>
                <p className="mt-4 text-sm font-medium text-muted">{stat.label}</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground">
                  {stat.value}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="none">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-foreground">Recent quotes</h2>
            <Link
              href="/quotes"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {store.quotes.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">
              No quotes yet. Create your first quote to get started.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {store.quotes.slice(0, 5).map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/quotes/${q.id}`}
                    className="flex items-center justify-between px-5 py-3.5 transition hover:bg-surface-hover"
                  >
                    <div>
                      <p className="font-medium text-foreground">{q.quoteNumber}</p>
                      <p className="text-sm text-muted">
                        £{q.totalIncVat.toFixed(2)} inc VAT
                      </p>
                    </div>
                    <Badge status={q.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card padding="none">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-foreground">Work plans</h2>
            <Link
              href="/plans"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {store.plans.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">
              Start planning from an accepted quote to schedule work here.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {store.plans.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/plans/${p.id}`}
                    className="flex items-center justify-between px-5 py-3.5 transition hover:bg-surface-hover"
                  >
                    <div>
                      <p className="font-medium text-foreground">{p.planNumber}</p>
                      <p className="text-sm text-muted">
                        {p.scheduledJobs.length} job(s)
                      </p>
                    </div>
                    <Badge status={p.status} />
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
