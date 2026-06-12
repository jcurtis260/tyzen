"use client";

import type { Site } from "@/lib/types/core";
import { Select } from "@/components/ui/Select";
import { SiteFields, createEmptySite, isSiteComplete } from "@/components/sites/SiteFields";

export type SiteSelectionMode = "existing" | "new";

interface SiteSelectorProps {
  sites: Site[];
  mode: SiteSelectionMode;
  onModeChange: (mode: SiteSelectionMode) => void;
  existingSiteId: string;
  onExistingSiteIdChange: (id: string) => void;
  newSite: Site;
  onNewSiteChange: (site: Site) => void;
}

export function SiteSelector({
  sites,
  mode,
  onModeChange,
  existingSiteId,
  onExistingSiteIdChange,
  newSite,
  onNewSiteChange,
}: SiteSelectorProps) {
  const canPickExisting = sites.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex rounded-lg border border-border bg-surface p-1">
        <button
          type="button"
          disabled={!canPickExisting}
          onClick={() => onModeChange("existing")}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
            mode === "existing"
              ? "bg-primary text-primary-foreground shadow-sm"
              : canPickExisting
                ? "text-muted hover:text-foreground"
                : "cursor-not-allowed text-muted-foreground opacity-50"
          }`}
        >
          Existing site
        </button>
        <button
          type="button"
          onClick={() => onModeChange("new")}
          className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
            mode === "new"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted hover:text-foreground"
          }`}
        >
          New site
        </button>
      </div>

      {mode === "existing" && canPickExisting ? (
        <Select
          label="Select site"
          value={existingSiteId}
          onChange={(e) => onExistingSiteIdChange(e.target.value)}
          options={sites.map((s) => ({
            value: s.id,
            label: `${s.name} — ${s.clientName} (${s.postcode})`,
          }))}
        />
      ) : (
        <div>
          <p className="mb-4 text-sm text-muted">
            Enter site details — the site will be saved when you save the quote.
          </p>
          <SiteFields
            value={newSite}
            onChange={onNewSiteChange}
          />
          {!isSiteComplete(newSite) && (
            <p className="mt-3 text-xs text-muted">
              Complete site name, client, address, city, and postcode to continue.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function resolveQuoteSiteId(
  mode: SiteSelectionMode,
  existingSiteId: string,
  newSite: Site,
  onAddSite: (site: Site) => void
): string | null {
  if (mode === "existing") {
    return existingSiteId || null;
  }
  if (!isSiteComplete(newSite)) return null;
  onAddSite(newSite);
  return newSite.id;
}

export { createEmptySite };
