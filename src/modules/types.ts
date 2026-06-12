import type { CertificateRequirement, CertificateTypeId } from "@/lib/types/certificate";
import type { ModuleId } from "@/lib/types/core";
import type { QuoteLineType } from "@/lib/types/quote";

export interface QuoteFieldDefinition {
  key: string;
  label: string;
  type: "number" | "text" | "select" | "hours";
  unit?: string;
  options?: string[];
  /** Maps to a quote line type when auto-building line items */
  lineType?: QuoteLineType;
}

export interface CertificateTemplateDefinition {
  typeId: CertificateTypeId;
  title: string;
  defaultFields: Record<string, unknown>;
}

export interface WizardStepId {
  id: string;
  label: string;
  shared?: boolean;
}

export interface ServiceModule {
  id: ModuleId;
  name: string;
  shortName: string;
  description: string;
  colour: string;
  quoteFields: QuoteFieldDefinition[];
  allowedLineTypes: QuoteLineType[];
  wizardSteps: WizardStepId[];
  certificateRequirements: CertificateRequirement[];
  certificateTemplates: CertificateTemplateDefinition[];
  defaultAccessNotes?: string;
}
