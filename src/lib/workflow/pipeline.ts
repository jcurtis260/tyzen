/**
 * End-to-end workflow: Quote → Plan → Field work → Certificates
 *
 * Designed for UK operations compliance — each stage preserves
 * audit trail and module-specific certificate requirements.
 */

import { allMandatoryCertificatesIssued } from "@/lib/certificates/requirements";
import {
  buildCertificatePayload,
  generateCertificateNumber,
} from "@/lib/certificates/generator";
import { startPlanningQuote } from "@/lib/quotes/lifecycle";
import { markJobCompleted, scheduleJob } from "@/lib/planning/scheduler";
import type { Certificate, CertificateTypeId } from "@/lib/types/certificate";
import type { WorkPlan } from "@/lib/types/plan";
import type { Quote } from "@/lib/types/quote";
import type { ModuleId } from "@/lib/types/core";

export interface WorkflowState {
  quote: Quote;
  plan?: WorkPlan;
  certificates: Certificate[];
}

/** Step 1: Accepted quote enters planning with a work plan (one job per module section) */
export function quoteToPlan(
  quote: Quote,
  ids: { planId: string; planNumber: string }
): WorkflowState {
  const { quote: planningQuote, plan } = startPlanningQuote(quote, ids);
  return { quote: planningQuote, plan, certificates: [] };
}

/** Step 2: Schedule jobs on the plan */
export function planJobs(
  state: WorkflowState,
  schedules: Array<{
    jobId: string;
    scheduledDate: string;
    scheduledStartTime?: string;
    estimatedDurationMinutes?: number;
  }>
): WorkflowState {
  if (!state.plan) throw new Error("No work plan exists");

  let plan = state.plan;
  for (const slot of schedules) {
    plan = scheduleJob(plan, slot.jobId, slot);
  }

  return { ...state, plan };
}

/** Step 3: On job completion, generate all required certificates for that module */
export function issueJobCertificates(
  state: WorkflowState,
  input: {
    jobId: string;
    moduleId: ModuleId;
    fieldData: Record<string, unknown>;
    site: Record<string, unknown>;
    company: Record<string, unknown>;
    certificateSequenceStart: number;
  }
): WorkflowState {
  if (!state.plan) throw new Error("No work plan exists");

  const job = state.plan.scheduledJobs.find((j) => j.id === input.jobId);
  if (!job) throw new Error(`Job not found: ${input.jobId}`);

  const newCertificates: Certificate[] = [];
  let seq = input.certificateSequenceStart;

  for (const typeId of job.requiredCertificateTypes) {
    const cert = buildCertificatePayload({
      certificateId: `cert-${input.jobId}-${typeId}`,
      certificateNumber: generateCertificateNumber(input.moduleId, seq++),
      jobId: input.jobId,
      planId: state.plan.id,
      moduleId: input.moduleId,
      typeId: typeId as CertificateTypeId,
      context: {
        jobId: input.jobId,
        moduleId: input.moduleId,
        site: input.site,
        fieldData: input.fieldData,
        company: input.company,
      },
    });
    newCertificates.push(cert);
  }

  const issuedTypes = newCertificates.map((c) => c.typeId);
  if (!allMandatoryCertificatesIssued(input.moduleId, issuedTypes)) {
    throw new Error("Not all mandatory certificates were generated");
  }

  const plan = markJobCompleted(state.plan, input.jobId);

  return {
    ...state,
    plan,
    certificates: [...state.certificates, ...newCertificates],
  };
}

export function isPlanFullyCertified(state: WorkflowState): boolean {
  if (!state.plan) return false;

  return state.plan.scheduledJobs
    .filter((j) => j.status === "completed")
    .every((job) => {
      const issued = state.certificates
        .filter((c) => c.jobId === job.id)
        .map((c) => c.typeId);
      return allMandatoryCertificatesIssued(job.quoteSectionModuleId, issued);
    });
}
