"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { useTyzenStore, getSiteName } from "@/lib/data/store";
import { getModule } from "@/modules/registry";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/layout/PageHeader";

export default function JobsPage() {
  const { store, ready } = useTyzenStore();

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  const jobRows = store.plans.flatMap((plan) => {
    const quote = store.quotes.find((q) => q.id === plan.quoteId);
    if (quote?.status !== "planning" && quote?.status !== "invoiced") return [];

    return plan.scheduledJobs.map((job) => ({
      plan,
      job,
      quote,
      siteName: getSiteName(store, plan.siteId),
      module: getModule(job.quoteSectionModuleId),
    }));
  });

  const activeJobs = jobRows.filter((row) => row.job.status !== "cancelled");
  const todaysJobs = activeJobs.filter((row) => {
    if (!row.job.scheduledDate) return false;
    const today = new Date().toISOString().split("T")[0];
    return row.job.scheduledDate === today;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Field jobs"
        description="Start and complete work on site. Open a job to run the mobile wizard."
      />

      {store.quotes.length === 0 && store.plans.length === 0 && (
        <Card padding="sm" className="border-warning/30 bg-warning/5">
          <p className="text-sm font-medium text-foreground">No data on this device</p>
          <p className="mt-1 text-sm text-muted">
            Quotes and plans are saved in this browser only. On your computer, go to{" "}
            <strong>Settings → Sync data → Export</strong>, then import the file here on your
            phone.
          </p>
          <Link href="/settings" className="mt-3 inline-block">
            <Button variant="secondary" size="sm">
              Open settings to import
            </Button>
          </Link>
        </Card>
      )}

      {activeJobs.length === 0 && (store.quotes.length > 0 || store.plans.length > 0) && (
        <Card padding="sm">
          <div className="flex gap-3">
            <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-muted" />
            <div>
              <p className="text-sm font-medium text-foreground">No jobs ready yet</p>
              <p className="mt-1 text-sm text-muted">
                Accept a quote, start planning, set a date for each job, then they will appear
                here.
              </p>
              <Link href="/plans" className="mt-3 inline-block">
                <Button size="sm">Go to planning</Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {todaysJobs.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">
            Today
          </h2>
          <div className="space-y-3">
            {todaysJobs.map(({ plan, job, siteName, module }) => (
              <JobCard
                key={job.id}
                planId={plan.id}
                jobId={job.id}
                siteName={siteName}
                moduleName={module.name}
                moduleColour={module.colour}
                scheduledDate={job.scheduledDate}
                status={job.status}
              />
            ))}
          </div>
        </section>
      )}

      {activeJobs.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">
            {todaysJobs.length > 0 ? "All jobs" : "Jobs"}
          </h2>
          <div className="space-y-3">
            {activeJobs.map(({ plan, job, siteName, module }) => (
              <JobCard
                key={job.id}
                planId={plan.id}
                jobId={job.id}
                siteName={siteName}
                moduleName={module.name}
                moduleColour={module.colour}
                scheduledDate={job.scheduledDate}
                status={job.status}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function JobCard({
  planId,
  jobId,
  siteName,
  moduleName,
  moduleColour,
  scheduledDate,
  status,
}: {
  planId: string;
  jobId: string;
  siteName: string;
  moduleName: string;
  moduleColour: string;
  scheduledDate?: string;
  status: string;
}) {
  const actionLabel =
    status === "completed"
      ? "View report"
      : status === "in_progress"
        ? "Continue job"
        : "Start job";

  return (
    <Card padding="sm">
      <div className="flex items-start gap-3">
        <span
          className="mt-1 h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: moduleColour }}
        />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{moduleName}</p>
          <p className="text-sm text-muted">{siteName}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge status={status} />
            {scheduledDate && (
              <span className="text-xs text-muted">
                {new Date(scheduledDate).toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
            )}
          </div>
        </div>
      </div>
      <Link
        href={`/jobs/${jobId}/complete?planId=${planId}`}
        className="mt-4 block"
      >
        <Button className="min-h-12 w-full text-base">{actionLabel}</Button>
      </Link>
    </Card>
  );
}
