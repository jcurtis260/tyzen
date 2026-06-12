import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { AppSettings } from "@/lib/data/types";
import type { Certificate } from "@/lib/types/certificate";
import type { Site } from "@/lib/types/core";
import type { JobFieldData } from "@/lib/field-work/types";
import type { PlannedJob, WorkPlan } from "@/lib/types/plan";
import type { ServiceModule } from "@/modules/types";

const PLATFORM_NAME = "Tyzen";
const BRAND_RGB: [number, number, number] = [29, 78, 216];

export interface FieldReportPdfInput {
  plan: WorkPlan;
  job: PlannedJob;
  module: ServiceModule;
  site: Site;
  settings: AppSettings;
  certificates: Certificate[];
}

function companyLines(settings: AppSettings): string[] {
  const lines: string[] = [settings.companyName || "Company Name"];
  if (settings.companyAddressLine1) lines.push(settings.companyAddressLine1);
  if (settings.companyAddressLine2) lines.push(settings.companyAddressLine2);
  const city = [settings.companyCity, settings.companyPostcode].filter(Boolean).join(" ");
  if (city) lines.push(city);
  if (settings.companyPhone) lines.push(settings.companyPhone);
  if (settings.companyEmail) lines.push(settings.companyEmail);
  return lines;
}

function addSection(
  doc: jsPDF,
  margin: number,
  y: number,
  title: string,
  body: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;

  if (y > 260) {
    doc.addPage();
    y = margin;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(30, 30, 30);
  doc.text(title, margin, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  const lines = doc.splitTextToSize(body || "—", maxWidth);
  doc.text(lines, margin, y);
  return y + lines.length * 4 + 8;
}

export function generateFieldReportPdf(input: FieldReportPdfInput): jsPDF {
  const { plan, job, module, site, settings, certificates } = input;
  const data: JobFieldData = job.fieldData ?? {};
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...BRAND_RGB);
  doc.text(settings.companyName || "Company Name", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  y += 7;
  for (const line of companyLines(settings).slice(1)) {
    doc.text(line, margin, y);
    y += 4;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(30, 30, 30);
  doc.text("FIELD WORK REPORT", pageWidth - margin, margin, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  const metaY = margin + 10;
  doc.text(`Plan: ${plan.planNumber}`, pageWidth - margin, metaY, { align: "right" });
  doc.text(`Module: ${module.name}`, pageWidth - margin, metaY + 5, { align: "right" });
  if (job.scheduledDate) {
    doc.text(
      `Scheduled: ${new Date(job.scheduledDate).toLocaleDateString("en-GB")}`,
      pageWidth - margin,
      metaY + 10,
      { align: "right" }
    );
  }
  if (data.completedAt) {
    doc.text(
      `Completed: ${new Date(data.completedAt).toLocaleDateString("en-GB")}`,
      pageWidth - margin,
      metaY + 15,
      { align: "right" }
    );
  }

  y = Math.max(y, metaY + 22) + 4;
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Site", margin, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${site.clientName} — ${site.name}`, margin, y);
  y += 4;
  doc.text(`${site.addressLine1}, ${site.city} ${site.postcode}`, margin, y);
  y += 10;

  if (data.siteNotes) y = addSection(doc, margin, y, "Site notes", data.siteNotes);
  if (data.prePhotoNotes) y = addSection(doc, margin, y, "Pre-work photos", data.prePhotoNotes);
  if (data.workCompleted) y = addSection(doc, margin, y, "Work completed", data.workCompleted);
  if (data.issues) y = addSection(doc, margin, y, "Issues / deficiencies", data.issues);
  if (data.recommendations) y = addSection(doc, margin, y, "Recommendations", data.recommendations);
  if (data.schematicNotes) y = addSection(doc, margin, y, "Schematic notes", data.schematicNotes);
  if (data.postPhotoNotes) y = addSection(doc, margin, y, "Post-work photos", data.postPhotoNotes);

  if (data.micronReadings?.length) {
    if (y > 240) {
      doc.addPage();
      y = margin;
    }
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Location", "Micron (μm)", "Status"]],
      body: data.micronReadings.map((r) => [r.location, r.value, r.status]),
      theme: "plain",
      headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
    });
    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      y + 20;
    y += 8;
  }

  if (data.tankEntries?.length) {
    if (y > 240) {
      doc.addPage();
      y = margin;
    }
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Tank", "Condition / notes"]],
      body: data.tankEntries.map((t) => [t.name, t.condition]),
      theme: "plain",
      headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
    });
    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      y + 20;
    y += 8;
  }

  if (data.greaseDepths?.length) {
    if (y > 240) {
      doc.addPage();
      y = margin;
    }
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Trap", "Depth (mm)"]],
      body: data.greaseDepths.map((g) => [g.trap, g.depthMm]),
      theme: "plain",
      headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
    });
    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      y + 20;
    y += 8;
  }

  if (data.damperInspections?.length) {
    if (y > 240) {
      doc.addPage();
      y = margin;
    }
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Tag", "Result", "Notes"]],
      body: data.damperInspections.map((d) => [
        d.tag,
        d.pass ? "Pass" : "Fail",
        d.notes ?? "",
      ]),
      theme: "plain",
      headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
    });
    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      y + 20;
    y += 8;
  }

  if (certificates.length > 0) {
    if (y > 230) {
      doc.addPage();
      y = margin;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text("Certificates issued", margin, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Certificate no.", "Type", "Standards"]],
      body: certificates.map((c) => {
        const req = module.certificateRequirements.find((r) => r.typeId === c.typeId);
        return [
          c.certificateNumber,
          String(c.payload.certificateTitle ?? c.typeId),
          req?.standardRefs.join(", ") ?? "",
        ];
      }),
      theme: "plain",
      headStyles: { fillColor: BRAND_RGB, textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 9 },
    });
    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      y + 20;
    y += 8;
  }

  if (data.engineerSignatoryName || data.clientSignatoryName) {
    y = addSection(
      doc,
      margin,
      y,
      "Sign-off",
      [
        data.engineerSignatoryName && `Engineer: ${data.engineerSignatoryName}`,
        data.clientSignatoryName && `Client: ${data.clientSignatoryName}`,
      ]
        .filter(Boolean)
        .join("\n")
    );
  }

  const disclaimer = certificates[0]?.payload.disclaimer;
  if (typeof disclaimer === "string" && disclaimer) {
    y = addSection(doc, margin, y, "Compliance", disclaimer);
  }

  const footerY = doc.internal.pageSize.getHeight() - 10;
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `Report generated using ${PLATFORM_NAME} operations platform`,
    pageWidth / 2,
    footerY,
    { align: "center" }
  );

  return doc;
}

export function downloadFieldReportPdf(input: FieldReportPdfInput): void {
  const doc = generateFieldReportPdf(input);
  const date = input.job.scheduledDate ?? new Date().toISOString().split("T")[0];
  const filename = `Field-Report-${input.plan.planNumber}-${input.module.shortName}-${date}.pdf`;
  doc.save(filename.replace(/\s+/g, "-"));
}
