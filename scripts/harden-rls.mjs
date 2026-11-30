import pg from 'pg'

const connectionString = process.env.SUPABASE_DB_URL
if (!connectionString) throw new Error('SUPABASE_DB_URL is not set')

const client = new pg.Client({ connectionString })
await client.connect()

try {
  await client.query(`
    revoke all on table public.grievances from public, anon, authenticated;
    revoke all on table public.audit_log from public, anon, authenticated;
    revoke usage on schema public from anon, authenticated;

    drop policy if exists "anon_read_grievances" on public.grievances;
    drop policy if exists "anon_write_grievances" on public.grievances;
    drop policy if exists "anon_read_audit" on public.audit_log;
    drop policy if exists "anon_insert_audit" on public.audit_log;

    alter table public.grievances enable row level security;
    alter table public.audit_log enable row level security;
  `)
  const policies = await client.query(
    "select tablename, policyname from pg_policies where schemaname = 'public' order by tablename, policyname",
  )
  console.log(`Hardened RLS. Remaining policies: ${policies.rowCount}`)
} finally {
  await client.end()
}
