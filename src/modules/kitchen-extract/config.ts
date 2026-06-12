import type { ServiceModule } from "@/modules/types";

export const kitchenExtractModule: ServiceModule = {
  id: "kitchen-extract",
  name: "Kitchen Extract",
  shortName: "Extract",
  description: "Grease extract cleaning with micron readings and BESA completion certificate",
  colour: "#0f4c81",
  defaultAccessNotes: "Out-of-hours access may be required. Kitchen must be safe to isolate extract.",
  allowedLineTypes: ["hours", "fixed", "travel", "out_of_hours_multiplier", "materials", "custom"],
  quoteFields: [
    { key: "estimatedHours", label: "Estimated hours", type: "hours", lineType: "hours" },
    { key: "fanCount", label: "Extract fans", type: "number", unit: "fans" },
    { key: "ductLength", label: "Duct length (approx)", type: "number", unit: "metres" },
    { key: "accessType", label: "Access", type: "select", options: ["Standard", "Out of hours", "Roof/plant room"] },
  ],
  wizardSteps: [
    { id: "site-summary", label: "Site details", shared: true },
    { id: "pre-photos", label: "Pre-clean photos", shared: true },
    { id: "micron-readings", label: "Micron readings" },
    { id: "issues", label: "Issues found", shared: true },
    { id: "work-completed", label: "Work completed" },
    { id: "recommendations", label: "Recommendations", shared: true },
    { id: "schematic", label: "Schematic", shared: true },
    { id: "post-photos", label: "Post-clean photos", shared: true },
    { id: "sign-off", label: "BESA sign-off", shared: true },
  ],
  certificateRequirements: [
    {
      typeId: "besa-completion",
      label: "BESA Grease Extract Completion Certificate",
      mandatory: true,
      standardRefs: ["TR19", "BS EN 15780", "FSO 2005"],
    },
    {
      typeId: "tr19-cleanliness",
      label: "TR19 Cleanliness Measurement Record",
      mandatory: true,
      standardRefs: ["TR19"],
    },
  ],
  certificateTemplates: [
    {
      typeId: "besa-completion",
      title: "Certificate of Grease Extract System Cleaning",
      defaultFields: {
        declaration:
          "I certify that the grease extract system described herein has been cleaned in accordance with BESA TR19 guidance.",
      },
    },
    {
      typeId: "tr19-cleanliness",
      title: "TR19 Micron Measurement Record",
      defaultFields: {
        measurementMethod: "Depth gauge / vacuum test per TR19",
      },
    },
  ],
};
