"use client";

import { useCallback } from "react";
import { useTyzenStore } from "@/lib/data/store";
import { downloadQuotePdf } from "@/lib/pdf/quote-pdf";
import type { Quote } from "@/lib/types/quote";

export function useQuotePdf() {
  const { store } = useTyzenStore();

  const download = useCallback(
    (quote: Quote) => {
      const site = store.sites.find((s) => s.id === quote.siteId);
      if (!site) {
        alert("Site not found for this quote. Cannot generate PDF.");
        return;
      }
      downloadQuotePdf({
        quote,
        site,
        settings: store.settings,
      });
    },
    [store.sites, store.settings]
  );

  return { download };
}
