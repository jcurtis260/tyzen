"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_STORE, STORAGE_KEY } from "@/lib/data/defaults";
import { migrateStore } from "@/lib/quotes/migrate";
import type { CompleteFieldJobResult } from "@/lib/field-work/complete-job";
import type { TyzenStore, AppSettings } from "@/lib/data/types";
import type { Site } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";
import type { WorkPlan } from "@/lib/types/plan";

function loadStore(): TyzenStore {
  if (typeof window === "undefined") return DEFAULT_STORE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE;
    const parsed = JSON.parse(raw) as Partial<TyzenStore>;
    const migrated = migrateStore(parsed);
    return {
      ...DEFAULT_STORE,
      ...migrated,
      certificates: migrated.certificates ?? [],
      certificateSequence: migrated.certificateSequence ?? 1,
      settings: { ...DEFAULT_STORE.settings, ...migrated.settings },
    };
  } catch {
    return DEFAULT_STORE;
  }
}

function saveStore(store: TyzenStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function useTyzenStore() {
  const [store, setStore] = useState<TyzenStore>(DEFAULT_STORE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStore(loadStore());
    setReady(true);
  }, []);

  const persist = useCallback((next: TyzenStore) => {
    setStore(next);
    saveStore(next);
  }, []);

  const updateSettings = useCallback(
    (settings: Partial<AppSettings>) => {
      persist({ ...store, settings: { ...store.settings, ...settings } });
    },
    [persist, store]
  );

  const addSite = useCallback(
    (site: Site) => {
      persist({ ...store, sites: [...store.sites, site] });
    },
    [persist, store]
  );

  const updateSite = useCallback(
    (site: Site) => {
      persist({
        ...store,
        sites: store.sites.map((s) => (s.id === site.id ? site : s)),
      });
    },
    [persist, store]
  );

  const addQuote = useCallback(
    (quote: Quote) => {
      persist({
        ...store,
        quotes: [quote, ...store.quotes],
        quoteSequence: store.quoteSequence + 1,
      });
    },
    [persist, store]
  );

  const updateQuote = useCallback(
    (quote: Quote) => {
      persist({
        ...store,
        quotes: store.quotes.map((q) => (q.id === quote.id ? quote : q)),
      });
    },
    [persist, store]
  );

  const addPlan = useCallback(
    (plan: WorkPlan) => {
      persist({
        ...store,
        plans: [plan, ...store.plans],
        planSequence: store.planSequence + 1,
      });
    },
    [persist, store]
  );

  const updatePlan = useCallback(
    (plan: WorkPlan) => {
      persist({
        ...store,
        plans: store.plans.map((p) => (p.id === plan.id ? plan : p)),
      });
    },
    [persist, store]
  );

  const nextQuoteNumber = useCallback(() => {
    const year = new Date().getFullYear();
    return `Q-${year}-${String(store.quoteSequence).padStart(4, "0")}`;
  }, [store.quoteSequence]);

  const nextPlanNumber = useCallback(() => {
    const year = new Date().getFullYear();
    return `WP-${year}-${String(store.planSequence).padStart(4, "0")}`;
  }, [store.planSequence]);

  const applyFieldWorkCompletion = useCallback(
    (result: CompleteFieldJobResult) => {
      persist({
        ...store,
        plans: store.plans.map((p) => (p.id === result.plan.id ? result.plan : p)),
        certificates: result.certificates,
        certificateSequence: result.certificateSequence,
      });
    },
    [persist, store]
  );

  const replaceStore = useCallback(
    (next: TyzenStore) => {
      persist(next);
    },
    [persist]
  );

  return {
    store,
    ready,
    updateSettings,
    addSite,
    updateSite,
    addQuote,
    updateQuote,
    addPlan,
    updatePlan,
    applyFieldWorkCompletion,
    replaceStore,
    nextQuoteNumber,
    nextPlanNumber,
  };
}

export function getSiteName(store: TyzenStore, siteId: string): string {
  return store.sites.find((s) => s.id === siteId)?.name ?? "Unknown site";
}
