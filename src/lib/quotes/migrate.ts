import type { QuoteStatus } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";
import type { TyzenStore } from "@/lib/data/types";

const LEGACY_STATUS_MAP: Record<string, QuoteStatus> = {
  declined: "rejected",
  converted: "planning",
  expired: "cancelled",
};

export function migrateQuoteStatus(status: string): QuoteStatus {
  return LEGACY_STATUS_MAP[status] ?? (status as QuoteStatus);
}

export function migrateQuote(quote: Quote & { declinedAt?: string; expiredAt?: string }): Quote {
  const status = migrateQuoteStatus(quote.status);

  return {
    ...quote,
    status,
    rejectedAt: quote.rejectedAt ?? quote.declinedAt,
    planningAt:
      quote.planningAt ??
      (status === "planning" ? quote.acceptedAt : undefined),
  };
}

export function migrateStore(parsed: Partial<TyzenStore>): TyzenStore {
  const plans = parsed.plans ?? [];
  const quotes = (parsed.quotes ?? []).map((q) => {
    const migrated = migrateQuote(q as Quote & { declinedAt?: string });
    if (!migrated.planId) {
      const plan = plans.find((p) => p.quoteId === migrated.id);
      if (plan) migrated.planId = plan.id;
    }
    return migrated;
  });

  return {
    ...parsed,
    quotes,
    plans,
  } as TyzenStore;
}
