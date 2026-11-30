import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { syntheticComplaints } from '../data/sampleData.js'
import {
  appendAudit,
  datasetFingerprint,
  dbMode,
  loadAudit,
  loadComplaints,
  replaceComplaints,
  resetComplaints,
  saveComplaint,
  verifyComplaint,
} from '../lib/db.js'
import { buildClusters, buildIndex, markRepeats, normalizeUpload, projectOutcome, scoreComplaint } from '../lib/analysis.js'

const ACTIONS_KEY = 'repeatguard:actions:v1'
const AppContext = createContext(null)

function readAccepted() {
  try {
    const raw = localStorage.getItem(ACTIONS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof DOMException) return []
    throw error
  }
}

export function AppProvider({ children }) {
  const [complaints, setComplaints] = useState([])
  const [accepted, setAccepted] = useState(readAccepted)
  const [audit, setAudit] = useState([])
  const [fingerprint, setFingerprint] = useState('')
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState('')

  const index = useMemo(() => buildIndex(complaints), [complaints])
  const flagged = useMemo(() => markRepeats(complaints, index), [complaints, index])
  const clusters = useMemo(() => buildClusters(flagged, index), [flagged, index])
  const outcome = useMemo(() => projectOutcome(flagged, clusters, accepted), [flagged, clusters, accepted])

  useEffect(() => {
    let active = true
    loadComplaints()
      .then((rows) => { if (active) setComplaints(rows) })
      .catch(() => { if (active) { setComplaints(syntheticComplaints); setToast('Could not reach the database; showing local data.') } })
      .finally(() => { if (active) setReady(true) })
    loadAudit().then((rows) => { if (active) setAudit(rows) }).catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(ACTIONS_KEY, JSON.stringify(accepted)) } catch (error) {
      if (!(error instanceof DOMException)) throw error
    }
  }, [accepted])

  useEffect(() => {
    if (!ready) return undefined
    let active = true
    datasetFingerprint(complaints).then((value) => { if (active) setFingerprint(value) }).catch(() => {})
    return () => { active = false }
  }, [complaints, ready])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 3600)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = useCallback((message) => setToast(message), [])

  const checkComplaint = useCallback((input) => (
    scoreComplaint(input, complaints, index, clusters)
  ), [complaints, index, clusters])

  const fileComplaint = useCallback(async (input) => {
    const result = scoreComplaint(input, complaints, index, clusters)
    const nextNumber = complaints.reduce((max, complaint) => {
      const number = Number(complaint.id.replace(/\D/g, ''))
      return Number.isFinite(number) ? Math.max(max, number) : max
    }, 1000) + 1
    const id = `GR-${nextNumber}`
    const row = {
      id,
      date: new Date().toISOString().slice(0, 10),
      text: input.text,
      ward: input.ward,
      dept: input.dept,
      asset: null,
      citizen_hash: input.citizen_hash,
      status: 'Open',
      resolution: '',
      verified: false,
      verification_hash: null,
    }
    await saveComplaint(row)
    setComplaints((current) => [...current, row])
    await appendAudit('intake', id, `Filed in ${input.ward} · ${input.dept}`)
    setAudit((current) => [{ event: 'intake', ref_id: id, detail: `Filed in ${input.ward} · ${input.dept}`, created_at: row.date }, ...current])
    notify(`${id} filed and screened.`)
    return {
      ...result,
      id,
      clusterId: result.matchedClusterId,
      summary: result.reasons[0]
        ? `${result.reasons[0]}. Officer review required before closure.`
        : 'No close prior match; route normally and review at closure.',
    }
  }, [complaints, index, clusters, notify])

  const acceptAction = useCallback(async (clusterId) => {
    if (accepted.includes(clusterId)) return
    setAccepted((current) => [...current, clusterId])
    await appendAudit('action', clusterId, 'Preventive action accepted')
    setAudit((current) => [{ event: 'action', ref_id: clusterId, detail: 'Preventive action accepted', created_at: new Date().toISOString() }, ...current])
    notify(`${clusterId} prevention action accepted.`)
  }, [accepted, notify])

  const undoAction = useCallback((clusterId) => {
    setAccepted((current) => current.filter((id) => id !== clusterId))
    notify(`${clusterId} action undone.`)
  }, [notify])

  const verifyRecord = useCallback(async (id) => {
    const row = await verifyComplaint(id, complaints)
    if (!row) return null
    setComplaints((current) => current.map((item) => (item.id === id ? row : item)))
    setAudit(await loadAudit())
    notify(`${id} verified and hashed.`)
    return row
  }, [complaints, notify])

  const uploadRows = useCallback(async (rows) => {
    const normalized = normalizeUpload(rows).map((row) => ({ ...row, verified: false, verification_hash: null }))
    if (!normalized.length) {
      notify('No usable rows found. Check the text/description column.')
      return 0
    }
    await replaceComplaints(normalized)
    setComplaints(normalized)
    setAccepted([])
    await appendAudit('upload', `${normalized.length} rows`, 'Dataset replaced by CSV upload')
    setAudit(await loadAudit())
    notify(`${normalized.length} complaints loaded.`)
    return normalized.length
  }, [notify])

  const resetDemo = useCallback(async () => {
    await resetComplaints()
    setComplaints(syntheticComplaints)
    setAccepted([])
    await appendAudit('reset', 'dataset', 'Synthetic dataset restored')
    setAudit(await loadAudit())
    notify('Synthetic dataset restored.')
  }, [notify])

  const value = {
    complaints: flagged,
    rawComplaints: complaints,
    clusters,
    accepted,
    outcome,
    audit,
    fingerprint,
    dbMode,
    ready,
    toast,
    notify,
    checkComplaint,
    fileComplaint,
    acceptAction,
    undoAction,
    verifyRecord,
    uploadRows,
    resetDemo,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
