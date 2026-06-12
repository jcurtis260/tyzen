"use client";

import { useMemo, useState } from "react";
import type { ModuleId } from "@/lib/types/core";
import type { Quote, QuoteModuleSection } from "@/lib/types/quote";
import {
  buildHoursLineItem,
  buildPerUnitLineItem,
  recalculateQuote,
} from "@/lib/quotes/engine";
import { getAllModules, getModule } from "@/modules/registry";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

const textareaClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20";
interface QuoteBuilderProps {
  siteId: string;
  settings: { defaultHourlyRate: number; vatRatePercent: number; quoteValidityDays: number };
  onSave: (quote: Quote) => void;
  canSave?: boolean;
}

function newSection(moduleId: ModuleId, hourlyRate: number): QuoteModuleSection {
  const mod = getModule(moduleId);
  return {
    moduleId,
    title: mod.name,
    lineItems: [
      buildHoursLineItem({
        id: crypto.randomUUID(),
        moduleId,
        description: `${mod.name} — labour`,
        hours: 4,
        hourlyRate,
      }),
    ],
  };
}

export function QuoteBuilder({ siteId, settings, onSave, canSave = true }: QuoteBuilderProps) {
  const modules = getAllModules();
  const [sections, setSections] = useState<QuoteModuleSection[]>([
    newSection("kitchen-extract", settings.defaultHourlyRate),
  ]);
  const [clientNotes, setClientNotes] = useState("");
  const [internalNotes, setInternalNotes] = useState("");

  const totals = useMemo(
    () =>
      recalculateQuote(
        { sections, validityDays: settings.quoteValidityDays },
        {
          hourlyRate: settings.defaultHourlyRate,
          vatRatePercent: settings.vatRatePercent,
          validityDays: settings.quoteValidityDays,
        }
      ),
    [sections, settings]
  );

  function addSection(moduleId: ModuleId) {
    if (sections.some((s) => s.moduleId === moduleId)) return;
    setSections([...sections, newSection(moduleId, settings.defaultHourlyRate)]);
  }

  function removeSection(index: number) {
    setSections(sections.filter((_, i) => i !== index));
  }

  function updateSection(index: number, section: QuoteModuleSection) {
    setSections(sections.map((s, i) => (i === index ? section : s)));
  }

  function handleSave(status: Quote["status"]) {
    const quote: Quote = {
      id: crypto.randomUUID(),
      quoteNumber: "",
      siteId,
      status,
      sections,
      validityDays: settings.quoteValidityDays,
      clientNotes: clientNotes || undefined,
      internalNotes: internalNotes || undefined,
      createdAt: new Date().toISOString(),
      ...totals,
    };
    onSave(quote);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {modules.map((mod) => (
          <Button
            key={mod.id}
            type="button"
            variant="secondary"
            disabled={sections.some((s) => s.moduleId === mod.id)}
            onClick={() => addSection(mod.id)}
          >
            + {mod.shortName}
          </Button>
        ))}
      </div>

      {sections.map((section, sIdx) => (
        <SectionEditor
          key={`${section.moduleId}-${sIdx}`}
          section={section}
          hourlyRate={settings.defaultHourlyRate}
          onChange={(s) => updateSection(sIdx, s)}
          onRemove={() => removeSection(sIdx)}
          canRemove={sections.length > 1}
        />
      ))}

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">Client notes</span>
          <textarea
            className={textareaClass}
            rows={3}
            value={clientNotes}
            onChange={(e) => setClientNotes(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">Internal notes</span>
          <textarea
            className={textareaClass}
            rows={3}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
          />
        </label>
      </div>

      <Card className="bg-surface-hover">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">Subtotal (ex VAT)</dt>
            <dd className="text-lg font-semibold text-foreground">£{totals.subtotalExVat.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-muted">VAT ({settings.vatRatePercent}%)</dt>
            <dd className="text-lg font-semibold text-foreground">£{totals.vatAmount.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-muted">Total (inc VAT)</dt>
            <dd className="text-lg font-bold text-primary">
              £{totals.totalIncVat.toFixed(2)}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">Valid until {totals.validUntil}</p>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={!canSave}
          onClick={() => handleSave("draft")}
        >
          Save draft
        </Button>
        <Button type="button" disabled={!canSave} onClick={() => handleSave("sent")}>
          Save, mark sent & download PDF
        </Button>
        {!canSave && (
          <p className="text-xs text-muted">Complete the site details above to save.</p>
        )}
      </div>
    </div>
  );
}

function SectionEditor({
  section,
  hourlyRate,
  onChange,
  onRemove,
  canRemove,
}: {
  section: QuoteModuleSection;
  hourlyRate: number;
  onChange: (s: QuoteModuleSection) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const mod = getModule(section.moduleId);
  const subtotal = section.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  function updateLine(index: number, field: string, value: string | number) {
    const items = section.lineItems.map((item, i) => {
      if (i !== index) return item;
      return { ...item, [field]: value };
    });
    onChange({ ...section, lineItems: items });
  }

  function addHoursLine() {
    onChange({
      ...section,
      lineItems: [
        ...section.lineItems,
        buildHoursLineItem({
          id: crypto.randomUUID(),
          moduleId: section.moduleId,
          description: "Additional labour",
          hours: 1,
          hourlyRate,
        }),
      ],
    });
  }

  function addPerUnitLine() {
    onChange({
      ...section,
      lineItems: [
        ...section.lineItems,
        buildPerUnitLineItem({
          id: crypto.randomUUID(),
          moduleId: section.moduleId,
          description: "Per unit charge",
          count: 1,
          unit: "units",
          ratePerUnit: hourlyRate,
        }),
      ],
    });
  }

  function removeLine(index: number) {
    onChange({
      ...section,
      lineItems: section.lineItems.filter((_, i) => i !== index),
    });
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: mod.colour }}
          />
          <h3 className="font-semibold">{mod.name}</h3>
        </div>
        {canRemove && (
          <Button type="button" variant="ghost" onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {section.lineItems.map((item, idx) => (
          <div key={item.id} className="grid gap-2 rounded-lg border border-border-subtle bg-surface-hover p-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <Input
                label="Description"
                value={item.description}
                onChange={(e) => updateLine(idx, "description", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Qty"
                type="number"
                min={0}
                step={0.5}
                value={item.quantity}
                onChange={(e) => updateLine(idx, "quantity", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Unit"
                value={item.unit}
                onChange={(e) => updateLine(idx, "unit", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Rate (£)"
                type="number"
                min={0}
                step={0.01}
                value={item.unitPrice}
                onChange={(e) => updateLine(idx, "unitPrice", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="flex items-end sm:col-span-1">
              <Button type="button" variant="ghost" onClick={() => removeLine(idx)}>
                ×
              </Button>
            </div>
            <p className="text-right text-sm text-muted sm:col-span-12">
              Line total: £{(item.quantity * item.unitPrice).toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <Button type="button" variant="secondary" onClick={addHoursLine}>
          + Hours
        </Button>
        <Button type="button" variant="secondary" onClick={addPerUnitLine}>
          + Per unit
        </Button>
      </div>

      <p className="mt-3 text-right text-sm font-medium text-foreground">
        Section subtotal: £{subtotal.toFixed(2)} ex VAT
      </p>
    </Card>
  );
}
