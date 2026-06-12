import { DEFAULT_STORE } from "@/lib/data/defaults";
import type { AppSettings, TyzenStore } from "@/lib/data/types";
import { migrateStore } from "@/lib/quotes/migrate";
import { getSql } from "@/lib/db/client";
import { ensureTyzenSchema } from "@/lib/db/schema";
import { isDatabaseConfigured } from "@/lib/db/url";
import type { Certificate } from "@/lib/types/certificate";
import type { Site } from "@/lib/types/core";
import type { WorkPlan, PlannedJob } from "@/lib/types/plan";
import type { Quote } from "@/lib/types/quote";

const SETTINGS_ID = "default";

function ts(value?: string | null): string | undefined {
  return value ?? undefined;
}

function dateStr(value?: string | Date | null): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString().split("T")[0];
  return String(value).split("T")[0];
}

// --- Sites ---

function rowToSite(row: Record<string, unknown>): Site {
  return {
    id: String(row.id),
    name: String(row.name),
    clientName: String(row.client_name),
    addressLine1: String(row.address_line1),
    addressLine2: row.address_line2 ? String(row.address_line2) : undefined,
    city: String(row.city),
    county: row.county ? String(row.county) : undefined,
    postcode: String(row.postcode),
    country: "GB",
    contactName: row.contact_name ? String(row.contact_name) : undefined,
    contactPhone: row.contact_phone ? String(row.contact_phone) : undefined,
    contactEmail: row.contact_email ? String(row.contact_email) : undefined,
    accessNotes: row.access_notes ? String(row.access_notes) : undefined,
    schematicUrl: row.schematic_url ? String(row.schematic_url) : undefined,
  };
}

// --- Quotes ---

function rowToQuote(row: Record<string, unknown>): Quote {
  return {
    id: String(row.id),
    quoteNumber: String(row.quote_number),
    siteId: String(row.site_id),
    status: row.status as Quote["status"],
    sections: (row.sections as Quote["sections"]) ?? [],
    subtotalExVat: Number(row.subtotal_ex_vat),
    vatAmount: Number(row.vat_amount),
    totalIncVat: Number(row.total_inc_vat),
    validityDays: Number(row.validity_days),
    validUntil: String(row.valid_until ?? ""),
    termsAndConditions: row.terms_and_conditions
      ? String(row.terms_and_conditions)
      : undefined,
    clientNotes: row.client_notes ? String(row.client_notes) : undefined,
    internalNotes: row.internal_notes ? String(row.internal_notes) : undefined,
    planId: row.plan_id ? String(row.plan_id) : undefined,
    createdAt: new Date(String(row.created_at)).toISOString(),
    sentAt: ts(row.sent_at as string),
    acceptedAt: ts(row.accepted_at as string),
    rejectedAt: ts(row.rejected_at as string),
    planningAt: ts(row.planning_at as string),
    invoicedAt: ts(row.invoiced_at as string),
    cancelledAt: ts(row.cancelled_at as string),
  };
}

// --- Jobs ---

function rowToJob(row: Record<string, unknown>): PlannedJob {
  const fieldData = row.field_data as PlannedJob["fieldData"];
  return {
    id: String(row.id),
    planId: String(row.plan_id),
    quoteSectionModuleId: row.quote_section_module_id as PlannedJob["quoteSectionModuleId"],
    status: row.status as PlannedJob["status"],
    scheduledDate: dateStr(row.scheduled_date as string),
    scheduledStartTime: row.scheduled_start_time
      ? String(row.scheduled_start_time)
      : undefined,
    estimatedDurationMinutes: row.estimated_duration_minutes
      ? Number(row.estimated_duration_minutes)
      : undefined,
    assignedTo: row.assigned_to ? String(row.assigned_to) : undefined,
    accessRequirements: row.access_requirements
      ? String(row.access_requirements)
      : undefined,
    ramsDocumentUrl: row.rams_document_url ? String(row.rams_document_url) : undefined,
    quotedLineItemIds: (row.quoted_line_item_ids as string[]) ?? [],
    requiredCertificateTypes: (row.required_certificate_types as string[]) ?? [],
    fieldData:
      fieldData && Object.keys(fieldData).length > 0 ? fieldData : undefined,
    wizardStep: row.wizard_step != null ? Number(row.wizard_step) : undefined,
    completedAt: ts(row.completed_at as string),
  };
}

// --- Plans ---

function rowToPlan(row: Record<string, unknown>, jobs: PlannedJob[]): WorkPlan {
  return {
    id: String(row.id),
    planNumber: String(row.plan_number),
    quoteId: String(row.quote_id),
    siteId: String(row.site_id),
    status: row.status as WorkPlan["status"],
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: new Date(String(row.created_at)).toISOString(),
    scheduledJobs: jobs,
  };
}

// --- Certificates ---

