-- Shared app state for Tyzen (syncs desktop + mobile via Neon)
create table if not exists tyzen_app_state (
  id text primary key default 'default',
  payload jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

insert into tyzen_app_state (id, payload)
values ('default', '{}')
on conflict (id) do nothing;
