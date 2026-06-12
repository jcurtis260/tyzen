import type { ModuleId } from "@/lib/types/core";
import { UK_STANDARDS, type UkStandardKey } from "@/lib/uk/standards";

/** Maps each service module to applicable UK standards for quotes and certificates */
export const MODULE_UK_COMPLIANCE: Record<
  ModuleId,
  {
    primaryStandards: UkStandardKey[];
    certificateDisclaimer: string;
    quoteTermsHint: string;
  }
> = {
  "kitchen-extract": {
    primaryStandards: ["TR19", "BS_EN_15780", "WHSW_1992", "FSO_2005"],
    certificateDisclaimer:
      "This certificate records grease extract cleaning carried out in accordance with industry practice and BESA TR19 guidance. The responsible person retains duties under the Regulatory Reform (Fire Safety) Order 2005 to maintain fire safety measures.",
    quoteTermsHint:
      "Cleaning frequency should align with TR19 risk assessment and measured grease levels. Out-of-hours access may be required.",
  },
  "tank-clean": {
    primaryStandards: ["HSE_CONFINED_SPACES", "WASTE_DUTY_OF_CARE", "WHSW_1992"],
    certificateDisclaimer:
      "Waste removed is subject to Duty of Care requirements. Confined space entry, where applicable, must follow a suitable risk assessment and permit-to-work.",
    quoteTermsHint:
      "Quote assumes standard access unless stated. Confined space, pumping, and waste disposal may be priced separately.",
  },
  "duct-grease-trap": {
    primaryStandards: ["TR19", "WASTE_DUTY_OF_CARE", "WHSW_1992"],
    certificateDisclaimer:
      "Grease trap/interceptor service records waste handling in line with Duty of Care obligations.",
    quoteTermsHint:
      "Frequency depends on throughput and trap sizing. Water authority consents may apply for trade effluent.",
  },
  "fire-dampers": {
    primaryStandards: ["BS_9999", "FSO_2005", "BUILDING_REGS_B"],
    certificateDisclaimer:
      "Inspection and maintenance supports compliance with the Regulatory Reform (Fire Safety) Order 2005. The responsible person must ensure an adequate maintenance regime for life safety systems.",
    quoteTermsHint:
      "Access to all dampers must be available. Failed or inaccessible dampers will be recorded and escalated in the report.",
  },
};

export function getStandardsForModule(moduleId: ModuleId) {
  const keys = MODULE_UK_COMPLIANCE[moduleId].primaryStandards;
  return keys.map((key) => UK_STANDARDS[key]);
}

export function formatStandardsCitation(moduleId: ModuleId): string {
  return getStandardsForModule(moduleId)
    .map((s) => `${s.code} — ${s.title}`)
    .join("; ");
}
