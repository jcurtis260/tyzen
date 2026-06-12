/** Shared identifiers and enums used across quote → plan → certificate workflow */

export type ModuleId =
  | "kitchen-extract"
  | "tank-clean"
  | "duct-grease-trap"
  | "fire-dampers";

export type QuoteStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "rejected"
  | "planning"
  | "invoiced"
  | "cancelled";

export type PlanStatus = "draft" | "scheduled" | "in_progress" | "completed" | "cancelled";

export type JobStatus =
  | "planned"
  | "scheduled"
  | "in_progress"
  | "awaiting_sign_off"
  | "completed"
  | "cancelled";

export type CertificateStatus = "pending" | "ready" | "issued" | "void";

export interface CompanySettings {
  legalName: string;
  tradingName?: string;
  companyNumber?: string;
  vatNumber?: string;
  address: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  defaultHourlyRate: number;
  vatRatePercent: number;
  quoteValidityDays: number;
  currency: "GBP";
}

export interface Site {
  id: string;
  name: string;
  clientName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  county?: string;
  postcode: string;
  country: "GB";
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  accessNotes?: string;
  schematicUrl?: string;
}
