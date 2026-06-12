-- Tyzen: flexible quote → plan → certificate workflow (UK operations)

-- Service modules (seed data)
create table service_modules (
  id text primary key,
  name text not null,
  config jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Global company settings
create table settings (
  id uuid primary key default gen_random_uuid(),
  company_details jsonb not null default '{}',
  default_hourly_rate numeric(10,2) not null default 0,
  vat_rate_percent numeric(5,2) not null default 20,
  quote_validity_days int not null default 30,
  currency text not null default 'GBP',
  updated_at timestamptz not null default now()
);

-- Per-module settings (thresholds, certificate templates, UK disclaimer overrides)
create table module_settings (
  id uuid primary key default gen_random_uuid(),
  module_id text not null references service_modules(id),
  config jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  unique (module_id)
);

create table sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_name text not null,
  address jsonb not null,
  contact jsonb default '{}',
  access_notes text,
  schematic_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Module-specific assets (tanks, dampers, reading points, traps)
create table site_assets (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  module_id text not null references service_modules(id),
  label text not null,
  data jsonb not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Quotes: multi-module sections stored as JSON for flexibility
create table quotes (
  id uuid primary key default gen_random_uuid(),
  quote_number text not null unique,
  site_id uuid not null references sites(id),
  status text not null default 'draft'
    check (status in ('draft','sent','accepted','rejected','planning','invoiced','cancelled')),
  sections jsonb not null default '[]',
  subtotal_ex_vat numeric(12,2) not null default 0,
  vat_amount numeric(12,2) not null default 0,
  total_inc_vat numeric(12,2) not null default 0,
  validity_days int not null default 30,
  valid_until date,
  terms_and_conditions text,
  client_notes text,
  internal_notes text,
  sent_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Work plans: created when quote is converted
create table work_plans (
  id uuid primary key default gen_random_uuid(),
  plan_number text not null unique,
  quote_id uuid not null references quotes(id),
  site_id uuid not null references sites(id),
  status text not null default 'draft'
    check (status in ('draft','scheduled','in_progress','completed','cancelled')),
  scheduled_jobs jsonb not null default '[]',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Jobs: denormalised from plan for querying; links to module
create table jobs (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references work_plans(id) on delete cascade,
  quote_id uuid references quotes(id),
  site_id uuid not null references sites(id),
  module_id text not null references service_modules(id),
  status text not null default 'planned'
    check (status in ('planned','scheduled','in_progress','awaiting_sign_off','completed','cancelled')),
  scheduled_date date,
  scheduled_start_time time,
  estimated_duration_minutes int,
  quoted_line_item_ids jsonb default '[]',
  field_data jsonb not null default '{}',
  work_completed text,
  access_requirements text,
  rams_document_url text,
  required_certificate_types jsonb not null default '[]',
  signed_at timestamptz,
  client_signature_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table job_photos (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  photo_type text not null
    check (photo_type in ('pre','post','issue','recommendation','schematic','other')),
  storage_path text not null,
  metadata jsonb default '{}',
  created_at timestamptz not null default now()
);

create table job_records (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  record_type text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Certificates: one or more per job depending on module
create table certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_number text not null unique,
  job_id uuid not null references jobs(id) on delete cascade,
  plan_id uuid not null references work_plans(id),
  module_id text not null references service_modules(id),
  type_id text not null,
  status text not null default 'pending'
    check (status in ('pending','ready','issued','void')),
  payload jsonb not null default '{}',
  pdf_storage_path text,
  uk_standards_cited text,
  disclaimer text,
  issued_at timestamptz,
  client_signatory_name text,
  client_signature_url text,
  engineer_signatory_name text,
  engineer_signature_url text,
  void_reason text,
  created_at timestamptz not null default now()
);

-- Certificate number sequence per module per year
create table certificate_sequences (
  module_id text not null references service_modules(id),
  year int not null,
  last_sequence int not null default 0,
  primary key (module_id, year)
);

insert into service_modules (id, name) values
  ('kitchen-extract', 'Kitchen Extract'),
  ('tank-clean', 'Tank Clean'),
  ('duct-grease-trap', 'Duct / Grease Trap'),
  ('fire-dampers', 'Fire Dampers');

create index idx_quotes_site on quotes(site_id);
create index idx_quotes_status on quotes(status);
create index idx_jobs_plan on jobs(plan_id);
create index idx_jobs_scheduled on jobs(scheduled_date);
create index idx_jobs_module on jobs(module_id);
create index idx_certificates_job on certificates(job_id);
