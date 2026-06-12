import type { QuoteStatus } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";

export interface QuoteStatusConfig {
  label: string;
  title: string;
  description: string;
  borderClass: string;
  bgClass: string;
  iconClass: string;
}

export const QUOTE_WORKFLOW_STEPS = [
  { id: "created", label: "Created" },
  { id: "sent", label: "Sent" },
  { id: "decision", label: "Accepted / rejected" },
  { id: "planning", label: "Planning" },
  { id: "invoiced", label: "Invoiced" },
] as const;

export const QUOTE_STATUS_CONFIG: Record<QuoteStatus, QuoteStatusConfig> = {
  draft: {
    label: "Draft",
    title: "Draft quote",
    description: "Create and review this quote, then mark as sent and download the PDF for the client.",
    borderClass: "border-border",
    bgClass: "bg-surface-hover",
    iconClass: "text-muted",
  },
  sent: {
    label: "Sent",
    title: "Quote sent",
    description: "PDF issued to the client. Mark as accepted or rejected when you have their decision.",
    borderClass: "border-blue-500/30",
    bgClass: "bg-blue-500/5",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  accepted: {
    label: "Accepted",
    title: "Quote accepted",
    description: "The client has accepted this quote. Start planning to schedule work on the planning page.",
    borderClass: "border-success/30",
    bgClass: "bg-success/5",
    iconClass: "text-success",
  },
  rejected: {
    label: "Rejected",
    title: "Quote rejected",
    description: "The client rejected this quotation. Create a revised quote if you need to try again.",
    borderClass: "border-danger/30",
    bgClass: "bg-danger/5",
    iconClass: "text-danger",
  },
  planning: {
    label: "Planning",
    title: "In planning",
    description: "Work is being scheduled on the planning page. Mark as invoiced when the job is complete.",
    borderClass: "border-violet-500/30",
    bgClass: "bg-violet-500/5",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
  invoiced: {
    label: "Invoiced",
    title: "Completed & invoiced",
    description: "This quote has been completed and invoiced.",
    borderClass: "border-success/30",
    bgClass: "bg-success/5",
    iconClass: "text-success",
  },
  cancelled: {
    label: "Cancelled",
    title: "Quote cancelled",
    description: "This quote has been cancelled and is no longer active.",
    borderClass: "border-danger/30",
    bgClass: "bg-danger/5",
    iconClass: "text-danger",
  },
};

export function getQuoteWorkflowStepIndex(status: QuoteStatus): number {
  switch (status) {
    case "draft":
      return 0;
    case "sent":
      return 1;
    case "accepted":
    case "rejected":
      return 2;
    case "planning":
      return 3;
    case "invoiced":
      return 4;
    case "cancelled":
      return -1;
    default:
      return 0;
  }
}

export function getQuoteStatusTimestamp(quote: Quote): string | undefined {
  switch (quote.status) {
    case "sent":
      return quote.sentAt;
    case "accepted":
      return quote.acceptedAt;
    case "rejected":
      return quote.rejectedAt;
    case "planning":
      return quote.planningAt ?? quote.acceptedAt;
    case "invoiced":
      return quote.invoicedAt;
    case "cancelled":
      return quote.cancelledAt;
    default:
      return undefined;
  }
}

export function formatStatusDate(iso?: string): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
