"use client";

import {
  Ban,
  CheckCircle2,
  CalendarDays,
  FileEdit,
  Receipt,
  Send,
  XCircle,
} from "lucide-react";
import type { Quote } from "@/lib/types/quote";
import type { QuoteStatus } from "@/lib/types/core";
import {
  QUOTE_STATUS_CONFIG,
  formatStatusDate,
  getQuoteStatusTimestamp,
} from "@/lib/quotes/status";
import { Badge } from "@/components/ui/Badge";

const ICONS: Record<QuoteStatus, typeof Send> = {
  draft: FileEdit,
  sent: Send,
  accepted: CheckCircle2,
  rejected: XCircle,
  planning: CalendarDays,
  invoiced: Receipt,
  cancelled: Ban,
};

interface QuoteStatusBannerProps {
  quote: Quote;
  children?: React.ReactNode;
}

export function QuoteStatusBanner({ quote, children }: QuoteStatusBannerProps) {
  if (quote.status === "draft") return null;

  const config = QUOTE_STATUS_CONFIG[quote.status];
  const Icon = ICONS[quote.status];
  const timestamp = formatStatusDate(getQuoteStatusTimestamp(quote));

  return (
    <div
      className={`rounded-xl border p-5 ${config.borderClass} ${config.bgClass}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface ${config.iconClass}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-foreground">{config.title}</h2>
              <Badge status={quote.status} />
            </div>
            <p className="mt-1 text-sm text-muted">{config.description}</p>
            {timestamp && (
              <p className="mt-2 text-xs text-muted-foreground">
                Updated {timestamp}
              </p>
            )}
          </div>
        </div>
        {children && (
          <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">{children}</div>
        )}
      </div>
    </div>
  );
}
