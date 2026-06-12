/**
 * Example: multi-module quote → plan → UK certificates
 */

import { quoteToPlan, planJobs, issueJobCertificates } from "@/lib/workflow/pipeline";
import { buildHoursLineItem, buildPerUnitLineItem, recalculateQuote } from "@/lib/quotes/engine";
import type { Quote } from "@/lib/types/quote";

const pricing = { hourlyRate: 65, vatRatePercent: 20, validityDays: 30 };

function buildExampleQuote(): Quote {
  const sections = [
    {
      moduleId: "kitchen-extract" as const,
      title: "Kitchen Extract Deep Clean",
      lineItems: [
        buildHoursLineItem({
          id: "ke-h1",
          moduleId: "kitchen-extract",
          description: "Extract clean — canopy, ducts, fan",
          hours: 8,
          hourlyRate: pricing.hourlyRate,
        }),
      ],
    },
    {
      moduleId: "fire-dampers" as const,
      title: "Fire Damper Annual Inspection",
      lineItems: [
        buildPerUnitLineItem({
          id: "fd-u1",
          moduleId: "fire-dampers",
          description: "Fire damper inspection & drop test",
          count: 12,
          unit: "dampers",
          ratePerUnit: 35,
        }),
        buildHoursLineItem({
          id: "fd-h1",
          moduleId: "fire-dampers",
          description: "Mobilisation",
          hours: 2,
          hourlyRate: pricing.hourlyRate,
        }),
      ],
    },
  ];

  return {
    id: "quote-1",
    quoteNumber: "Q-2026-0001",
    siteId: "site-1",
    status: "accepted",
    sections,
    validityDays: 30,
    createdAt: new Date().toISOString(),
    ...recalculateQuote({ sections, validityDays: 30 }, pricing),
  };
}

export function runWorkflowExample() {
  const quote = buildExampleQuote();
  let state = quoteToPlan(quote, { planId: "plan-1", planNumber: "WP-2026-0001" });

  state = planJobs(state, [
    {
      jobId: "plan-1-job-1",
      scheduledDate: "2026-06-15",
      scheduledStartTime: "06:00",
      estimatedDurationMinutes: 480,
    },
    {
      jobId: "plan-1-job-2",
      scheduledDate: "2026-06-15",
      scheduledStartTime: "14:00",
      estimatedDurationMinutes: 180,
    },
  ]);

  const company = { legalName: "Tyzen Services Ltd", vatNumber: "GB123456789" };
  const site = { name: "City Centre Kitchen", postcode: "M1 1AA" };

  state = issueJobCertificates(state, {
    jobId: "plan-1-job-1",
    moduleId: "kitchen-extract",
    fieldData: {
      micronReadings: [{ location: "Canopy", value: 50, status: "Clean" }],
      engineerSignatoryName: "J. Curtis",
      clientSignatoryName: "Site Manager",
    },
    site,
    company,
    certificateSequenceStart: 1,
  });

  state = issueJobCertificates(state, {
    jobId: "plan-1-job-2",
    moduleId: "fire-dampers",
    fieldData: {
      damperInspections: [{ tag: "FD-01", pass: true }],
      engineerSignatoryName: "J. Curtis",
    },
    site,
    company,
    certificateSequenceStart: 1,
  });

  return {
    quoteTotal: state.quote.totalIncVat,
    planJobs: state.plan?.scheduledJobs.length,
    certificates: state.certificates.map((c) => ({
      number: c.certificateNumber,
      type: c.typeId,
      module: c.moduleId,
    })),
  };
}
