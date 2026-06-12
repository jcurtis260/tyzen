"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTyzenStore } from "@/lib/data/store";
import { getModule } from "@/modules/registry";
import { markQuoteInvoiced } from "@/lib/quotes/lifecycle";
import { scheduleJob } from "@/lib/planning/scheduler";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";

export default function PlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { store, ready, updatePlan, updateQuote } = useTyzenStore();
  const plan = store.plans.find((p) => p.id === id);
  const quote = plan ? store.quotes.find((q) => q.id === plan.quoteId) : undefined;
  const site = plan ? store.sites.find((s) => s.id === plan.siteId) : undefined;

  if (!ready) return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  if (!plan) {
    return (
      <div>
        <p>Plan not found.</p>
        <Link href="/plans">Back to plans</Link>
      </div>
    );
  }

  const isPlanningActive = quote?.status === "planning";
  const isInvoiced = quote?.status === "invoiced";

  function updateJobDate(jobId: string, scheduledDate: string) {
    const job = plan!.scheduledJobs.find((j) => j.id === jobId);
    if (!job) return;

    if (scheduledDate) {
      updatePlan(scheduleJob(plan!, jobId, { scheduledDate }));
    } else {
      updatePlan({
        ...plan!,
        scheduledJobs: plan!.scheduledJobs.map((j) =>
          j.id === jobId ? { ...j, scheduledDate: undefined, status: "planned" as const } : j
        ),
        status: plan!.status === "scheduled" ? "draft" : plan!.status,
      });
    }
  }

  function markCompletedAndInvoiced() {
    if (!quote) return;

    updateQuote(markQuoteInvoiced(quote));
    updatePlan({
      ...plan!,
      status: "completed",
      scheduledJobs: plan!.scheduledJobs.map((j) =>
        j.status === "cancelled" ? j : { ...j, status: "completed" as const }
      ),
    });
    router.push(`/quotes/${quote.id}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={plan.planNumber}
        description={
          <>
            {site?.name ?? "Unknown site"}
            {quote && (
              <>
                {" · "}
                <Link href={`/quotes/${quote.id}`} className="text-primary hover:underline">
                  {quote.quoteNumber}
                </Link>
              </>
            )}
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {quote && <Badge status={quote.status} />}
            <Badge status={plan.status} />
            {isPlanningActive && (
              <Button onClick={markCompletedAndInvoiced}>
                Mark completed & invoiced
              </Button>
            )}
          </div>
        }
      />

      {isPlanningActive && (
        <Card padding="sm" className="border-violet-500/30 bg-violet-500/5">
          <p className="text-sm font-medium text-foreground">Active planning</p>
          <p className="mt-1 text-sm text-muted">
            Set a date for each job, then use field work on your phone to capture details on site.
            When all jobs are done, mark the quote as completed and invoiced.
          </p>
        </Card>
      )}

      {isInvoiced && (
        <Card padding="sm" className="border-success/30 bg-success/5">
          <p className="text-sm font-medium text-foreground">Completed & invoiced</p>
          <p className="mt-1 text-sm text-muted">
            This plan is closed. View the quote for the full workflow history.
          </p>
        </Card>
      )}

      <p className="text-sm text-muted">
        Each module section from the quote becomes a schedulable job. Set dates below,
        then complete on site to generate certificates.
      </p>

      <div className="space-y-4">
        {plan.scheduledJobs.map((job) => {
          const mod = getModule(job.quoteSectionModuleId);
          return (
            <Card key={job.id}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: mod.colour }}
                  />
                  <h2 className="font-semibold">{mod.name}</h2>
                  <Badge status={job.status} />
                </div>
                <Link href={`/jobs/${job.id}/complete?planId=${plan.id}`}>
                  <Button
                    variant={job.status === "completed" ? "secondary" : "primary"}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    {job.status === "completed"
                      ? "View report & PDF"
                      : job.status === "in_progress"
                        ? "Continue field work"
                        : "Start field work"}
                  </Button>
                </Link>
              </div>

              <div className="max-w-xs">
                <Input
                  label="Scheduled date"
                  type="date"
                  value={job.scheduledDate ?? ""}
                  disabled={isInvoiced}
                  onChange={(e) => updateJobDate(job.id, e.target.value)}
                />
              </div>

              {job.accessRequirements && (
                <p className="mt-3 text-sm text-muted">
                  <span className="font-medium text-foreground">Access: </span>
                  {job.accessRequirements}
                </p>
              )}

              <div className="mt-4 rounded-lg border border-border-subtle bg-surface-hover p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Required certificates
                </p>
                <ul className="mt-2 space-y-1 text-sm text-foreground">
                  {mod.certificateRequirements.map((c) => (
                    <li key={c.typeId}>
                      {c.label}
                      {c.mandatory && (
                        <span className="ml-1 text-danger">*</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
