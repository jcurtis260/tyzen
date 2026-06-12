import { DEFAULT_STORE } from "@/lib/data/defaults";
import { migrateStore } from "@/lib/quotes/migrate";
import type { TyzenStore } from "@/lib/data/types";
import { isDatabaseConfigured } from "@/lib/db/url";
import {
  loadAppStateFromDb as loadRelational,
  saveStoreToDb,
} from "@/lib/db/repository";

function normalizeStore(payload: unknown): TyzenStore {
  const migrated = migrateStore((payload ?? {}) as Partial<TyzenStore>);
  return {
    ...DEFAULT_STORE,
    ...migrated,
    settings: { ...DEFAULT_STORE.settings, ...migrated.settings },
    certificates: migrated.certificates ?? [],
    certificateSequence: migrated.certificateSequence ?? 1,
  };
}

/** @deprecated Legacy blob — relational tables are used when DATABASE_URL is set */
export async function ensureAppStateTable() {
  /* no-op; kept for backwards compatibility */
}

export async function loadAppStateFromDb(): Promise<TyzenStore | null> {
  if (!isDatabaseConfigured()) return null;
  return loadRelational();
}

export async function saveAppStateToDb(store: TyzenStore): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await saveStoreToDb(store);
}

export { normalizeStore };
