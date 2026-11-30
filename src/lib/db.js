import { createClient } from '@supabase/supabase-js'
import { syntheticComplaints } from '../data/sampleData.js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && publishableKey
  ? createClient(url, publishableKey, { auth: { persistSession: false } })
  : null

export const dbMode = supabase ? 'supabase' : 'local'

const COMPLAINTS_KEY = 'repeatguard:v1'
const AUDIT_KEY = 'repeatguard:audit:v1'

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) return fallback
    throw error
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    if (!(error instanceof DOMException)) throw error
  }
}

function readComplaintsLocal() {
  const value = readLocal(COMPLAINTS_KEY, null)
  if (Array.isArray(value)) return value
  if (Array.isArray(value?.complaints)) return value.complaints
  return syntheticComplaints
}

function mapRow(row) {
  return {
    id: row.id,
    date: row.date,
    text: row.text,
    ward: row.ward,
    dept: row.dept,
    asset: row.asset ?? null,
    citizen_hash: row.citizen_hash ?? null,
    status: row.status ?? 'Open',
    resolution: row.resolution ?? '',
    verified: Boolean(row.verified),
    verification_hash: row.verification_hash ?? null,
  }
}

export async function hashRecords(rows) {
  const payload = rows
    .map((row) => `${row.id}|${row.date}|${row.text}|${row.citizen_hash ?? ''}`)
    .sort()
    .join('\n')
  const bytes = new TextEncoder().encode(payload)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function loadComplaints() {
  if (!supabase) return readComplaintsLocal()

  const { data, error } = await supabase
    .from('grievances')
    .select('*')
    .order('date', { ascending: false })

  if (error) throw error
  if (data?.length) return data.map(mapRow)

  const { error: seedError } = await supabase.from('grievances').upsert(
    syntheticComplaints.map((row) => ({ ...row, verified: false })),
    { onConflict: 'id' },
  )
  if (seedError) throw seedError
  return syntheticComplaints.map(mapRow)
}

export async function saveComplaint(row) {
  const current = readComplaintsLocal()
  const next = current.some((item) => item.id === row.id)
    ? current.map((item) => (item.id === row.id ? row : item))
    : [...current, row]
  writeLocal(COMPLAINTS_KEY, next)

  if (!supabase) return
  const { error } = await supabase.from('grievances').upsert({ ...row, verified: Boolean(row.verified) }, { onConflict: 'id' })
  if (error) throw error
}

export async function replaceComplaints(rows) {
  writeLocal(COMPLAINTS_KEY, rows)
  if (!supabase) return
  const { error: clearError } = await supabase.from('grievances').delete().neq('id', '')
  if (clearError) throw clearError
  const { error } = await supabase.from('grievances').upsert(rows, { onConflict: 'id' })
  if (error) throw error
}

export async function resetComplaints() {
  await replaceComplaints(syntheticComplaints)
}

export async function loadAudit() {
  if (!supabase) return readLocal(AUDIT_KEY, [])
  const { data, error } = await supabase
    .from('audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return data ?? []
}

export async function appendAudit(event, refId, detail, hash = null) {
  const entry = {
    event,
    ref_id: refId,
    detail,
    hash,
    actor: 'anon',
    created_at: new Date().toISOString(),
  }

  if (!supabase) {
    writeLocal(AUDIT_KEY, [entry, ...readLocal(AUDIT_KEY, [])].slice(0, 100))
    return entry
  }

  const { data, error } = await supabase.from('audit_log').insert(entry).select().single()
  if (error) throw error
  return data
}

export async function verifyComplaint(id, rows) {
  const row = rows.find((item) => item.id === id)
  if (!row) return null
  const hash = await hashRecords([row])
  const verifiedRow = { ...row, verified: true, verification_hash: hash }
  await saveComplaint(verifiedRow)
  await appendAudit('verify', id, `Verified ${row.dept} filing from ${row.ward}`, hash)
  return verifiedRow
}

export async function datasetFingerprint(rows) {
  return hashRecords(rows)
}
