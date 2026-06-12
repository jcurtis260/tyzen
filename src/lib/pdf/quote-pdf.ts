import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { AppSettings } from "@/lib/data/types";
import type { Site } from "@/lib/types/core";
import type { Quote } from "@/lib/types/quote";
import { getModule } from "@/modules/registry";

const PLATFORM_NAME = "Tyzen";
const BRAND_RGB: [number, number, number] = [29, 78, 216];

export interface QuotePdfInput {
  quote: Quote;
  site: Site;
  settings: AppSettings;
}

function formatMoney(value: number): string {
  return `£${value.toFixed(2)}`;
}

function companyAddressLines(settings: AppSettings): string[] {
  const lines: string[] = [];
  if (settings.companyAddressLine1) lines.push(settings.companyAddressLine1);
  if (settings.companyAddressLine2) lines.push(settings.companyAddressLine2);
  const cityLine = [settings.companyCity, settings.companyPostcode].filter(Boolean).join(" ");
  if (cityLine) lines.push(cityLine);
  return lines;
}

function siteAddressLines(site: Site): string[] {
  const lines = [site.addressLine1];
  if (site.addressLine2) lines.push(site.addressLine2);
  lines.push(`${site.city} ${site.postcode}`);
  return lines;
}

export function generateQuotePdf(input: QuotePdfInput): jsPDF {
  const { quote, site, settings } = input;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = margin;

  // Letterhead — company name (not Tyzen)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...BRAND_RGB);
  doc.text(settings.companyName || "Company Name", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  y += 7;

  for (const line of companyAddressLines(settings)) {
    doc.text(line, margin, y);
    y += 4;
  }
  if (settings.companyPhone) {
    doc.text(settings.companyPhone, margin, y);
    y += 4;
  }
  if (settings.companyEmail) {
    doc.text(settings.companyEmail, margin, y);
    y += 4;
  }
  if (settings.vatNumber) {
    doc.text(`VAT: ${settings.vatNumber}`, margin, y);
    y += 4;
  }

  // Quote meta (right)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(30, 30, 30);
  doc.text("QUOTATION", pageWidth - margin, margin, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  const metaX = pageWidth - margin;
  let metaY = margin + 10;
  const metaRows = [
    ["Reference", quote.quoteNumber],
    ["Date", new Date(quote.createdAt).toLocaleDateString("en-GB")],
    ["Valid until", quote.validUntil],
  ];
  for (const [label, value] of metaRows) {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, metaX, metaY, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.text(value, metaX, metaY + 4, { align: "right" });
    metaY += 10;
  }

  y = Math.max(y, metaY) + 8;

  // Divider
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Client block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);
  doc.text("Prepared for", margin, y);
  y += 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(site.clientName, margin, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text(site.name, margin, y);
  y += 4;
  for (const line of siteAddressLines(site)) {
    doc.text(line, margin, y);
    y += 4;
  }
  if (site.contactName) {
    doc.text(`Attn: ${site.contactName}`, margin, y);
    y += 4;
  }

  y += 6;

  // Line items per module section
  for (const section of quote.sections) {
    const mod = getModule(section.moduleId);

    if (y > 250) {
      doc.addPage();
      y = margin;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text(section.title || mod.name, margin, y);
    y += 2;

    autoTable(doc, {
      startY: y + 2,
      margin: { left: margin, right: margin },
      head: [["Description", "Qty", "Unit", "Rate", "Amount"]],
      body: section.lineItems.map((item) => [
        item.description,
        String(item.quantity),
        item.unit,
        formatMoney(item.unitPrice),
        formatMoney(item.quantity * item.unitPrice),
      ]),
      theme: "plain",
      headStyles: {
        fillColor: BRAND_RGB,
        textColor: 255,
        fontStyle: "bold",
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, textColor: 50 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: "auto" },
        4: { halign: "right" },
      },
    });

    const tableEnd = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY;
    y = (tableEnd ?? y) + 8;
  }

  // Totals box
  const totalsX = pageWidth - margin - 70;
  if (y > 240) {
    doc.addPage();
    y = margin;
  }

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(totalsX - 4, y, 74, 32, 2, 2, "F");

  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text("Subtotal (ex VAT)", totalsX, y + 8);
  doc.text(formatMoney(quote.subtotalExVat), pageWidth - margin, y + 8, { align: "right" });
  doc.text(`VAT (${settings.vatRatePercent}%)`, totalsX, y + 16);
  doc.text(formatMoney(quote.vatAmount), pageWidth - margin, y + 16, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...BRAND_RGB);
  doc.text("Total (inc VAT)", totalsX, y + 26);
  doc.text(formatMoney(quote.totalIncVat), pageWidth - margin, y + 26, { align: "right" });

  y += 42;

  if (quote.clientNotes) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    doc.text("Notes", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    const noteLines = doc.splitTextToSize(quote.clientNotes, pageWidth - margin * 2);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 4 + 6;
  }

  const terms =
    quote.termsAndConditions ||
    settings.quoteTerms ||
    "This quotation is subject to our standard terms and conditions.";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  doc.text("Terms & conditions", margin, y);
  y += 4;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  const termLines = doc.splitTextToSize(terms, pageWidth - margin * 2);
  doc.text(termLines, margin, y);

  // Footer — platform attribution (Tyzen), separate from company letterhead
  const footerY = doc.internal.pageSize.getHeight() - 10;
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `Document prepared using ${PLATFORM_NAME} operations platform`,
    pageWidth / 2,
    footerY,
    { align: "center" }
  );

  return doc;
}

export function downloadQuotePdf(input: QuotePdfInput): void {
  const doc = generateQuotePdf(input);
  const filename = `Quote-${input.quote.quoteNumber.replace(/\s+/g, "-")}.pdf`;
  doc.save(filename);
}
