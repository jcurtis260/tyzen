import type { ModuleId, QuoteStatus } from "@/lib/types/core";

/** How a line item is priced — supports flexible quoting per module */
export type QuoteLineType =
  | "hours"
  | "fixed"
  | "per_unit"
  | "travel"
  | "materials"
  | "waste_disposal"
  | "out_of_hours_multiplier"
  | "custom";

export interface QuoteLineItem {
  id: string;
  moduleId: ModuleId;
  type: QuoteLineType;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  /** Snapshot of rate at quote time */
  vatApplicable: boolean;
  notes?: string;
}

export interface QuoteModuleSection {
  moduleId: ModuleId;
  title: string;
  lineItems: QuoteLineItem[];
  /** Module-specific inputs e.g. damper count, tank list */
  moduleData?: Record<string, unknown>;
}

/**
 * A quote can span multiple modules in one commercial document,
 * then split into separate planned jobs on acceptance.
 */
export interface Quote {
  id: string;
  quoteNumber: string;
  siteId: string;
  status: QuoteStatus;
  sections: QuoteModuleSection[];
  subtotalExVat: number;
  vatAmount: number;
  totalIncVat: number;
  validityDays: number;
  validUntil: string;
  termsAndConditions?: string;
  clientNotes?: string;
  internalNotes?: string;
  createdAt: string;
  sentAt?: string;
  acceptedAt?: string;
  rejectedAt?: string;
  planningAt?: string;
  invoicedAt?: string;
  cancelledAt?: string;
  /** Set when quote moves into the planning stage */
  planId?: string;
}

export interface QuotePricingInput {
  hourlyRate: number;
  vatRatePercent: number;
  validityDays: number;
}
