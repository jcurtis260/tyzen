import type { ServiceModule } from "@/modules/types";

export const ductGreaseTrapModule: ServiceModule = {
  id: "duct-grease-trap",
  name: "Duct / Grease Trap",
  shortName: "Grease Trap",
  description: "Grease trap and duct cleaning with depth readings",
  colour: "#b08968",
  defaultAccessNotes: "Ensure traps are accessible and kitchen waste flows isolated where required.",
  allowedLineTypes: ["hours", "per_unit", "fixed", "waste_disposal", "travel", "custom"],
  quoteFields: [
    { key: "trapCount", label: "Grease traps", type: "number", unit: "traps", lineType: "per_unit" },
    { key: "estimatedHours", label: "Estimated hours", type: "hours", lineType: "hours" },
    { key: "serviceType", label: "Service type", type: "select", options: ["Routine clean", "Emergency clear", "Deep clean"] },
  ],
  wizardSteps: [
    { id: "site-summary", label: "Site details", shared: true },
    { id: "pre-photos", label: "Pre-clean photos", shared: true },
    { id: "grease-depth", label: "Grease depth readings" },
    { id: "issues", label: "Issues found", shared: true },
    { id: "work-completed", label: "Work completed" },
    { id: "recommendations", label: "Recommendations", shared: true },
    { id: "post-photos", label: "Post-clean photos", shared: true },
    { id: "sign-off", label: "Sign-off", shared: true },
  ],
  certificateRequirements: [
    {
      typeId: "grease-trap-service",
      label: "Grease Trap Service Certificate",
      mandatory: true,
      standardRefs: ["TR19", "EPA 1990 s.34"],
    },
  ],
  certificateTemplates: [
    {
      typeId: "grease-trap-service",
      title: "Grease Trap / Duct Service Certificate",
      defaultFields: {
        declaration: "I certify that the grease trap(s) and associated ductwork have been serviced as described.",
      },
    },
  ],
};
