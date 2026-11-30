import { syntheticComplaints } from '../data/sampleData.js'

const API_ENDPOINT = '/api/db'

// Production builds speak only to the server proxy; no browser key exists.
export const dbMode = import.meta.env.PROD ? 'api' : 'local'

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

async function apiRequest(action, payload = null) {
  const isWrite = payload !== null
  const response = await fetch(isWrite ? API_ENDPOINT : `${API_ENDPOINT}?action=${action}`, {
    method: isWrite ? 'POST' : 'GET',
    headers: isWrite ? { 'Content-Type': 'application/json' } : undefined,
    body: isWrite ? JSON.stringify({ action, ...payload }) : undefined,
  })
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`DB API ${response.status}: ${detail.slice(0, 160)}`)
  }
  return response.json()
}

async function apiRequestSafe(action, payload) {
  try {
    return await apiRequest(action, payload)
  } catch {
    return null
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
  if (dbMode !== 'api') return readComplaintsLocal()

  const rows = await apiRequest('bootstrap')
  if (Array.isArray(rows) && rows.length) {
    const mapped = rows.map(mapRow)
    writeLocal(COMPLAINTS_KEY, mapped)
    return mapped
  }

  await replaceComplaints(syntheticComplaints.map((row) => ({ ...row, verified: false })))
  return syntheticComplaints.map(mapRow)
}

export async function saveComplaint(row) {
  const current = readComplaintsLocal()
  const next = current.some((item) => item.id === row.id)
    ? current.map((item) => (item.id === row.id ? row : item))
    : [...current, row]
  writeLocal(COMPLAINTS_KEY, next)

  if (dbMode !== 'api') return
  await apiRequestSafe('save', { row })
}

export async function replaceComplaints(rows) {
  writeLocal(COMPLAINTS_KEY, rows)
  if (dbMode !== 'api') return
  await apiRequestSafe('replace', { rows })
}

export async function resetComplaints() {
  await replaceComplaints(syntheticComplaints)
}

export async function loadAudit() {
  if (dbMode !== 'api') return readLocal(AUDIT_KEY, [])
  const rows = await apiRequest('audit')
  writeLocal(AUDIT_KEY, rows)
  return rows
}

export async function appendAudit(event, refId, detail, hash = null) {
  const entry = {
    event,
    ref_id: refId,
    detail,
    hash,
    actor: dbMode === 'api' ? 'server' : 'anon',
    created_at: new Date().toISOString(),
  }

  writeLocal(AUDIT_KEY, [entry, ...readLocal(AUDIT_KEY, [])].slice(0, 100))

  if (dbMode !== 'api') return entry
  return (await apiRequestSafe('audit', { entry })) ?? entry
}

export async function verifyComplaint(id, rows) {
  const row = rows.find((item) => item.id === id)
  if (!row) return null

  if (dbMode === 'api') {
    const result = await apiRequestSafe('verify', { id })
    if (result?.row) {
      writeLocal(COMPLAINTS_KEY, readComplaintsLocal().map((item) => (
        item.id === id ? mapRow(result.row) : item
      )))
      return mapRow(result.row)
    }
  }

  const hash = await hashRecords([row])
  const verifiedRow = { ...row, verified: true, verification_hash: hash }
  await saveComplaint(verifiedRow)
  await appendAudit('verify', id, `Verified ${row.dept} filing from ${row.ward}`, hash)
  return verifiedRow
}

export async function datasetFingerprint(rows) {
  if (dbMode === 'api') {
    const result = await apiRequest('fingerprint')
    return result.hash
  }
  return hashRecords(rows)
}