function rowToCertificate(row: Record<string, unknown>): Certificate {
  return {
    id: String(row.id),
    certificateNumber: String(row.certificate_number),
    jobId: String(row.job_id),
    planId: String(row.plan_id),
    moduleId: row.module_id as Certificate["moduleId"],
    typeId: row.type_id as Certificate["typeId"],
    status: row.status as Certificate["status"],
    payload: (row.payload as Record<string, unknown>) ?? {},
    pdfUrl: row.pdf_url ? String(row.pdf_url) : undefined,
    issuedAt: ts(row.issued_at as string),
    clientSignatoryName: row.client_signatory_name
      ? String(row.client_signatory_name)
      : undefined,
    clientSignatureUrl: row.client_signature_url
      ? String(row.client_signature_url)
      : undefined,
    engineerSignatoryName: row.engineer_signatory_name
      ? String(row.engineer_signatory_name)
      : undefined,
    engineerSignatureUrl: row.engineer_signature_url
      ? String(row.engineer_signature_url)
      : undefined,
    voidReason: row.void_reason ? String(row.void_reason) : undefined,
  };
}

async function loadSequences(): Promise<{
  quoteSequence: number;
  planSequence: number;
  certificateSequence: number;
}> {
  const sql = getSql();
  const rows = await sql`select key, value from tyzen_sequences`;
  const map = Object.fromEntries(
    (rows as { key: string; value: number }[]).map((r) => [r.key, r.value])
  );
  return {
    quoteSequence: map.quote ?? 1,
    planSequence: map.plan ?? 1,
    certificateSequence: map.certificate ?? 1,
  };
}

async function loadSettings(): Promise<AppSettings> {
  const sql = getSql();
  const rows = await sql`
    select payload from tyzen_settings where id = ${SETTINGS_ID} limit 1
  `;
  const row = rows[0] as { payload?: AppSettings } | undefined;
  if (!row?.payload) return DEFAULT_STORE.settings;
  return { ...DEFAULT_STORE.settings, ...row.payload };
}

export async function loadStoreFromDb(): Promise<TyzenStore> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database not configured");
  }

  const sql = getSql();
  await ensureTyzenSchema();

  const [settings, sequences, siteRows, quoteRows, planRows, jobRows, certRows] =
    await Promise.all([
      loadSettings(),
      loadSequences(),
      sql`select * from sites order by created_at asc`,
      sql`select * from quotes order by created_at desc`,
      sql`select * from work_plans order by created_at desc`,
      sql`select * from jobs order by created_at asc`,
      sql`select * from certificates order by created_at asc`,
    ]);

  const sites = (siteRows as Record<string, unknown>[]).map(rowToSite);
  const quotes = (quoteRows as Record<string, unknown>[]).map(rowToQuote);
  const jobsByPlan = new Map<string, PlannedJob[]>();

  for (const row of jobRows as Record<string, unknown>[]) {
    const job = rowToJob(row);
    const list = jobsByPlan.get(job.planId) ?? [];
    list.push(job);
    jobsByPlan.set(job.planId, list);
  }

  const plans = (planRows as Record<string, unknown>[]).map((row) =>
    rowToPlan(row, jobsByPlan.get(String(row.id)) ?? [])
  );

  const certificates = (certRows as Record<string, unknown>[]).map(rowToCertificate);

  const store: TyzenStore = {
    settings,
    sites,
    quotes,
    plans,
    certificates,
    ...sequences,
  };

  return migrateStore(store);
}

async function migrateLegacyBlobIfNeeded(): Promise<boolean> {
  const sql = getSql();

  const siteCount = await sql`select count(*)::int as c from sites`;
  const hasSites = (siteCount[0] as { c: number }).c > 0;

  const quoteCount = await sql`select count(*)::int as c from quotes`;
  const hasQuotes = (quoteCount[0] as { c: number }).c > 0;

  if (hasSites || hasQuotes) return false;

  try {
    const blobRows = await sql`
      select payload from tyzen_app_state where id = 'default' limit 1
    `;
    const row = blobRows[0] as { payload?: Partial<TyzenStore> } | undefined;
    if (!row?.payload || !storeHasUserData(row.payload as TyzenStore)) {
      return false;
    }

    const migrated = migrateStore(row.payload);
    await saveStoreToDb({
      ...DEFAULT_STORE,
      ...migrated,
      settings: { ...DEFAULT_STORE.settings, ...migrated.settings },
      certificates: migrated.certificates ?? [],
      certificateSequence: migrated.certificateSequence ?? 1,
    });
    return true;
  } catch {
    return false;
  }
}

function storeHasUserData(store: TyzenStore): boolean {
  return (
    store.quotes.length > 0 ||
    store.plans.length > 0 ||
    store.sites.length > 1 ||
    store.certificates.length > 0
  );
}

export async function loadAppStateFromDb(): Promise<TyzenStore | null> {
  if (!isDatabaseConfigured()) return null;

  await migrateLegacyBlobIfNeeded();
  const store = await loadStoreFromDb();

  if (
    store.sites.length === 0 &&
    store.quotes.length === 0 &&
    store.plans.length === 0
  ) {
    return {
      ...DEFAULT_STORE,
      settings: store.settings,
      quoteSequence: store.quoteSequence,
      planSequence: store.planSequence,
      certificateSequence: store.certificateSequence,
    };
  }

  return store;
}

