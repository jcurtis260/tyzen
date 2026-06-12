import type { CertificateStatus, ModuleId } from "@/lib/types/core";

export type CertificateTypeId =
  | "besa-completion"
  | "tr19-cleanliness"
  | "tank-clean-completion"
  | "grease-trap-service"
  | "fire-damper-inspection"
  | "waste-transfer-note"
  | "custom";

export interface CertificateRequirement {
  typeId: CertificateTypeId;
  label: string;
  mandatory: boolean;
  /** UK standard codes cited on this certificate */
  standardRefs: string[];
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  jobId: string;
  planId: string;
  moduleId: ModuleId;
  typeId: CertificateTypeId;
  status: CertificateStatus;
  issuedAt?: string;
  pdfUrl?: string;
  /** Merged field data used to generate PDF */
  payload: Record<string, unknown>;
  clientSignatoryName?: string;
  clientSignatureUrl?: string;
  engineerSignatoryName?: string;
  engineerSignatureUrl?: string;
  voidReason?: string;
}

export interface CertificateGenerationContext {
  jobId: string;
  moduleId: ModuleId;
  site: Record<string, unknown>;
  fieldData: Record<string, unknown>;
  company: Record<string, unknown>;
  standardsCitation: string;
  disclaimer: string;
}
