import pg from 'pg'

const client = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL })
await client.connect()

try {
  const tables = await client.query(
    "select tablename from pg_tables where schemaname = 'public' order by tablename",
  )
  const policies = await client.query(
    "select tablename, policyname from pg_policies where schemaname = 'public' order by tablename, policyname",
  )
  console.log(JSON.stringify({
    tables: tables.rows.map((row) => row.tablename),
    policies: policies.rows.map((row) => `${row.tablename}: ${row.policyname}`),
  }, null, 2))
} finally {
  await client.end()
}
