"use client";

import { Check } from "lucide-react";
import type { QuoteStatus } from "@/lib/types/core";
import {
  QUOTE_WORKFLOW_STEPS,
  getQuoteWorkflowStepIndex,
} from "@/lib/quotes/status";

interface QuoteWorkflowStepperProps {
  status: QuoteStatus;
}

export function QuoteWorkflowStepper({ status }: QuoteWorkflowStepperProps) {
  const current = getQuoteWorkflowStepIndex(status);
  const isCancelled = status === "cancelled";
  const isRejected = status === "rejected";

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      {isCancelled && (
        <p className="mb-4 text-sm font-medium text-danger">This quote was cancelled.</p>
      )}
      <ol className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
        {QUOTE_WORKFLOW_STEPS.map((step, index) => {
          const isPast = !isCancelled && current > index;
          const isCurrent = !isCancelled && current === index;
          const isDecisionStep = step.id === "decision";
          const decisionTone = isRejected && isCurrent ? "text-danger" : undefined;

          return (
            <li
              key={step.id}
              className="flex flex-1 items-center gap-3 sm:flex-col sm:gap-2 sm:text-center"
            >
              <div className="flex items-center gap-3 sm:flex-col">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    isPast
                      ? "border-success bg-success text-white"
                      : isCurrent
                        ? isRejected && isDecisionStep
                          ? "border-danger bg-danger/10 text-danger"
                          : "border-primary bg-primary/10 text-primary"
                        : "border-border bg-surface-hover text-muted"
                  }`}
                >
                  {isPast ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                <span
                  className={`text-sm font-medium ${
                    isCurrent
                      ? decisionTone ?? "text-foreground"
                      : isPast
                        ? "text-foreground"
                        : "text-muted"
                  }`}
                >
                  {step.label}
                  {isRejected && isDecisionStep && isCurrent && (
                    <span className="mt-0.5 block text-xs font-normal text-danger">
                      Rejected
                    </span>
                  )}
                  {status === "accepted" && isDecisionStep && isCurrent && (
                    <span className="mt-0.5 block text-xs font-normal text-success">
                      Accepted
                    </span>
                  )}
                </span>
              </div>
              {index < QUOTE_WORKFLOW_STEPS.length - 1 && (
                <div
                  className={`hidden h-px flex-1 sm:block ${
                    isPast ? "bg-success/40" : "bg-border"
                  }`}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
