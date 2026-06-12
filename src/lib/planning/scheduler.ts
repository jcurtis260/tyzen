import { getModule } from "@/modules/registry";
import type { WorkPlan, PlannedJob } from "@/lib/types/plan";
import type { Quote } from "@/lib/types/quote";

export function createWorkPlanFromQuote(
  quote: Quote,
  options: { planNumber: string; planId: string }
): WorkPlan {
  const scheduledJobs: PlannedJob[] = quote.sections.map((section, index) => {
    const module = getModule(section.moduleId);
    const jobId = `${options.planId}-job-${index + 1}`;

    return {
      id: jobId,
      planId: options.planId,
      quoteSectionModuleId: section.moduleId,
      quotedLineItemIds: section.lineItems.map((item) => item.id),
      status: "planned",
      requiredCertificateTypes: module.certificateRequirements.map((c) => c.typeId),
      accessRequirements: module.defaultAccessNotes,
    };
  });

  return {
    id: options.planId,
    planNumber: options.planNumber,
    quoteId: quote.id,
    siteId: quote.siteId,
    status: "draft",
    scheduledJobs,
    createdAt: new Date().toISOString(),
  };
}

export function scheduleJob(
  plan: WorkPlan,
  jobId: string,
  slot: {
    scheduledDate: string;
    scheduledStartTime?: string;
    estimatedDurationMinutes?: number;
  }
): WorkPlan {
  return {
    ...plan,
    status: plan.status === "draft" ? "scheduled" : plan.status,
    scheduledJobs: plan.scheduledJobs.map((job) =>
      job.id === jobId
        ? {
            ...job,
            status: "scheduled",
            ...slot,
          }
        : job
    ),
  };
}

export function markJobInProgress(plan: WorkPlan, jobId: string): WorkPlan {
  return {
    ...plan,
    status: "in_progress",
    scheduledJobs: plan.scheduledJobs.map((job) =>
      job.id === jobId ? { ...job, status: "in_progress" } : job
    ),
  };
}

export function markJobCompleted(plan: WorkPlan, jobId: string): WorkPlan {
  const updatedJobs: PlannedJob[] = plan.scheduledJobs.map((job) =>
    job.id === jobId ? { ...job, status: "completed" as const } : job
  );

  const allComplete = updatedJobs.every(
    (j) => j.status === "completed" || j.status === "cancelled"
  );

  return {
    ...plan,
    status: allComplete ? "completed" : plan.status,
    scheduledJobs: updatedJobs,
  };
}
