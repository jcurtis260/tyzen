"use client";

import type { Quote } from "@/lib/types/quote";
import type { QuoteStatus } from "@/lib/types/core";
import { getQuoteStatusOptions, transitionQuote } from "@/lib/quotes/lifecycle";
import { QUOTE_STATUS_CONFIG } from "@/lib/quotes/status";

interface QuoteStatusSelectProps {
  quote: Quote;
  onUpdate: (quote: Quote) => void;
  className?: string;
}

export function QuoteStatusSelect({ quote, onUpdate, className = "" }: QuoteStatusSelectProps) {
  const options = getQuoteStatusOptions(quote.status);
  const isLocked = options.length <= 1;

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as QuoteStatus;
    if (next === quote.status) return;
    try {
      onUpdate(transitionQuote(quote, next));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not update status");
      e.target.value = quote.status;
    }
  }

  return (
    <select
      value={quote.status}
      onChange={handleChange}
      disabled={isLocked}
      aria-label={`Status for ${quote.quoteNumber}`}
      className={`h-9 min-w-[8.5rem] rounded-lg border border-border bg-surface px-2.5 text-sm font-medium text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20 disabled:cursor-default disabled:opacity-70 ${className}`}
    >
      {options.map((status) => (
        <option key={status} value={status}>
          {QUOTE_STATUS_CONFIG[status].label}
        </option>
      ))}
    </select>
  );
}
