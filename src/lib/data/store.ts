"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_STORE, STORAGE_KEY } from "@/lib/data/defaults";
import { migrateStore } from "@/lib/quotes/migrate";
import type { CompleteFieldJobResult } from "@/lib/field-work/complete-job";
import type { TyzenStore, AppSettings } from "@/lib/data/types";
import type { Site } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";
import type { WorkPlan } from "@/lib/types/plan";

const FETCH_OPTS: RequestInit = {
  credentials: "same-origin",
  cache: "no-store",
};

function loadLocalStore(): TyzenStore {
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

function saveLocalStore(store: TyzenStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function normalizeRemote(data: TyzenStore): TyzenStore {
  return {
    ...DEFAULT_STORE,
    ...data,
    settings: { ...DEFAULT_STORE.settings, ...data.settings },
    certificates: data.certificates ?? [],
    certificateSequence: data.certificateSequence ?? 1,
  };
}

function storeHasUserData(store: TyzenStore): boolean {
  return (
    store.quotes.length > 0 ||
    store.plans.length > 0 ||
    store.certificates.length > 0
  );
}

async function loadRemoteStore(): Promise<{
  store: TyzenStore | null;
  available: boolean;
  error?: string;
}> {
  const res = await fetch("/api/store", FETCH_OPTS);

  if (res.status === 503) {
    return { store: null, available: false, error: "Database not configured on server." };
  }

  if (res.status === 401) {
    return { store: null, available: false, error: "Not signed in." };
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    return {
      store: null,
      available: false,
      error: (body as { error?: string }).error ?? "Could not load from database.",
    };
  }

  const data = (await res.json()) as TyzenStore;
  return { store: normalizeRemote(data), available: true };
}

async function saveRemoteStore(store: TyzenStore): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/store", {
    ...FETCH_OPTS,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(store),
  });

  if (res.ok) return { ok: true };

  const body = await res.json().catch(() => ({}));
  return {
    ok: false,
    error: (body as { error?: string }).error ?? `Save failed (${res.status})`,
  };
}

export function useTyzenStore() {
  const [store, setStore] = useState<TyzenStore>(DEFAULT_STORE);
  const [ready, setReady] = useState(false);
  const [usingDatabase, setUsingDatabase] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const storeRef = useRef(store);
  storeRef.current = store;

  const syncFromServer = useCallback(async (opts?: { pushLocalIfServerEmpty?: boolean }) => {
    const local = loadLocalStore();

    try {
      const { store: remote, available, error } = await loadRemoteStore();

      if (!available || !remote) {
        setUsingDatabase(false);
        setDbError(error ?? "Database not connected — saving in this browser only.");
        setStore(local);
        return false;
      }

      setUsingDatabase(true);

      let merged = remote;

      // Server is source of truth when it has data
      if (storeHasUserData(remote)) {
        merged = remote;
      } else if (opts?.pushLocalIfServerEmpty && storeHasUserData(local)) {
        merged = local;
        const { ok, error: saveErr } = await saveRemoteStore(local);
        if (!ok) {
          setDbError(saveErr ?? "Could not upload local data to database.");
          merged = remote;
        }
      }

      setStore(merged);
      saveLocalStore(merged);
      setDbError(null);
      return true;
    } catch {
      setDbError("Could not load from database.");
      setStore(local);
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      await syncFromServer({ pushLocalIfServerEmpty: true });
      if (!cancelled) setReady(true);
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [syncFromServer]);

  // Re-sync when user returns to the app (e.g. opens on phone after desktop changes)
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible") {
        syncFromServer({ pushLocalIfServerEmpty: false });
      }
    }

    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [syncFromServer]);

  const persist = useCallback((updater: TyzenStore | ((prev: TyzenStore) => TyzenStore)) => {
    setStore((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLocalStore(next);

      saveRemoteStore(next).then(({ ok, error }) => {
        if (ok) {
          setUsingDatabase(true);
          setDbError(null);
        } else {
          setDbError(error ?? "Failed to sync to database.");
        }
      });

      return next;
    });
  }, []);

  const updateSettings = useCallback(
    (settings: Partial<AppSettings>) => {
      persist((prev) => ({ ...prev, settings: { ...prev.settings, ...settings } }));
    },
    [persist]
  );

  const addSite = useCallback(
    (site: Site) => {
      persist((prev) => ({ ...prev, sites: [...prev.sites, site] }));
    },
    [persist]
  );

  const updateSite = useCallback(
    (site: Site) => {
      persist((prev) => ({
        ...prev,
        sites: prev.sites.map((s) => (s.id === site.id ? site : s)),
      }));
    },
    [persist]
  );

  const addQuote = useCallback(
    (quote: Quote) => {
      persist((prev) => ({
        ...prev,
        quotes: [quote, ...prev.quotes],
        quoteSequence: prev.quoteSequence + 1,
      }));
    },
    [persist]
  );

  const updateQuote = useCallback(
    (quote: Quote) => {
      persist((prev) => ({
        ...prev,
        quotes: prev.quotes.map((q) => (q.id === quote.id ? quote : q)),
      }));
    },
    [persist]
  );

  const addPlan = useCallback(
    (plan: WorkPlan) => {
      persist((prev) => ({
        ...prev,
        plans: [plan, ...prev.plans],
        planSequence: prev.planSequence + 1,
      }));
    },
    [persist]
  );

  const updatePlan = useCallback(
    (plan: WorkPlan) => {
      persist((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => (p.id === plan.id ? plan : p)),
      }));
    },
    [persist]
  );

  const nextQuoteNumber = useCallback(() => {
    const year = new Date().getFullYear();
    return `Q-${year}-${String(storeRef.current.quoteSequence).padStart(4, "0")}`;
  }, []);

  const nextPlanNumber = useCallback(() => {
    const year = new Date().getFullYear();
    return `WP-${year}-${String(storeRef.current.planSequence).padStart(4, "0")}`;
  }, []);

  const applyFieldWorkCompletion = useCallback(
    (result: CompleteFieldJobResult) => {
      persist((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => (p.id === result.plan.id ? result.plan : p)),
        certificates: result.certificates,
        certificateSequence: result.certificateSequence,
      }));
    },
    [persist]
  );

  const replaceStore = useCallback(
    (next: TyzenStore) => {
      persist(next);
    },
    [persist]
  );

  const refreshFromDatabase = useCallback(async () => {
    setReady(false);
    await syncFromServer({ pushLocalIfServerEmpty: false });
    setReady(true);
  }, [syncFromServer]);

  return {
    store,
    ready,
    usingDatabase,
    dbError,
    refreshFromDatabase,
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
