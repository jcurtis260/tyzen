"use client";

import { useState } from "react";
import type { Site } from "@/lib/types/core";
import { Button } from "@/components/ui/Button";
import { SiteFields, createEmptySite } from "@/components/sites/SiteFields";

interface SiteFormProps {
  initial?: Site;
  onSubmit: (site: Site) => void;
  submitLabel?: string;
}

export function SiteForm({ initial, onSubmit, submitLabel = "Save site" }: SiteFormProps) {
  const [form, setForm] = useState<Site>(initial ?? createEmptySite());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <SiteFields value={form} onChange={setForm} />
      <Button type="submit">{submitLabel}</Button>
    </form>
  );
}
