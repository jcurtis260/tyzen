"use client";

import { use, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTyzenStore } from "@/lib/data/store";
import { getModule } from "@/modules/registry";
import { FieldWorkWizard } from "@/components/field-work/FieldWorkWizard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/layout/PageHeader";

function CompleteJobContent({ jobId }: { jobId: string }) {
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId");
  const { store, ready, updatePlan, applyFieldWorkCompletion } = useTyzenStore();

  if (!ready) {
    return <div className="flex h-40 items-center justify-center text-muted">Loading…</div>;
  }

  const plan = store.plans.find((p) => p.id === planId);
  const job = plan?.scheduledJobs.find((j) => j.id === jobId);
  const site = plan ? store.sites.find((s) => s.id === plan.siteId) : undefined;

  if (!plan || !job || !site) {
    return (
      <div>
        <p className="text-foreground">Job not found.</p>
        <Link href="/plans">
          <Button variant="secondary" className="mt-4">
            Back to planning
          </Button>
        </Link>
      </div>
    );
  }

  const mod = getModule(job.quoteSectionModuleId);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={mod.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{plan.planNumber}</span>
            <Badge status={job.status} />
            {job.scheduledDate && (
              <span className="text-muted">
                · {new Date(job.scheduledDate).toLocaleDateString("en-GB")}
              </span>
            )}
          </span>
        }
      />

      <FieldWorkWizard
        plan={plan}
        job={job}
        module={mod}
        site={site}
        settings={store.settings}
        certificates={store.certificates}
        certificateSequence={store.certificateSequence}
        onUpdatePlan={updatePlan}
        onComplete={applyFieldWorkCompletion}
      />
    </div>
  );
}

export default function CompleteJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex h-40 items-center justify-center text-muted">Loading…</div>
      }
    >
      <CompleteJobContent jobId={id} />
    </Suspense>
  );
}
