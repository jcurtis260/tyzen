"use client";

import Link from "next/link";
import { useTyzenStore } from "@/lib/data/store";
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

export default function SitesPage() {
  const { store, ready } = useTyzenStore();

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  return (
    <div>
      <PageHeader
        title="Sites"
        description="Client locations, access details, and equipment registers."
        actions={
          <Link href="/quotes/new">
            <Button>New quote</Button>
          </Link>
        }
      />

      <DataTable
        empty={
          store.sites.length === 0 ? (
            <DataTableEmpty>
              No sites yet. Create one when you{" "}
              <Link href="/quotes/new" className="text-primary hover:underline">
                start a new quote
              </Link>
              .
            </DataTableEmpty>
          ) : undefined
        }
      >
        <DataTableHead>
          <DataTableTh>Site</DataTableTh>
          <DataTableTh className="hidden sm:table-cell">Client</DataTableTh>
          <DataTableTh className="hidden md:table-cell">Postcode</DataTableTh>
          <DataTableTh className="text-right"> </DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {store.sites.map((site) => (
            <DataTableRow key={site.id}>
              <DataTableTd className="font-medium">{site.name}</DataTableTd>
              <DataTableTd className="hidden text-muted sm:table-cell">
                {site.clientName}
              </DataTableTd>
              <DataTableTd className="hidden text-muted md:table-cell">
                {site.postcode}
              </DataTableTd>
              <DataTableTd className="text-right">
                <Link href={`/sites/${site.id}`} className="font-medium text-primary hover:underline">
                  View
                </Link>
              </DataTableTd>
            </DataTableRow>
          ))}
        </DataTableBody>
      </DataTable>
    </div>
  );
}
