"use client";

import Link from "next/link";
import { useTyzenStore, getSiteName } from "@/lib/data/store";
import { Badge } from "@/components/ui/Badge";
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

export default function PlansPage() {
  const { store, ready } = useTyzenStore();

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  const activePlans = store.plans.filter((p) => {
    const quote = store.quotes.find((q) => q.id === p.quoteId);
    return quote?.status === "planning";
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Planning"
        description="Schedule jobs for quotes in the planning stage. Start planning from an accepted quote."
      />

      {activePlans.length > 0 && (
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 px-4 py-3 text-sm text-muted">
          <span className="font-medium text-foreground">{activePlans.length} active plan(s)</span>
          {" — "}open a plan to set dates, assign work, and complete on site.
        </div>
      )}

      <DataTable
        empty={
          store.plans.length === 0 ? (
            <DataTableEmpty>
              No work plans yet. Accept a quote, then use &ldquo;Start planning&rdquo; on the quote page.
            </DataTableEmpty>
          ) : undefined
        }
      >
        <DataTableHead>
          <DataTableTh>Plan</DataTableTh>
          <DataTableTh className="hidden sm:table-cell">Site</DataTableTh>
          <DataTableTh className="hidden md:table-cell">Quote</DataTableTh>
          <DataTableTh>Jobs</DataTableTh>
          <DataTableTh>Status</DataTableTh>
          <DataTableTh className="text-right"> </DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {store.plans.map((p) => {
            const quote = store.quotes.find((q) => q.id === p.quoteId);
            return (
              <DataTableRow key={p.id}>
                <DataTableTd className="font-medium">{p.planNumber}</DataTableTd>
                <DataTableTd className="hidden text-muted sm:table-cell">
                  {getSiteName(store, p.siteId)}
                </DataTableTd>
                <DataTableTd className="hidden text-muted md:table-cell">
                  {quote ? (
                    <Link href={`/quotes/${quote.id}`} className="text-primary hover:underline">
                      {quote.quoteNumber}
                    </Link>
                  ) : (
                    "—"
                  )}
                </DataTableTd>
                <DataTableTd>{p.scheduledJobs.length}</DataTableTd>
                <DataTableTd>
                  {quote ? <Badge status={quote.status} /> : <Badge status={p.status} />}
                </DataTableTd>
                <DataTableTd className="text-right">
                  <Link href={`/plans/${p.id}`} className="font-medium text-primary hover:underline">
                    {quote?.status === "planning" ? "Plan jobs" : "Open"}
                  </Link>
                </DataTableTd>
              </DataTableRow>
            );
          })}
        </DataTableBody>
      </DataTable>
    </div>
  );
}
