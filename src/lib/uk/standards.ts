/**
 * UK standards and legislation references for Tyzen service modules.
 * Templates and certificates cite these — wording is configurable in settings.
 */

export interface UkStandardRef {
  code: string;
  title: string;
  summary: string;
  legislationUrl?: string;
}

export const UK_STANDARDS = {
  /** BESA TR19 — Grease extract cleaning (primary for kitchen extract) */
  TR19: {
    code: "TR19",
    title: "BESA TR19 Grease Specification",
    summary:
      "Industry specification for measuring and managing grease accumulation in kitchen extract systems. Defines micron measurement methodology and cleaning frequency guidance.",
    legislationUrl: "https://www.thebesa.com/",
  },
  BS_EN_15780: {
    code: "BS EN 15780",
    title: "BS EN 15780 Ventilation for buildings — Ductwork",
    summary: "European/UK standard for ductwork cleanliness levels and inspection.",
  },
  BS_9999: {
    code: "BS 9999",
    title: "BS 9999 Fire safety in the design, management and use of buildings",
    summary: "Code of practice including fire damper maintenance and testing requirements.",
  },
  FSO_2005: {
    code: "FSO 2005",
    title: "Regulatory Reform (Fire Safety) Order 2005",
    summary:
      "Requires responsible persons to maintain fire safety measures including fire dampers. Applies in England and Wales.",
    legislationUrl:
      "https://www.legislation.gov.uk/uksi/2005/1541/contents/made",
  },
  BUILDING_REGS_B: {
    code: "Approved Document B",
    title: "Building Regulations Approved Document B (Fire safety)",
    summary: "Fire safety guidance including compartmentation and fire-stopping.",
    legislationUrl:
      "https://www.gov.uk/government/publications/fire-safety-approved-document-b",
  },
  HSE_CONFINED_SPACES: {
    code: "Confined Spaces Regulations 1997",
    title: "Confined Spaces Regulations 1997",
    summary: "Applies to tank cleaning where confined space entry may be required.",
    legislationUrl:
      "https://www.legislation.gov.uk/uksi/1997/1713/contents/made",
  },
  WASTE_DUTY_OF_CARE: {
    code: "Environmental Protection Act 1990 s.34",
    title: "Duty of Care (waste)",
    summary: "Requires proper disposal documentation for waste removed from tanks and grease systems.",
    legislationUrl:
      "https://www.legislation.gov.uk/ukpga/1990/43/section/34",
  },
  WHSW_1992: {
    code: "Workplace (Health, Safety and Welfare) Regulations 1992",
    title: "Workplace (Health, Safety and Welfare) Regulations 1992",
    summary: "General workplace welfare including ventilation maintenance obligations.",
    legislationUrl:
      "https://www.legislation.gov.uk/uksi/1992/3004/contents/made",
  },
} as const satisfies Record<string, UkStandardRef>;

export type UkStandardKey = keyof typeof UK_STANDARDS;