export async function saveStoreToDb(store: TyzenStore): Promise<void> {
  if (!isDatabaseConfigured()) return;

  const sql = getSql();
  await ensureTyzenSchema();

  await sql`
    insert into tyzen_settings (id, payload, updated_at)
    values (${SETTINGS_ID}, ${JSON.stringify(store.settings)}::jsonb, now())
    on conflict (id) do update set payload = excluded.payload, updated_at = now()
  `;

  for (const [key, value] of [
    ["quote", store.quoteSequence],
    ["plan", store.planSequence],
    ["certificate", store.certificateSequence],
  ] as const) {
    await sql`
      insert into tyzen_sequences (key, value)
      values (${key}, ${value})
      on conflict (key) do update set value = excluded.value
    `;
  }

  await sql`delete from certificates`;
  await sql`delete from jobs`;
  await sql`delete from work_plans`;
  await sql`delete from quotes`;
  await sql`delete from sites`;

  for (const site of store.sites) {
    await sql`
      insert into sites (
        id, name, client_name, address_line1, address_line2, city, county,
        postcode, country, contact_name, contact_phone, contact_email,
        access_notes, schematic_url, updated_at
      ) values (
        ${site.id}, ${site.name}, ${site.clientName}, ${site.addressLine1},
        ${site.addressLine2 ?? null}, ${site.city}, ${site.county ?? null},
        ${site.postcode}, ${site.country}, ${site.contactName ?? null},
        ${site.contactPhone ?? null}, ${site.contactEmail ?? null},
        ${site.accessNotes ?? null}, ${site.schematicUrl ?? null}, now()
      )
    `;
  }

  for (const quote of store.quotes) {
    await sql`
      insert into quotes (
        id, quote_number, site_id, status, sections,
        subtotal_ex_vat, vat_amount, total_inc_vat, validity_days, valid_until,
        terms_and_conditions, client_notes, internal_notes, plan_id,
        sent_at, accepted_at, rejected_at, planning_at, invoiced_at, cancelled_at,
        created_at, updated_at
      ) values (
        ${quote.id}, ${quote.quoteNumber}, ${quote.siteId}, ${quote.status},
        ${JSON.stringify(quote.sections)}::jsonb,
        ${quote.subtotalExVat}, ${quote.vatAmount}, ${quote.totalIncVat},
        ${quote.validityDays}, ${quote.validUntil},
        ${quote.termsAndConditions ?? null}, ${quote.clientNotes ?? null},
        ${quote.internalNotes ?? null}, ${quote.planId ?? null},
        ${quote.sentAt ?? null}, ${quote.acceptedAt ?? null},
        ${quote.rejectedAt ?? null}, ${quote.planningAt ?? null},
        ${quote.invoicedAt ?? null}, ${quote.cancelledAt ?? null},
        ${quote.createdAt}, now()
      )
    `;
  }

  for (const plan of store.plans) {
    await sql`
      insert into work_plans (
        id, plan_number, quote_id, site_id, status, notes, created_at, updated_at
      ) values (
        ${plan.id}, ${plan.planNumber}, ${plan.quoteId}, ${plan.siteId},
        ${plan.status}, ${plan.notes ?? null}, ${plan.createdAt}, now()
      )
    `;

    for (const job of plan.scheduledJobs) {
      await sql`
        insert into jobs (
          id, plan_id, quote_section_module_id, status, scheduled_date,
          scheduled_start_time, estimated_duration_minutes, assigned_to,
          access_requirements, rams_document_url, quoted_line_item_ids,
          required_certificate_types, field_data, wizard_step, completed_at, updated_at
        ) values (
          ${job.id}, ${plan.id}, ${job.quoteSectionModuleId}, ${job.status},
          ${job.scheduledDate ?? null}, ${job.scheduledStartTime ?? null},
          ${job.estimatedDurationMinutes ?? null}, ${job.assignedTo ?? null},
          ${job.accessRequirements ?? null}, ${job.ramsDocumentUrl ?? null},
          ${JSON.stringify(job.quotedLineItemIds)}::jsonb,
          ${JSON.stringify(job.requiredCertificateTypes)}::jsonb,
          ${JSON.stringify(job.fieldData ?? {})}::jsonb,
          ${job.wizardStep ?? null}, ${job.completedAt ?? null}, now()
        )
      `;
    }
  }

  for (const cert of store.certificates) {
    await sql`
      insert into certificates (
        id, certificate_number, job_id, plan_id, module_id, type_id, status,
        payload, pdf_url, issued_at, client_signatory_name, client_signature_url,
        engineer_signatory_name, engineer_signature_url, void_reason
      ) values (
        ${cert.id}, ${cert.certificateNumber}, ${cert.jobId}, ${cert.planId},
        ${cert.moduleId}, ${cert.typeId}, ${cert.status},
        ${JSON.stringify(cert.payload)}::jsonb, ${cert.pdfUrl ?? null},
        ${cert.issuedAt ?? null}, ${cert.clientSignatoryName ?? null},
        ${cert.clientSignatureUrl ?? null}, ${cert.engineerSignatoryName ?? null},
        ${cert.engineerSignatureUrl ?? null}, ${cert.voidReason ?? null}
      )
    `;
  }
}
