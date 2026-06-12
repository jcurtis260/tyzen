import type { Quote, QuoteLineItem, QuoteModuleSection, QuotePricingInput } from "@/lib/types/quote";

function lineTotal(item: QuoteLineItem): number {
  if (item.type === "out_of_hours_multiplier") {
    return item.quantity * item.unitPrice;
  }
  return item.quantity * item.unitPrice;
}

export function calculateSectionSubtotal(section: QuoteModuleSection): number {
  return section.lineItems.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function calculateQuoteTotals(
  sections: QuoteModuleSection[],
  pricing: Pick<QuotePricingInput, "vatRatePercent">
): { subtotalExVat: number; vatAmount: number; totalIncVat: number } {
  const subtotalExVat = sections.reduce(
    (sum, section) => sum + calculateSectionSubtotal(section),
    0
  );

  const vatableAmount = sections
    .flatMap((s) => s.lineItems)
    .filter((item) => item.vatApplicable)
    .reduce((sum, item) => sum + lineTotal(item), 0);

  const vatAmount = (vatableAmount * pricing.vatRatePercent) / 100;
  const totalIncVat = subtotalExVat + vatAmount;

  return {
    subtotalExVat: roundMoney(subtotalExVat),
    vatAmount: roundMoney(vatAmount),
    totalIncVat: roundMoney(totalIncVat),
  };
}

export function buildHoursLineItem(params: {
  id: string;
  moduleId: QuoteModuleSection["moduleId"];
  description: string;
  hours: number;
  hourlyRate: number;
  vatApplicable?: boolean;
}): QuoteLineItem {
  return {
    id: params.id,
    moduleId: params.moduleId,
    type: "hours",
    description: params.description,
    quantity: params.hours,
    unit: "hours",
    unitPrice: params.hourlyRate,
    vatApplicable: params.vatApplicable ?? true,
  };
}

export function buildPerUnitLineItem(params: {
  id: string;
  moduleId: QuoteModuleSection["moduleId"];
  description: string;
  count: number;
  unit: string;
  ratePerUnit: number;
  vatApplicable?: boolean;
}): QuoteLineItem {
  return {
    id: params.id,
    moduleId: params.moduleId,
    type: "per_unit",
    description: params.description,
    quantity: params.count,
    unit: params.unit,
    unitPrice: params.ratePerUnit,
    vatApplicable: params.vatApplicable ?? true,
  };
}

export function addValidityDate(validityDays: number, fromDate = new Date()): string {
  const d = new Date(fromDate);
  d.setDate(d.getDate() + validityDays);
  return d.toISOString().split("T")[0]!;
}

export function recalculateQuote(
  quote: Pick<Quote, "sections" | "validityDays">,
  pricing: QuotePricingInput
): Pick<Quote, "subtotalExVat" | "vatAmount" | "totalIncVat" | "validUntil"> {
  const totals = calculateQuoteTotals(quote.sections, pricing);
  return {
    ...totals,
    validUntil: addValidityDate(quote.validityDays),
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
