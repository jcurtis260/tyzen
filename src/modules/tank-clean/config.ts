import type { ServiceModule } from "@/modules/types";

export const tankCleanModule: ServiceModule = {
  id: "tank-clean",
  name: "Tank Clean",
  shortName: "Tanks",
  description: "Tank cleaning with confined space and waste duty of care considerations",
  colour: "#2d6a4f",
  defaultAccessNotes: "Confined space assessment required where applicable. Waste transfer note to be completed.",
  allowedLineTypes: ["hours", "per_unit", "fixed", "waste_disposal", "travel", "materials", "custom"],
  quoteFields: [
    { key: "tankCount", label: "Number of tanks", type: "number", unit: "tanks", lineType: "per_unit" },
    { key: "hoursPerTank", label: "Hours per tank", type: "hours", lineType: "hours" },
    { key: "confinedSpace", label: "Confined space entry", type: "select", options: ["No", "Yes — permit required"] },
    { key: "wasteDisposal", label: "Waste disposal", type: "select", options: ["Included", "Priced separately"] },
  ],
  wizardSteps: [
    { id: "site-summary", label: "Site details", shared: true },
    { id: "tank-selection", label: "Tanks on job" },
    { id: "pre-photos", label: "Pre-clean photos", shared: true },
    { id: "condition", label: "Condition assessment" },
    { id: "work-completed", label: "Work completed" },
    { id: "post-photos", label: "Post-clean photos", shared: true },
    { id: "recommendations", label: "Recommendations", shared: true },
    { id: "sign-off", label: "Sign-off", shared: true },
  ],
  certificateRequirements: [
    {
      typeId: "tank-clean-completion",
      label: "Tank Clean Completion Certificate",
      mandatory: true,
      standardRefs: ["Confined Spaces Regulations 1997", "WHSW 1992"],
    },
    {
      typeId: "waste-transfer-note",
      label: "Waste Transfer Note (Duty of Care)",
      mandatory: false,
      standardRefs: ["Environmental Protection Act 1990 s.34"],
    },
  ],
  certificateTemplates: [
    {
      typeId: "tank-clean-completion",
      title: "Certificate of Tank Cleaning",
      defaultFields: {
        declaration: "I certify that the tank(s) listed have been cleaned as described and left in a satisfactory condition.",
      },
    },
    {
      typeId: "waste-transfer-note",
      title: "Waste Transfer Note",
      defaultFields: {
        dutyOfCareStatement: "Waste transferred in accordance with Duty of Care requirements (EPA 1990 s.34).",
      },
    },
  ],
};
