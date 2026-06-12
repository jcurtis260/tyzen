"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { useTyzenStore } from "@/lib/data/store";
import { getModule } from "@/modules/registry";
import {
  canCancelQuote,
  startPlanningQuote,
  transitionQuote,
} from "@/lib/quotes/lifecycle";
import { useQuotePdf } from "@/lib/pdf/use-quote-pdf";
import { QuoteStatusBanner } from "@/components/quotes/QuoteStatusBanner";
import { QuoteWorkflowStepper } from "@/components/quotes/QuoteWorkflowStepper";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";

export default function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { store, ready, updateQuote, addPlan, nextPlanNumber } = useTyzenStore();
  const { download: downloadPdf } = useQuotePdf();
  const quote = store.quotes.find((q) => q.id === id);

  if (!ready) return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  if (!quote) {
    return (
      <div>
        <p>Quote not found.</p>
        <Link href="/quotes">Back to quotes</Link>
      </div>
    );
  }

  const site = store.sites.find((s) => s.id === quote.siteId);
  const existingPlan = store.plans.find(
    (p) => p.id === quote.planId || p.quoteId === quote.id
  );

  function applyTransition(status: Parameters<typeof transitionQuote>[1], downloadAfter = false) {
    const updated = transitionQuote(quote!, status);
    updateQuote(updated);
    if (downloadAfter) downloadPdf(updated);
  }

  function markSent(downloadAfter = false) {
    applyTransition("sent", downloadAfter);
  }

  function startPlanning() {
    try {
      const planId = crypto.randomUUID();
      const { quote: planningQuote, plan } = startPlanningQuote(quote!, {
        planId,
        planNumber: nextPlanNumber(),
      });
      updateQuote(planningQuote);
      addPlan(plan);
      router.push(`/plans/${planId}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not start planning");
    }
  }

  const showPdf =
    quote.status !== "cancelled" &&
    (quote.status !== "rejected" || quote.sentAt);

  return (
    <div className="space-y-6">
      <PageHeader
        title={quote.quoteNumber}
        description={site ? `${site.name} — ${site.clientName}` : "Unknown site"}
        actions={
          <>
            <Badge status={quote.status} />
            {showPdf && (
              <Button variant="secondary" onClick={() => downloadPdf(quote)}>
                <Download className="h-4 w-4" />
                {quote.sentAt ? "Redownload PDF" : "Download PDF"}
              </Button>
            )}
          </>
        }
      />

      <QuoteWorkflowStepper status={quote.status} />

      {quote.status !== "draft" && (
        <QuoteStatusBanner quote={quote} />
      )}

      <Card padding="sm" className="space-y-4">
        <div>
          <p className="text-sm font-medium text-foreground">Next step</p>
          <p className="text-xs text-muted">
            Follow the workflow in order. You can cancel at any active stage.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {quote.status === "draft" && (
            <>
              <Button variant="secondary" onClick={() => markSent(false)}>
                Mark as sent
              </Button>
              <Button onClick={() => markSent(true)}>
                <Download className="h-4 w-4" />
                Mark sent & download PDF
              </Button>
            </>
          )}

          {quote.status === "sent" && (
            <>
              <Button onClick={() => applyTransition("accepted")}>Mark accepted</Button>
              <Button variant="danger" onClick={() => applyTransition("rejected")}>
                Mark rejected
              </Button>
            </>
          )}

          {quote.status === "accepted" && !existingPlan && (
            <Button onClick={startPlanning}>Start planning</Button>
          )}

          {quote.status === "planning" && existingPlan && (
            <Link href={`/plans/${existingPlan.id}`}>
              <Button>Open planning page</Button>
            </Link>
          )}

          {quote.status === "invoiced" && existingPlan && (
            <Link href={`/plans/${existingPlan.id}`}>
              <Button variant="secondary">View completed plan</Button>
            </Link>
          )}

          {quote.status === "rejected" && (
            <Link href="/quotes/new">
              <Button variant="secondary">Create new quote</Button>
            </Link>
          )}

          {canCancelQuote(quote.status) && (
            <Button variant="danger" onClick={() => applyTransition("cancelled")}>
              Cancel quote
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <dl className="grid gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted">Subtotal (ex VAT)</dt>
            <dd className="font-semibold text-foreground">£{quote.subtotalExVat.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-muted">VAT</dt>
            <dd className="font-semibold text-foreground">£{quote.vatAmount.toFixed(2)}</dd>
          </div>
          <div>
            <dt className="text-muted">Total (inc VAT)</dt>
            <dd className="text-lg font-bold text-primary">
              £{quote.totalIncVat.toFixed(2)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Valid until</dt>
            <dd className="font-semibold text-foreground">{quote.validUntil}</dd>
          </div>
        </dl>
        <p className="mt-4 border-t border-border pt-4 text-xs text-muted">
          PDF issued by <span className="font-medium text-foreground">{store.settings.companyName}</span>
          {store.settings.vatNumber && ` · VAT ${store.settings.vatNumber}`}
        </p>
      </Card>

      {quote.sections.map((section) => {
        const mod = getModule(section.moduleId);
        return (
          <Card key={section.moduleId}>
            <div className="mb-4 flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: mod.colour }}
              />
              <h2 className="font-semibold text-foreground">{section.title}</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted">
                  <th className="pb-2">Description</th>
                  <th className="pb-2">Qty</th>
                  <th className="pb-2">Rate</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {section.lineItems.map((item) => (
                  <tr key={item.id} className="border-t border-border">
                    <td className="py-2.5 text-foreground">{item.description}</td>
                    <td className="py-2.5 text-muted">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-2.5 text-muted">£{item.unitPrice.toFixed(2)}</td>
                    <td className="py-2.5 text-right font-medium text-foreground">
                      £{(item.quantity * item.unitPrice).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        );
      })}

      {(quote.clientNotes || quote.internalNotes) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {quote.clientNotes && (
            <Card padding="sm">
              <h3 className="font-medium text-foreground">Client notes</h3>
              <p className="mt-1 text-sm text-muted">{quote.clientNotes}</p>
            </Card>
          )}
          {quote.internalNotes && (
            <Card padding="sm">
              <h3 className="font-medium text-foreground">Internal notes</h3>
              <p className="mt-1 text-sm text-muted">{quote.internalNotes}</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
