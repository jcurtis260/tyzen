import type { ServiceModule } from "@/modules/types";

export const fireDampersModule: ServiceModule = {
  id: "fire-dampers",
  name: "Fire Dampers",
  shortName: "Dampers",
  description: "Fire damper inspection, drop testing and maintenance log",
  colour: "#9d0208",
  defaultAccessNotes: "All dampers must be accessible. Inaccessible dampers recorded as fail with photo evidence.",
  allowedLineTypes: ["per_unit", "hours", "fixed", "travel", "custom"],
  quoteFields: [
    { key: "damperCount", label: "Fire dampers", type: "number", unit: "dampers", lineType: "per_unit" },
    { key: "ratePerDamper", label: "Rate per damper", type: "number", unit: "GBP", lineType: "per_unit" },
    { key: "mobilisationHours", label: "Mobilisation hours", type: "hours", lineType: "hours" },
    { key: "inspectionType", label: "Inspection type", type: "select", options: ["Annual", "Six-monthly", "Post-works verification"] },
  ],
  wizardSteps: [
    { id: "site-summary", label: "Site details", shared: true },
    { id: "damper-register", label: "Damper register" },
    { id: "damper-inspections", label: "Per-damper inspection" },
    { id: "issues", label: "Deficiencies", shared: true },
    { id: "recommendations", label: "Recommendations", shared: true },
    { id: "schematic", label: "Schematic", shared: true },
    { id: "sign-off", label: "Sign-off", shared: true },
  ],
  certificateRequirements: [
    {
      typeId: "fire-damper-inspection",
      label: "Fire Damper Inspection & Maintenance Log",
      mandatory: true,
      standardRefs: ["BS 9999", "FSO 2005", "Approved Document B"],
    },
  ],
  certificateTemplates: [
    {
      typeId: "fire-damper-inspection",
      title: "Fire Damper Inspection & Maintenance Record",
      defaultFields: {
        declaration:
          "I certify that the fire dampers listed have been inspected and tested in accordance with the scope described. Deficiencies are recorded for the responsible person under the Regulatory Reform (Fire Safety) Order 2005.",
        dropTestNote: "Drop test performed where access permitted and safe to do so.",
      },
    },
  ],
};
