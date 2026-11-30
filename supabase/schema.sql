-- Server-side Postgres access only. Do not grant browser roles direct table access.
-- The Vercel API connects with the server-side DATABASE_URL; keep it out of VITE_* variables.

create table if not exists public.grievances (
  id text primary key,
  date date not null,
  text text not null,
  ward text not null,
  dept text not null,
  asset text,
  citizen_hash text,
  status text default 'Open',
  resolution text default '',
  verified boolean default false,
  verification_hash text,
  created_at timestamptz default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  event text not null,
  ref_id text,
  detail text,
  hash text,
  actor text default 'server',
  created_at timestamptz default now()
);

alter table public.grievances enable row level security;
alter table public.audit_log enable row level security;

revoke all on public.grievances from anon, authenticated, public;
revoke all on public.audit_log from anon, authenticated, public;
