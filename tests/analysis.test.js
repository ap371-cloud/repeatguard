import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildClusters,
  buildIndex,
  markRepeats,
  normalizeUpload,
  scoreComplaint,
} from '../src/lib/analysis.js'

const base = (overrides = {}) => ({
  id: 'G-1',
  date: '2026-01-01',
  text: 'Street light not working near market road',
  ward: 'Ward 1',
  dept: 'Power',
  asset: 'Pole 12',
  citizen_hash: 'citizen-hash-1',
  status: 'Open',
  ...overrides,
})

test('markRepeats flags a similar filing from the same citizen within 30 days', () => {
  const rows = [
    base(),
    base({ id: 'G-2', date: '2026-01-10', text: 'Street light not working near market road again' }),
  ]
  const flagged = markRepeats(rows, buildIndex(rows))
  assert.equal(flagged[0].is_repeat, false)
  assert.equal(flagged[1].is_repeat, true)
})

test('markRepeats does not flag a similar filing from a different citizen', () => {
  const rows = [
    base(),
    base({ id: 'G-2', date: '2026-01-10', citizen_hash: 'different-citizen' }),
  ]
  const flagged = markRepeats(rows, buildIndex(rows))
  assert.equal(flagged[1].is_repeat, false)
})

test('markRepeats ignores matching filings outside the 30-day window', () => {
  const rows = [
    base(),
    base({ id: 'G-2', date: '2026-03-15' }),
  ]
  const flagged = markRepeats(rows, buildIndex(rows))
  assert.equal(flagged[1].is_repeat, false)
})

test('buildClusters returns a supported recurring cluster for five similar records', () => {
  const rows = Array.from({ length: 5 }, (_, i) => base({
    id: `G-${i + 1}`,
    date: `2026-01-0${i + 1}`,
    citizen_hash: `citizen-${i + 1}`,
  }))
  const index = buildIndex(rows)
  const clusters = buildClusters(markRepeats(rows, index), index)
  assert.equal(clusters.length, 1)
  assert.equal(clusters[0].size, 5)
  assert.equal(clusters[0].memberIds.length, 5)
})

test('scoreComplaint returns a bounded score and evidence for a matching complaint', () => {
  const rows = [base()]
  const index = buildIndex(rows)
  const result = scoreComplaint(
    { text: rows[0].text, ward: rows[0].ward, dept: rows[0].dept, citizen_hash: rows[0].citizen_hash },
    rows,
    index,
    [],
  )
  assert.ok(result.score >= 4 && result.score <= 98)
  assert.equal(result.evidence[0].id, 'G-1')
  assert.ok(['Low', 'Elevated', 'Critical'].includes(result.band))
})

test('normalizeUpload maps supported column aliases and discards blank complaint text', () => {
  const rows = normalizeUpload([
    { grievance_id: 'CSV-1', created_at: '2026-02-03', description: 'Water pipe leaking', location: 'Ward 4', department: 'Water' },
    { id: 'CSV-2', text: '   ', ward: 'Ward 2' },
  ])
  assert.equal(rows.length, 1)
  assert.equal(rows[0].id, 'CSV-1')
  assert.equal(rows[0].date, '2026-02-03')
  assert.equal(rows[0].text, 'Water pipe leaking')
  assert.equal(rows[0].ward, 'Ward 4')
  assert.equal(rows[0].dept, 'Water')
})
