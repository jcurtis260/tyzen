import { formatStandardsCitation, MODULE_UK_COMPLIANCE } from "@/lib/uk/compliance";
import { getModule } from "@/modules/registry";
import type { Certificate, CertificateGenerationContext, CertificateTypeId } from "@/lib/types/certificate";
import type { ModuleId } from "@/lib/types/core";

export interface GenerateCertificateInput {
  certificateId: string;
  certificateNumber: string;
  jobId: string;
  planId: string;
  moduleId: ModuleId;
  typeId: CertificateTypeId;
  context: Omit<CertificateGenerationContext, "standardsCitation" | "disclaimer">;
}

/**
 * Builds certificate payload ready for PDF rendering.
 * Each module can override merge fields via certificateTemplates in config.
 */
export function buildCertificatePayload(
  input: GenerateCertificateInput
): Certificate {
  const module = getModule(input.moduleId);
  const compliance = MODULE_UK_COMPLIANCE[input.moduleId];
  const template = module.certificateTemplates.find((t) => t.typeId === input.typeId);

  if (!template) {
    throw new Error(
      `No certificate template for ${input.typeId} on module ${input.moduleId}`
    );
  }

  const standardsCitation = formatStandardsCitation(input.moduleId);

  const payload = {
    ...input.context.fieldData,
    ...template.defaultFields,
    site: input.context.site,
    company: input.context.company,
    standardsCitation,
    disclaimer: compliance.certificateDisclaimer,
    certificateTitle: template.title,
    issuedDate: new Date().toISOString().split("T")[0],
    moduleName: module.name,
  };

  return {
    id: input.certificateId,
    certificateNumber: input.certificateNumber,
    jobId: input.jobId,
    planId: input.planId,
    moduleId: input.moduleId,
    typeId: input.typeId,
    status: "ready",
    payload,
    clientSignatoryName: input.context.fieldData.clientSignatoryName as string | undefined,
    engineerSignatoryName: input.context.fieldData.engineerSignatoryName as string | undefined,
  };
}

export function generateCertificateNumber(
  moduleId: ModuleId,
  sequence: number,
  year = new Date().getFullYear()
): string {
  const prefix = moduleId
    .split("-")
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return `TYZ-${prefix}-${year}-${String(sequence).padStart(4, "0")}`;
}
