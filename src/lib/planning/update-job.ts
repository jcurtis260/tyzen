import type { JobFieldData } from "@/lib/field-work/types";
import type { PlannedJob, WorkPlan } from "@/lib/types/plan";

export function updatePlanJob(
  plan: WorkPlan,
  jobId: string,
  patch: Partial<PlannedJob>
): WorkPlan {
  return {
    ...plan,
    scheduledJobs: plan.scheduledJobs.map((j) =>
      j.id === jobId ? { ...j, ...patch } : j
    ),
  };
}

export function saveJobFieldData(
  plan: WorkPlan,
  jobId: string,
  fieldData: JobFieldData,
  wizardStep?: number
): WorkPlan {
  return updatePlanJob(plan, jobId, { fieldData, wizardStep });
}
