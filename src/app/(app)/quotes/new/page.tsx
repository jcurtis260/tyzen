"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { QuoteBuilder } from "@/components/quotes/QuoteBuilder";
import {
  SiteSelector,
  createEmptySite,
  resolveQuoteSiteId,
  type SiteSelectionMode,
} from "@/components/quotes/SiteSelector";
import { useTyzenStore } from "@/lib/data/store";
import { downloadQuotePdf } from "@/lib/pdf/quote-pdf";
import { isSiteComplete } from "@/components/sites/SiteFields";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Site } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";

function NewQuoteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedSite = searchParams.get("siteId") ?? "";
  const startNewSite = searchParams.get("newSite") === "true";

  const { store, ready, addQuote, addSite, nextQuoteNumber } = useTyzenStore();

  const [mode, setMode] = useState<SiteSelectionMode>("existing");
  const [existingSiteId, setExistingSiteId] = useState("");
  const [newSite, setNewSite] = useState<Site>(createEmptySite);
  const [activeSiteId, setActiveSiteId] = useState("");

  useEffect(() => {
    if (!ready) return;

    if (startNewSite || store.sites.length === 0) {
      setMode("new");
      return;
    }

    if (preselectedSite && store.sites.some((s) => s.id === preselectedSite)) {
      setMode("existing");
      setExistingSiteId(preselectedSite);
      setActiveSiteId(preselectedSite);
      return;
    }

    setMode("existing");
    const first = store.sites[0]?.id ?? "";
    setExistingSiteId(first);
    setActiveSiteId(first);
  }, [ready, store.sites, preselectedSite, startNewSite]);

  useEffect(() => {
    if (mode === "existing") {
      setActiveSiteId(existingSiteId);
    } else {
      setActiveSiteId("");
    }
  }, [mode, existingSiteId]);

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  function handleSave(quote: Quote) {
    const siteId = resolveQuoteSiteId(mode, existingSiteId, newSite, addSite);
    if (!siteId) return;

    const saved = {
      ...quote,
      siteId,
      quoteNumber: nextQuoteNumber(),
      ...(quote.status === "sent" ? { sentAt: new Date().toISOString() } : {}),
    };
    addQuote(saved);

    if (quote.status === "sent") {
      const site =
        mode === "existing"
          ? store.sites.find((s) => s.id === siteId)!
          : { ...newSite, id: siteId };
      downloadQuotePdf({ quote: saved, site, settings: store.settings });
    }

    router.push(`/quotes/${saved.id}`);
  }

  const canSaveQuote =
    mode === "existing" ? Boolean(activeSiteId) : isSiteComplete(newSite);

  return (
    <div className="space-y-6">
      <PageHeader
        title="New quote"
        description="Select an existing site or add a new one, then build your quote."
      />

      <Card>
        <CardHeader
          title="Site"
          description="Quote will be linked to this client location."
        />
        <SiteSelector
          sites={store.sites}
          mode={mode}
          onModeChange={setMode}
          existingSiteId={existingSiteId}
          onExistingSiteIdChange={setExistingSiteId}
          newSite={newSite}
          onNewSiteChange={setNewSite}
        />
      </Card>

      {(mode === "existing" ? activeSiteId : true) && (
        <QuoteBuilder
          siteId={mode === "existing" ? activeSiteId : newSite.id}
          settings={store.settings}
          onSave={handleSave}
          canSave={canSaveQuote}
        />
      )}
    </div>
  );
}

export default function NewQuotePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-40 items-center justify-center text-muted">Loading…</div>
      }
    >
      <NewQuoteForm />
    </Suspense>
  );
}
