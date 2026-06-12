import type { ModuleId } from "@/lib/types/core";
import type { CertificateRequirement, CertificateTypeId } from "@/lib/types/certificate";
import { getModule } from "@/modules/registry";

export function getRequiredCertificates(moduleId: ModuleId): CertificateRequirement[] {
  return getModule(moduleId).certificateRequirements;
}

export function getMandatoryCertificateTypes(moduleId: ModuleId): CertificateTypeId[] {
  return getRequiredCertificates(moduleId)
    .filter((c) => c.mandatory)
    .map((c) => c.typeId);
}

export function allMandatoryCertificatesIssued(
  moduleId: ModuleId,
  issuedTypeIds: CertificateTypeId[]
): boolean {
  const mandatory = getMandatoryCertificateTypes(moduleId);
  return mandatory.every((typeId) => issuedTypeIds.includes(typeId));
}
