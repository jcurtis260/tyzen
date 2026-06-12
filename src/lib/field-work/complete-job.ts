import { issueJobCertificates } from "@/lib/workflow/pipeline";
import { markJobInProgress } from "@/lib/planning/scheduler";
import type { AppSettings } from "@/lib/data/types";
import type { Certificate } from "@/lib/types/certificate";
import type { Site } from "@/lib/types/core";
import type { JobFieldData } from "@/lib/field-work/types";
import type { WorkPlan } from "@/lib/types/plan";
import type { ModuleId } from "@/lib/types/core";

function siteToRecord(site: Site): Record<string, unknown> {
  return {
    name: site.name,
    clientName: site.clientName,
    addressLine1: site.addressLine1,
    addressLine2: site.addressLine2,
    city: site.city,
    postcode: site.postcode,
    contactName: site.contactName,
    contactPhone: site.contactPhone,
  };
}

function companyFromSettings(settings: AppSettings): Record<string, unknown> {
  return {
    legalName: settings.companyName,
    vatNumber: settings.vatNumber,
    phone: settings.companyPhone,
    email: settings.companyEmail,
    address: [
      settings.companyAddressLine1,
      settings.companyAddressLine2,
      settings.companyCity,
      settings.companyPostcode,
    ]
      .filter(Boolean)
      .join(", "),
  };
}

export interface CompleteFieldJobInput {
  plan: WorkPlan;
  jobId: string;
  moduleId: ModuleId;
  fieldData: JobFieldData;
  site: Site;
  settings: AppSettings;
  existingCertificates: Certificate[];
  certificateSequence: number;
}

export interface CompleteFieldJobResult {
  plan: WorkPlan;
  certificates: Certificate[];
  certificateSequence: number;
}

export function startFieldWork(plan: WorkPlan, jobId: string): WorkPlan {
  return markJobInProgress(plan, jobId);
}

export function completeFieldJob(input: CompleteFieldJobInput): CompleteFieldJobResult {
  const fieldData = {
    ...input.fieldData,
    completedAt: new Date().toISOString(),
  };

  const state = issueJobCertificates(
    {
      quote: { id: "", quoteNumber: "", siteId: input.site.id, status: "planning", sections: [], subtotalExVat: 0, vatAmount: 0, totalIncVat: 0, validityDays: 0, validUntil: "", createdAt: "" },
      plan: input.plan,
      certificates: input.existingCertificates,
    },
    {
      jobId: input.jobId,
      moduleId: input.moduleId,
      fieldData,
      site: siteToRecord(input.site),
      company: companyFromSettings(input.settings),
      certificateSequenceStart: input.certificateSequence,
    }
  );

  const issuedAt = new Date().toISOString();
  const newCertCount = state.certificates.filter(
    (c) => c.jobId === input.jobId && !input.existingCertificates.some((e) => e.id === c.id)
  ).length;

  const allCertificates = state.certificates.map((c) =>
    c.jobId === input.jobId && c.status === "ready"
      ? { ...c, status: "issued" as const, issuedAt }
      : c
  );

  const updatedPlan = {
    ...state.plan!,
    scheduledJobs: state.plan!.scheduledJobs.map((j) =>
      j.id === input.jobId ? { ...j, fieldData, completedAt: fieldData.completedAt } : j
    ),
  };

  const nextSequence = input.certificateSequence + newCertCount;

  return {
    plan: updatedPlan,
    certificates: allCertificates,
    certificateSequence: nextSequence,
  };
}
