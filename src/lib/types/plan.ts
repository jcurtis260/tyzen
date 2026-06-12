import type { JobFieldData } from "@/lib/field-work/types";
import type { JobStatus, ModuleId, PlanStatus } from "@/lib/types/core";

/**
 * Work plan — created when a quote is accepted.
 * One plan can schedule multiple module-specific jobs from a multi-module quote.
 */
export interface WorkPlan {
  id: string;
  planNumber: string;
  quoteId: string;
  siteId: string;
  status: PlanStatus;
  scheduledJobs: PlannedJob[];
  notes?: string;
  createdAt: string;
}

export interface PlannedJob {
  id: string;
  planId: string;
  quoteSectionModuleId: ModuleId;
  /** Line items from quote section copied for job costing */
  quotedLineItemIds: string[];
  status: JobStatus;
  scheduledDate?: string;
  scheduledStartTime?: string;
  estimatedDurationMinutes?: number;
  assignedTo?: string;
  accessRequirements?: string;
  ramsDocumentUrl?: string;
  /** Certificates required when this job completes */
  requiredCertificateTypes: string[];
  /** On-site field data captured in the mobile wizard */
  fieldData?: JobFieldData;
  wizardStep?: number;
  completedAt?: string;
}

export interface ScheduleSlot {
  date: string;
  startTime: string;
  endTime: string;
  jobId: string;
}
