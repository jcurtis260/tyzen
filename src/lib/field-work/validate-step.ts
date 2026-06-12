import type { JobFieldData } from "@/lib/field-work/types";

export function validateWizardStep(
  stepId: string,
  data: JobFieldData
): string | null {
  switch (stepId) {
    case "site-summary":
      if (!data.accessConfirmed) return "Confirm site access before continuing.";
      return null;
    case "work-completed":
      if (!data.workCompleted?.trim()) return "Describe the work completed.";
      return null;
    case "sign-off":
      if (!data.engineerSignatoryName?.trim()) return "Engineer name is required.";
      return null;
    case "micron-readings":
      if (!data.micronReadings?.length) return "Add at least one micron reading.";
      return null;
    case "damper-inspections":
      if (!data.damperInspections?.length) return "Add at least one damper inspection.";
      return null;
    case "tank-selection":
      if (!data.tankEntries?.length) return "Add at least one tank.";
      return null;
    case "grease-depth":
      if (!data.greaseDepths?.length) return "Add at least one grease depth reading.";
      return null;
    default:
      return null;
  }
}
