import { readFile } from 'node:fs/promises'
import pg from 'pg'

const connectionString = process.env.SUPABASE_DB_URL
if (!connectionString) throw new Error('SUPABASE_DB_URL is not set')

const { Client } = pg
const sql = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8')
const client = new Client({ connectionString })

await client.connect()
try {
  await client.query(sql)
  console.log('Schema applied successfully.')
} finally {
  await client.end()
}
