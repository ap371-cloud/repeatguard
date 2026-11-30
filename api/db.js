import { createHash } from 'node:crypto'
import pg from 'pg'

const { Pool } = pg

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
  res.status(status).json(body)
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

export default async function handler(req, res) {
  const body = bodyOf(req)
  const action = req.method === 'GET' ? req.query.action : body.action

  try {
    const client = await getPool().connect()
    try {
      if (action === 'bootstrap') {
        const { rows } = await client.query(
          `select ${GRIEVANCE_COLUMNS} from public.grievances order by date desc`,
        )
        return send(res, 200, rows)
      }

      if (action === 'audit') {
        const { rows } = await client.query(
          `select id, event, ref_id, detail, hash, actor, created_at::text as created_at
           from public.audit_log order by created_at desc limit 100`,
        )
        return send(res, 200, rows)
      }

      if (action === 'fingerprint') {
        const { rows } = await client.query(`select ${GRIEVANCE_COLUMNS} from public.grievances`)
        return send(res, 200, { hash: hashRecords(rows) })
      }

      if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' })

      if (action === 'save') {
        const row = body.row
        const { rows } = await client.query(
          `insert into public.grievances
             (id, date, text, ward, dept, asset, citizen_hash, status, resolution, verified, verification_hash)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           on conflict (id) do update set
             date = excluded.date, text = excluded.text, ward = excluded.ward,
             dept = excluded.dept, asset = excluded.asset, citizen_hash = excluded.citizen_hash,
             status = excluded.status, resolution = excluded.resolution,
             verified = excluded.verified, verification_hash = excluded.verification_hash
           returning ${GRIEVANCE_COLUMNS}`,
          [
            row.id, row.date, row.text, row.ward, row.dept, row.asset ?? null,
            row.citizen_hash ?? null, row.status ?? 'Open', row.resolution ?? '',
            Boolean(row.verified), row.verification_hash ?? null,
          ],
        )
        return send(res, 200, rows[0])
      }

      if (action === 'replace') {
        const rowsToWrite = body.rows ?? []
        await client.query('begin')
        await client.query('delete from public.grievances')
        for (const row of rowsToWrite) {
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
              row.id, row.date, row.text, row.ward, row.dept, row.asset ?? null,
              row.citizen_hash ?? null, row.status ?? 'Open', row.resolution ?? '',
              Boolean(row.verified), row.verification_hash ?? null,
            ],
          )
        }
        await client.query('commit')
        return send(res, 200, { count: rowsToWrite.length })
      }

      if (action === 'audit') {
        const { rows } = await client.query(
          `insert into public.audit_log (event, ref_id, detail, hash, actor)
           values ($1,$2,$3,$4,$5)
           returning id, event, ref_id, detail, hash, actor, created_at::text as created_at`,
          [body.event, body.ref_id ?? null, body.detail ?? null, body.hash ?? null, 'server'],
        )
        return send(res, 200, rows[0])
      }

      if (action === 'verify') {
        const { rows: found } = await client.query(
          `select ${GRIEVANCE_COLUMNS} from public.grievances where id = $1`,
          [body.id],
        )
        if (!found.length) return send(res, 404, { error: 'Record not found' })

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
        return send(res, 200, { row: updated[0], audit: auditRows[0] })
      }

      return send(res, 400, { error: `Unknown action: ${action ?? 'none'}` })
    } finally {
      client.release()
    }
  } catch (error) {
    console.error('db api error', error)
    return send(res, 500, { error: 'Database request failed' })
  }
}
