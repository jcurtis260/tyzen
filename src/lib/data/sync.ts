import { DEFAULT_STORE } from "@/lib/data/defaults";
import { migrateStore } from "@/lib/quotes/migrate";
import type { TyzenStore } from "@/lib/data/types";

export function exportStoreJson(store: TyzenStore): string {
  return JSON.stringify(store, null, 2);
}

export function parseImportedStore(json: string): TyzenStore {
  const parsed = JSON.parse(json) as Partial<TyzenStore>;
  const migrated = migrateStore(parsed);
  return {
    ...DEFAULT_STORE,
    ...migrated,
    settings: { ...DEFAULT_STORE.settings, ...migrated.settings },
    certificates: migrated.certificates ?? [],
    certificateSequence: migrated.certificateSequence ?? 1,
  };
}

export function downloadStoreBackup(store: TyzenStore) {
  const blob = new Blob([exportStoreJson(store)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `tyzen-backup-${new Date().toISOString().split("T")[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
