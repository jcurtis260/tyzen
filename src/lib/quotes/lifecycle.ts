import type { QuoteStatus } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";
import type { WorkPlan } from "@/lib/types/plan";
import { createWorkPlanFromQuote } from "@/lib/planning/scheduler";

const VALID_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  draft: ["sent", "cancelled"],
  sent: ["accepted", "rejected", "cancelled"],
  accepted: ["planning", "cancelled"],
  rejected: [],
  planning: ["invoiced", "cancelled"],
  invoiced: [],
  cancelled: [],
};

export function canTransitionQuote(from: QuoteStatus, to: QuoteStatus): boolean {
  if (from === to) return true;
  return VALID_TRANSITIONS[from].includes(to);
}

export function canCancelQuote(status: QuoteStatus): boolean {
  return ["draft", "sent", "accepted", "planning"].includes(status);
}

export function getQuoteStatusOptions(current: QuoteStatus): QuoteStatus[] {
  const next = VALID_TRANSITIONS[current];
  if (next.length === 0) return [current];
  const options = [current, ...next];
  if (canCancelQuote(current) && !options.includes("cancelled")) {
    options.push("cancelled");
  }
  return options;
}

export function transitionQuote(
  quote: Quote,
  to: QuoteStatus,
  timestamp = new Date().toISOString()
): Quote {
  if (!canTransitionQuote(quote.status, to)) {
    throw new Error(`Cannot transition quote from ${quote.status} to ${to}`);
  }

  if (quote.status === to) return quote;

  const updated: Quote = { ...quote, status: to };

  if (to === "sent") updated.sentAt = timestamp;
  if (to === "accepted") updated.acceptedAt = timestamp;
  if (to === "rejected") updated.rejectedAt = timestamp;
  if (to === "planning") updated.planningAt = timestamp;
  if (to === "invoiced") updated.invoicedAt = timestamp;
  if (to === "cancelled") updated.cancelledAt = timestamp;

  return updated;
}

export interface StartPlanningResult {
  quote: Quote;
  plan: WorkPlan;
}

export function acceptQuote(quote: Quote): Quote {
  return transitionQuote(quote, "accepted");
}

/** Accepted quote → work plan; quote enters the planning stage */
export function startPlanningQuote(
  quote: Quote,
  options: { planNumber: string; planId: string }
): StartPlanningResult {
  if (quote.status !== "accepted") {
    throw new Error("Quote must be accepted before starting planning");
  }

  const plan = createWorkPlanFromQuote(quote, options);
  const quotePlanning = {
    ...transitionQuote(quote, "planning"),
    planId: options.planId,
  };

  return { quote: quotePlanning, plan };
}

export function markQuoteInvoiced(quote: Quote): Quote {
  return transitionQuote(quote, "invoiced");
}

/** @deprecated Use startPlanningQuote */
export function convertQuoteToPlan(
  quote: Quote,
  options: { planNumber: string; planId: string }
): StartPlanningResult {
  return startPlanningQuote(
    quote.status === "accepted" ? quote : acceptQuote(quote),
    options
  );
}
