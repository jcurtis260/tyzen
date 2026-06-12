"use client";

import { Plus, Trash2 } from "lucide-react";
import type { Site } from "@/lib/types/core";
import type { JobFieldData } from "@/lib/field-work/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";

interface WizardStepContentProps {
  stepId: string;
  data: JobFieldData;
  site: Site;
  onChange: (data: JobFieldData) => void;
}

export function WizardStepContent({ stepId, data, site, onChange }: WizardStepContentProps) {
  function patch(partial: Partial<JobFieldData>) {
    onChange({ ...data, ...partial });
  }

  switch (stepId) {
    case "site-summary":
      return (
        <div className="space-y-4">
          <Card padding="sm" className="bg-surface-hover">
            <p className="text-sm font-medium text-foreground">{site.name}</p>
            <p className="text-sm text-muted">{site.clientName}</p>
            <p className="mt-2 text-sm text-muted">
              {site.addressLine1}, {site.city} {site.postcode}
            </p>
            {site.contactName && (
              <p className="mt-2 text-sm text-muted">Contact: {site.contactName}</p>
            )}
            {site.accessNotes && (
              <p className="mt-2 text-sm text-muted">Access: {site.accessNotes}</p>
            )}
          </Card>
          <label className="flex items-start gap-3 rounded-lg border border-border p-4">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 rounded border-border"
              checked={data.accessConfirmed ?? false}
              onChange={(e) => patch({ accessConfirmed: e.target.checked })}
            />
            <span className="text-sm text-foreground">
              I confirm site access, RAMS reviewed, and work area is safe to proceed.
            </span>
          </label>
          <Textarea
            label="Site notes (optional)"
            value={data.siteNotes ?? ""}
            onChange={(e) => patch({ siteNotes: e.target.value })}
            placeholder="Arrival time, escort, isolation points…"
          />
        </div>
      );

    case "pre-photos":
      return (
        <Textarea
          label="Pre-work photo notes"
          value={data.prePhotoNotes ?? ""}
          onChange={(e) => patch({ prePhotoNotes: e.target.value })}
          placeholder="Record photo references or describe images taken before work (e.g. canopy before clean, access routes)."
        />
      );

    case "post-photos":
      return (
        <Textarea
          label="Post-work photo notes"
          value={data.postPhotoNotes ?? ""}
          onChange={(e) => patch({ postPhotoNotes: e.target.value })}
          placeholder="Record photo references or describe images taken after work."
        />
      );

    case "issues":
      return (
        <Textarea
          label="Issues / deficiencies found"
          value={data.issues ?? ""}
          onChange={(e) => patch({ issues: e.target.value })}
          placeholder="Damage, access problems, non-compliant areas…"
        />
      );

    case "work-completed":
      return (
        <Textarea
          label="Work completed"
          value={data.workCompleted ?? ""}
          onChange={(e) => patch({ workCompleted: e.target.value })}
          placeholder="Describe the work carried out on site."
        />
      );

    case "recommendations":
      return (
        <Textarea
          label="Recommendations"
          value={data.recommendations ?? ""}
          onChange={(e) => patch({ recommendations: e.target.value })}
          placeholder="Follow-up actions, cleaning frequency, repairs needed…"
        />
      );

    case "schematic":
      return (
        <Textarea
          label="Schematic / layout notes"
          value={data.schematicNotes ?? ""}
          onChange={(e) => patch({ schematicNotes: e.target.value })}
          placeholder="System layout, zones covered, schematic reference…"
        />
      );

    case "micron-readings": {
      const readings = data.micronReadings ?? [];
      return (
        <div className="space-y-3">
          {readings.map((row, i) => (
            <Card key={i} padding="sm" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Reading {i + 1}</span>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() =>
                    patch({ micronReadings: readings.filter((_, idx) => idx !== i) })
                  }
                  aria-label="Remove reading"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                label="Location"
                value={row.location}
                onChange={(e) => {
                  const next = [...readings];
                  next[i] = { ...row, location: e.target.value };
                  patch({ micronReadings: next });
                }}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Micron (μm)"
                  type="number"
                  inputMode="decimal"
                  value={row.value}
                  onChange={(e) => {
                    const next = [...readings];
                    next[i] = { ...row, value: e.target.value };
                    patch({ micronReadings: next });
                  }}
                />
                <Input
                  label="Status"
                  value={row.status}
                  onChange={(e) => {
                    const next = [...readings];
                    next[i] = { ...row, status: e.target.value };
                    patch({ micronReadings: next });
                  }}
                  placeholder="Clean / Acceptable"
                />
              </div>
            </Card>
          ))}
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() =>
              patch({
                micronReadings: [
                  ...readings,
                  { location: "", value: "", status: "Clean" },
                ],
              })
            }
          >
            <Plus className="h-4 w-4" />
            Add reading
          </Button>
        </div>
      );
    }

    case "tank-selection":
    case "condition": {
      const tanks = data.tankEntries ?? [];
      return (
        <div className="space-y-3">
          {tanks.map((row, i) => (
            <Card key={i} padding="sm" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Tank {i + 1}</span>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() => patch({ tankEntries: tanks.filter((_, idx) => idx !== i) })}
                  aria-label="Remove tank"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                label="Tank ID / name"
                value={row.name}
                onChange={(e) => {
                  const next = [...tanks];
                  next[i] = { ...row, name: e.target.value };
                  patch({ tankEntries: next });
                }}
              />
              <Textarea
                label={stepId === "condition" ? "Condition assessment" : "Notes"}
                value={row.condition}
                onChange={(e) => {
                  const next = [...tanks];
                  next[i] = { ...row, condition: e.target.value };
                  patch({ tankEntries: next });
                }}
                rows={3}
              />
            </Card>
          ))}
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() =>
              patch({ tankEntries: [...tanks, { name: "", condition: "" }] })
            }
          >
            <Plus className="h-4 w-4" />
            Add tank
          </Button>
        </div>
      );
    }

    case "grease-depth": {
      const depths = data.greaseDepths ?? [];
      return (
        <div className="space-y-3">
          {depths.map((row, i) => (
            <Card key={i} padding="sm" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Trap {i + 1}</span>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() =>
                    patch({ greaseDepths: depths.filter((_, idx) => idx !== i) })
                  }
                  aria-label="Remove trap"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                label="Trap reference"
                value={row.trap}
                onChange={(e) => {
                  const next = [...depths];
                  next[i] = { ...row, trap: e.target.value };
                  patch({ greaseDepths: next });
                }}
              />
              <Input
                label="Grease depth (mm)"
                type="number"
                inputMode="decimal"
                value={row.depthMm}
                onChange={(e) => {
                  const next = [...depths];
                  next[i] = { ...row, depthMm: e.target.value };
                  patch({ greaseDepths: next });
                }}
              />
            </Card>
          ))}
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() =>
              patch({ greaseDepths: [...depths, { trap: "", depthMm: "" }] })
            }
          >
            <Plus className="h-4 w-4" />
            Add trap reading
          </Button>
        </div>
      );
    }

    case "damper-register":
    case "damper-inspections": {
      const inspections = data.damperInspections ?? [];
      return (
        <div className="space-y-3">
          {inspections.map((row, i) => (
            <Card key={i} padding="sm" className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Damper {i + 1}</span>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() =>
                    patch({
                      damperInspections: inspections.filter((_, idx) => idx !== i),
                    })
                  }
                  aria-label="Remove damper"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Input
                label="Tag / reference"
                value={row.tag}
                onChange={(e) => {
                  const next = [...inspections];
                  next[i] = { ...row, tag: e.target.value };
                  patch({ damperInspections: next });
                }}
              />
              {stepId === "damper-inspections" && (
                <>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      className="h-5 w-5 rounded border-border"
                      checked={row.pass}
                      onChange={(e) => {
                        const next = [...inspections];
                        next[i] = { ...row, pass: e.target.checked };
                        patch({ damperInspections: next });
                      }}
                    />
                    <span className="text-sm">Pass inspection</span>
                  </label>
                  <Textarea
                    label="Notes"
                    value={row.notes ?? ""}
                    onChange={(e) => {
                      const next = [...inspections];
                      next[i] = { ...row, notes: e.target.value };
                      patch({ damperInspections: next });
                    }}
                    rows={2}
                  />
                </>
              )}
            </Card>
          ))}
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() =>
              patch({
                damperInspections: [
                  ...inspections,
                  { tag: "", pass: true, notes: "" },
                ],
              })
            }
          >
            <Plus className="h-4 w-4" />
            Add damper
          </Button>
        </div>
      );
    }

    case "sign-off":
      return (
        <div className="space-y-4">
          <Input
            label="Engineer name"
            value={data.engineerSignatoryName ?? ""}
            onChange={(e) => patch({ engineerSignatoryName: e.target.value })}
            autoComplete="name"
          />
          <Input
            label="Client representative (optional)"
            value={data.clientSignatoryName ?? ""}
            onChange={(e) => patch({ clientSignatoryName: e.target.value })}
            autoComplete="name"
          />
          <p className="text-xs text-muted">
            By completing sign-off you confirm the work described is accurate and certificates
            will be generated for this job.
          </p>
        </div>
      );

    default:
      return (
        <p className="text-sm text-muted">
          Complete the details for this step and continue.
        </p>
      );
  }
}
