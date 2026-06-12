import { getSql } from "@/lib/db/client";

/** Ensure all Tyzen relational tables exist (idempotent) */
export async function ensureTyzenSchema() {
  const sql = getSql();

  await sql`
    create table if not exists tyzen_settings (
      id text primary key default 'default',
      payload jsonb not null default '{}',
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    create table if not exists tyzen_sequences (
      key text primary key,
      value int not null default 1
    )
  `;

  await sql`
    insert into tyzen_sequences (key, value) values ('quote', 1), ('plan', 1), ('certificate', 1)
    on conflict (key) do nothing
  `;

  await sql`
    create table if not exists sites (
      id text primary key,
      name text not null,
      client_name text not null,
      address_line1 text not null,
      address_line2 text,
      city text not null,
      county text,
      postcode text not null,
      country text not null default 'GB',
      contact_name text,
      contact_phone text,
      contact_email text,
      access_notes text,
      schematic_url text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    create table if not exists quotes (
      id text primary key,
      quote_number text not null unique,
      site_id text not null references sites(id) on delete restrict,
      status text not null,
      sections jsonb not null default '[]',
      subtotal_ex_vat numeric(12,2) not null default 0,
      vat_amount numeric(12,2) not null default 0,
      total_inc_vat numeric(12,2) not null default 0,
      validity_days int not null default 30,
      valid_until text,
      terms_and_conditions text,
      client_notes text,
      internal_notes text,
      plan_id text,
      sent_at timestamptz,
      accepted_at timestamptz,
      rejected_at timestamptz,
      planning_at timestamptz,
      invoiced_at timestamptz,
      cancelled_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    create table if not exists work_plans (
      id text primary key,
      plan_number text not null unique,
      quote_id text not null references quotes(id) on delete cascade,
      site_id text not null references sites(id) on delete restrict,
      status text not null default 'draft',
      notes text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    create table if not exists jobs (
      id text primary key,
      plan_id text not null references work_plans(id) on delete cascade,
      quote_section_module_id text not null,
      status text not null default 'planned',
      scheduled_date date,
      scheduled_start_time text,
      estimated_duration_minutes int,
      assigned_to text,
      access_requirements text,
      rams_document_url text,
      quoted_line_item_ids jsonb not null default '[]',
      required_certificate_types jsonb not null default '[]',
      field_data jsonb not null default '{}',
      wizard_step int,
      completed_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `;

  await sql`
    create table if not exists certificates (
      id text primary key,
      certificate_number text not null unique,
      job_id text not null references jobs(id) on delete cascade,
      plan_id text not null references work_plans(id) on delete cascade,
      module_id text not null,
      type_id text not null,
      status text not null default 'pending',
      payload jsonb not null default '{}',
      pdf_url text,
      issued_at timestamptz,
      client_signatory_name text,
      client_signature_url text,
      engineer_signatory_name text,
      engineer_signature_url text,
      void_reason text,
      created_at timestamptz not null default now()
    )
  `;
}
