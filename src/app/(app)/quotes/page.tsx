"use client";

import Link from "next/link";
import { useTyzenStore, getSiteName } from "@/lib/data/store";
import { QuoteStatusSelect } from "@/components/quotes/QuoteStatusSelect";
import { Button } from "@/components/ui/Button";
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

export default function QuotesPage() {
  const { store, ready, updateQuote } = useTyzenStore();

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  return (
    <div>
      <PageHeader
        title="Quotes"
        description="Create → sent → accepted or rejected → planning → invoiced. Cancel at any active stage from the quote page."
        actions={
          <Link href="/quotes/new">
            <Button>New quote</Button>
          </Link>
        }
      />

      <DataTable
        empty={
          store.quotes.length === 0 ? (
            <DataTableEmpty>No quotes yet.</DataTableEmpty>
          ) : undefined
        }
      >
        <DataTableHead>
          <DataTableTh>Quote</DataTableTh>
          <DataTableTh className="hidden sm:table-cell">Site</DataTableTh>
          <DataTableTh>Total</DataTableTh>
          <DataTableTh>Status</DataTableTh>
          <DataTableTh className="text-right"> </DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {store.quotes.map((q) => (
            <DataTableRow key={q.id}>
              <DataTableTd className="font-medium">{q.quoteNumber}</DataTableTd>
              <DataTableTd className="hidden text-muted sm:table-cell">
                {getSiteName(store, q.siteId)}
              </DataTableTd>
              <DataTableTd>£{q.totalIncVat.toFixed(2)}</DataTableTd>
              <DataTableTd>
                <QuoteStatusSelect quote={q} onUpdate={updateQuote} />
              </DataTableTd>
              <DataTableTd className="text-right">
                <Link href={`/quotes/${q.id}`} className="font-medium text-primary hover:underline">
                  Open
                </Link>
              </DataTableTd>
            </DataTableRow>
          ))}
        </DataTableBody>
      </DataTable>
    </div>
  );
}
