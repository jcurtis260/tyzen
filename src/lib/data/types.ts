import type { Certificate } from "@/lib/types/certificate";
import type { Site } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";
import type { WorkPlan } from "@/lib/types/plan";

/** Your trading company — shown on client-facing PDFs (not the Tyzen platform name). */
export interface CompanySettings {
  companyName: string;
  companyAddressLine1?: string;
  companyAddressLine2?: string;
  companyCity?: string;
  companyPostcode?: string;
  companyPhone?: string;
  companyEmail?: string;
  vatNumber?: string;
  quoteTerms?: string;
}

export interface AppSettings extends CompanySettings {
  defaultHourlyRate: number;
  vatRatePercent: number;
  quoteValidityDays: number;
}

export interface TyzenStore {
  settings: AppSettings;
  sites: Site[];
  quotes: Quote[];
  plans: WorkPlan[];
  certificates: Certificate[];
  quoteSequence: number;
  planSequence: number;
  certificateSequence: number;
}
