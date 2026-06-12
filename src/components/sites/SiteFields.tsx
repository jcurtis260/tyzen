import type { Site } from "@/lib/types/core";
import { Input } from "@/components/ui/Input";

export function createEmptySite(): Site {
  return {
    id: crypto.randomUUID(),
    name: "",
    clientName: "",
    addressLine1: "",
    city: "",
    postcode: "",
    country: "GB",
  };
}

interface SiteFieldsProps {
  value: Site;
  onChange: (site: Site) => void;
}

export function SiteFields({ value, onChange }: SiteFieldsProps) {
  function update(field: keyof Site, fieldValue: string) {
    onChange({ ...value, [field]: fieldValue });
  }

  return (
    <div className="space-y-4">
      <Input
        label="Site name"
        value={value.name}
        onChange={(e) => update("name", e.target.value)}
        required
      />
      <Input
        label="Client name"
        value={value.clientName}
        onChange={(e) => update("clientName", e.target.value)}
        required
      />
      <Input
        label="Address line 1"
        value={value.addressLine1}
        onChange={(e) => update("addressLine1", e.target.value)}
        required
      />
      <Input
        label="Address line 2"
        value={value.addressLine2 ?? ""}
        onChange={(e) => update("addressLine2", e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="City"
          value={value.city}
          onChange={(e) => update("city", e.target.value)}
          required
        />
        <Input
          label="Postcode"
          value={value.postcode}
          onChange={(e) => update("postcode", e.target.value)}
          required
        />
      </div>
      <Input
        label="Contact name"
        value={value.contactName ?? ""}
        onChange={(e) => update("contactName", e.target.value)}
      />
      <Input
        label="Contact phone"
        value={value.contactPhone ?? ""}
        onChange={(e) => update("contactPhone", e.target.value)}
      />
      <Input
        label="Contact email"
        type="email"
        value={value.contactEmail ?? ""}
        onChange={(e) => update("contactEmail", e.target.value)}
      />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-foreground">Access notes</span>
        <textarea
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
          rows={3}
          value={value.accessNotes ?? ""}
          onChange={(e) => update("accessNotes", e.target.value)}
        />
      </label>
    </div>
  );
}

export function isSiteComplete(site: Site): boolean {
  return Boolean(
    site.name.trim() &&
      site.clientName.trim() &&
      site.addressLine1.trim() &&
      site.city.trim() &&
      site.postcode.trim()
  );
}
