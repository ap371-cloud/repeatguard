import { createHash } from 'node:crypto'
import pg from 'pg'

const { Pool } = pg
const MAX_BATCH = 500
const MAX_TEXT = 5000
let pool

function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured')
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 1,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
    })
  }
  return pool
}

function send(res, status, body) {
  return res.status(status).json(body)
}

function hashRecords(rows) {
  const payload = rows
    .map((row) => `${row.id}|${row.date}|${row.text}|${row.citizen_hash ?? ''}`)
    .sort()
    .join('\n')
  return createHash('sha256').update(payload).digest('hex')
}

const GRIEVANCE_COLUMNS = `
  id, date::text as date, text, ward, dept, asset, citizen_hash,
  status, resolution, verified, verification_hash
`

function bodyOf(req) {
  if (!req.body) return {}
  return typeof req.body === 'string' ? JSON.parse(req.body) : req.body
}

function validString(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max
}

function validateRow(row) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return 'Each grievance must be an object'
  if (!validString(row.id, 120)) return 'Grievance id is required (max 120 characters)'
  if (!validString(row.date, 10) || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) || Number.isNaN(Date.parse(row.date))) return 'Date must use YYYY-MM-DD'
  if (!validString(row.text, MAX_TEXT)) return `Complaint text is required (max ${MAX_TEXT} characters)`
  if (!validString(row.ward, 120) || !validString(row.dept, 80)) return 'Ward and department are required'
  for (const field of ['asset', 'citizen_hash', 'status', 'resolution']) {
    if (row[field] != null && (typeof row[field] !== 'string' || row[field].length > 500)) return `Invalid ${field}`
  }
  return null
}

async function upsertRows(client, rows) {
  for (const row of rows) {
    await client.query(
      `insert into public.grievances
         (id, date, text, ward, dept, asset, citizen_hash, status, resolution, verified, verification_hash)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       on conflict (id) do update set
         date = excluded.date, text = excluded.text, ward = excluded.ward,
         dept = excluded.dept, asset = excluded.asset, citizen_hash = excluded.citizen_hash,
         status = excluded.status, resolution = excluded.resolution,
         verified = excluded.verified, verification_hash = excluded.verification_hash`,
      [
        row.id, row.date, row.text.trim(), row.ward.trim(), row.dept.trim(),
        row.asset ?? null, row.citizen_hash ?? null, row.status ?? 'Open',
        row.resolution ?? '', Boolean(row.verified), row.verification_hash ?? null,
      ],
    )
  }
}

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST')
    return send(res, 405, { error: 'Method not allowed' })
  }

  if (req.method === 'POST' && Number(req.headers['content-length'] ?? 0) > 1_000_000) {
    return send(res, 413, { error: 'Request body is too large' })
  }

  let body
  try {
    body = bodyOf(req)
  } catch {
    return send(res, 400, { error: 'Invalid JSON body' })
  }

  const action = req.method === 'GET' ? req.query?.action : body.action
  const readActions = ['bootstrap', 'audit', 'fingerprint']
  const writeActions = ['save', 'replace', 'audit', 'verify']
  if (req.method === 'GET' && !readActions.includes(action)) return send(res, 400, { error: 'Unknown read action' })
  if (req.method === 'POST' && !writeActions.includes(action)) return send(res, 400, { error: 'Unknown write action' })

  let client
  try {
    client = await getPool().connect()

    if (req.method === 'GET' && action === 'bootstrap') {
      const { rows } = await client.query(`select ${GRIEVANCE_COLUMNS} from public.grievances order by date desc limit 5000`)
      return send(res, 200, rows)
    }

    if (req.method === 'GET' && action === 'audit') {
      const { rows } = await client.query(
        `select id, event, ref_id, detail, hash, actor, created_at::text as created_at
         from public.audit_log order by created_at desc limit 100`,
      )
      return send(res, 200, rows)
    }

    if (req.method === 'GET' && action === 'fingerprint') {
      const { rows } = await client.query(`select ${GRIEVANCE_COLUMNS} from public.grievances`)
      return send(res, 200, { hash: hashRecords(rows) })
    }

    if (action === 'save') {
      const error = validateRow(body.row)
      if (error) return send(res, 400, { error })
      await upsertRows(client, [body.row])
      const { rows } = await client.query(`select ${GRIEVANCE_COLUMNS} from public.grievances where id = $1`, [body.row.id])
      return send(res, 200, rows[0])
    }

    if (action === 'replace') {
      if (!Array.isArray(body.rows) || body.rows.length > MAX_BATCH) {
        return send(res, 400, { error: `rows must be an array of at most ${MAX_BATCH} records` })
      }
      const invalid = body.rows.map(validateRow).find(Boolean)
      if (invalid) return send(res, 400, { error: invalid })
      await client.query('begin')
      try {
        await upsertRows(client, body.rows)
        await client.query('commit')
      } catch (error) {
        await client.query('rollback')
        throw error
      }
      return send(res, 200, { count: body.rows.length, mode: 'upsert' })
    }

    if (action === 'audit') {
      const entry = body.entry && typeof body.entry === 'object' ? body.entry : body
      if (!validString(entry.event, 80)) return send(res, 400, { error: 'Audit event is required' })
      if (entry.ref_id != null && (typeof entry.ref_id !== 'string' || entry.ref_id.length > 120)) return send(res, 400, { error: 'Invalid audit ref_id' })
      if (entry.detail != null && (typeof entry.detail !== 'string' || entry.detail.length > 1000)) return send(res, 400, { error: 'Invalid audit detail' })
      const { rows } = await client.query(
        `insert into public.audit_log (event, ref_id, detail, hash, actor)
         values ($1,$2,$3,$4,'server')
         returning id, event, ref_id, detail, hash, actor, created_at::text as created_at`,
        [entry.event, entry.ref_id ?? null, entry.detail ?? null, entry.hash ?? null],
      )
      return send(res, 201, rows[0])
    }

    if (action === 'verify') {
      if (!validString(body.id, 120)) return send(res, 400, { error: 'A valid grievance id is required' })
      await client.query('begin')
      try {
        const { rows: found } = await client.query(`select ${GRIEVANCE_COLUMNS} from public.grievances where id = $1 for update`, [body.id])
        if (!found.length) {
          await client.query('rollback')
          return send(res, 404, { error: 'Record not found' })
        }
        const hash = hashRecords(found)
        const { rows: updated } = await client.query(
          `update public.grievances set verified = true, verification_hash = $2
           where id = $1 returning ${GRIEVANCE_COLUMNS}`,
          [body.id, hash],
        )
        const { rows: auditRows } = await client.query(
          `insert into public.audit_log (event, ref_id, detail, hash, actor)
           values ('verify', $1, $2, $3, 'server')
           returning id, event, ref_id, detail, hash, actor, created_at::text as created_at`,
          [body.id, `Verified ${updated[0].dept} filing from ${updated[0].ward}`, hash],
        )
        await client.query('commit')
        return send(res, 200, { row: updated[0], audit: auditRows[0] })
      } catch (error) {
        await client.query('rollback')
        throw error
      }
    }

    return send(res, 400, { error: 'Unsupported action' })
  } catch (error) {
    console.error('db api error', error)
    return send(res, 500, { error: 'Database request failed' })
  } finally {
    client?.release()
  }
}
