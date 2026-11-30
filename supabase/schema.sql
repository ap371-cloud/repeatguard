-- Run once in the Supabase SQL editor. The browser uses only the publishable
-- key, so RLS policies here define the real security boundary.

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
  actor text default 'anon',
  created_at timestamptz default now()
);

grant select, insert, update, delete on public.grievances to anon;
grant select, insert on public.audit_log to anon;

alter table public.grievances enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "anon_read_grievances" on public.grievances;
create policy "anon_read_grievances" on public.grievances for select to anon using (true);

drop policy if exists "anon_write_grievances" on public.grievances;
create policy "anon_write_grievances" on public.grievances for all to anon using (true) with check (true);

drop policy if exists "anon_read_audit" on public.audit_log;
create policy "anon_read_audit" on public.audit_log for select to anon using (true);

drop policy if exists "anon_insert_audit" on public.audit_log;
create policy "anon_insert_audit" on public.audit_log for insert to anon with check (true);
