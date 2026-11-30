import { DEPTS, DEPT_COLOR } from '../data/sampleData.js'

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'this', 'that', 'have', 'has', 'hai', 'me', 'se', 'ka', 'ki',
  'ke', 'ko', 'in', 'of', 'to', 'a', 'is', 'on', 'at', 'near', 'again', 'pur', 'pura', 'thi',
])

const DAY = 86400000

function normalizeText(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function features(doc) {
  const compact = doc.replace(/\s+/g, '')
  const out = []
  // Character n-grams keep Hinglish spellings and typos close enough to match.
  for (let i = 0; i < compact.length - 2; i += 1) out.push(compact.slice(i, i + 3))
  for (const word of doc.split(' ')) {
    if (word.length > 2 && !STOP_WORDS.has(word)) out.push(`w:${word}`)
  }
  return out
}

function timeValue(date) {
  const value = new Date(date).getTime()
  return Number.isNaN(value) ? 0 : value
}

function daysBetween(a, b) {
  return Math.abs(timeValue(a) - timeValue(b)) / DAY
}

function cosine(a, b) {
  if (!a.norm || !b.norm) return 0
  const [small, big] = a.weights.size <= b.weights.size ? [a.weights, b.weights] : [b.weights, a.weights]
  let dot = 0
  for (const key of small.keys()) {
    const other = big.get(key)
    if (other) dot += small.get(key) * other
  }
  return dot / (a.norm * b.norm)
}

export function buildIndex(complaints) {
  const docs = complaints.map((c) => normalizeText(c.text))
  const documentFrequency = new Map()
  for (const doc of docs) {
    for (const feature of new Set(features(doc))) {
      documentFrequency.set(feature, (documentFrequency.get(feature) ?? 0) + 1)
    }
  }
  const idf = new Map()
  for (const [feature, count] of documentFrequency) {
    idf.set(feature, Math.log((docs.length + 1) / (count + 1)) + 1)
  }
  return {
    idf,
    vectors: complaints.map((complaint) => vectorize(complaint.text, idf)),
  }
}

export function vectorize(text, idf) {
  const weights = new Map()
  for (const feature of features(normalizeText(text))) {
    weights.set(feature, (weights.get(feature) ?? 0) + 1)
  }
  let norm = 0
  for (const [feature, count] of weights) {
    const weight = count * (idf.get(feature) ?? 2)
    weights.set(feature, weight)
    norm += weight * weight
  }
  return { weights, norm: Math.sqrt(norm) }
}

export function markRepeats(complaints, index) {
  const order = complaints
    .map((_, i) => i)
    .sort((a, b) => timeValue(complaints[a].date) - timeValue(complaints[b].date))
  const priorByKey = new Map()
  const repeats = new Set()

  for (const i of order) {
    const complaint = complaints[i]
    if (!complaint.citizen_hash) continue
    const key = `${complaint.citizen_hash}|${complaint.ward}|${complaint.dept}`
    const priors = priorByKey.get(key) ?? []
    const isRepeat = priors.some((j) => {
      const gap = (timeValue(complaint.date) - timeValue(complaints[j].date)) / DAY
      return gap >= 0 && gap <= 30 && cosine(index.vectors[i], index.vectors[j]) > 0.44
    })
    if (isRepeat) repeats.add(i)
    priors.push(i)
    priorByKey.set(key, priors)
  }

  return complaints.map((complaint, i) => ({ ...complaint, is_repeat: repeats.has(i) }))
}

function topicLabel(text) {
  const value = text.toLowerCase()
  if (/transformer|feeder|bijli|power|current|substation/.test(value)) return 'Transformer / feeder outage'
  if (/garbage|kachra|sanitation|pickup|waste|truck/.test(value)) return 'Missed garbage pickup'
  if (/pothole|gaddha|road|rain|drain|barish/.test(value)) return 'Pothole after rain'
  if (/paani|water|pipe|tank|pressure/.test(value)) return 'Water supply interruption'
  if (/mosquito|clinic|spray|smell/.test(value)) return 'Public health nuisance'
  return 'Recurring service gap'
}

function dominant(values) {
  const counts = new Map()
  for (const value of values) {
    if (!value) continue
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

function rootCauseFor(label, asset, ward, repeatCount) {
  if (label === 'Transformer / feeder outage') {
    return `Temporary repair on ${asset ?? 'the feeder'} in ${ward} closed without a preventive inspection`
  }
  if (label === 'Missed garbage pickup') {
    return `${asset ?? 'Pickup route'} has no backup crew, so a single missed shift becomes a recurring pile-up`
  }
  if (label === 'Pothole after rain') {
    return `Rainwater sits at ${asset ?? 'the low point'}; patchwork is laid before drainage is cleared`
  }
  if (label === 'Water supply interruption') {
    return `Supply interruption repeats because ${asset ?? 'the line'} is patched without a pressure check`
  }
  return `Same service gap in ${ward} reopens after ${repeatCount} similar closures`
}

function actionFor(label, asset, ward) {
  if (label === 'Transformer / feeder outage') {
    return `Schedule preventive inspection of ${asset ?? 'feeder'} within 7 days and require a photo proof at closure`
  }
  if (label === 'Missed garbage pickup') {
    return `Assign a backup crew for ${asset ?? 'the route'} and add a second pickup confirmation before closure`
  }
  if (label === 'Pothole after rain') {
    return `Clear ${asset ?? 'the drain'} first, then relayer the patch; add a post-rain verification visit`
  }
  return `Open a 7-day follow-up for ${ward} and add a supervisor sign-off to the closure checklist`
}

export function buildClusters(complaints, index) {
  const parent = complaints.map((_, i) => i)
  const find = (i) => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]]
      i = parent[i]
    }
    return i
  }
  const union = (a, b) => {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA !== rootB) parent[rootB] = rootA
  }

  for (let i = 0; i < complaints.length; i += 1) {
    for (let j = i + 1; j < complaints.length; j += 1) {
      const a = complaints[i]
      const b = complaints[j]
      if (a.ward !== b.ward || a.dept !== b.dept) continue
      if (daysBetween(a.date, b.date) > 150) continue
      if (cosine(index.vectors[i], index.vectors[j]) > 0.5) union(i, j)
    }
  }

  const groups = new Map()
  complaints.forEach((_, i) => {
    const root = find(i)
    if (!groups.has(root)) groups.set(root, [])
    groups.get(root).push(i)
  })

  const rawClusters = []
  for (const [, members] of groups) {
    if (members.length < 3) continue
    const items = members.map((i) => complaints[i])
    const topic = dominant(items.map((c) => topicLabel(c.text)))
    rawClusters.push({
      topic,
      label: topic.replace(' / ', ' · '),
      dept: dominant(items.map((c) => c.dept)),
      ward: dominant(items.map((c) => c.ward)),
      asset: dominant(items.map((c) => c.asset)),
      size: items.length,
      repeatCount: items.filter((c) => c.is_repeat).length,
      memberIds: items.map((c) => c.id),
    })
  }

  const byCause = new Map()
  for (const cluster of rawClusters) {
    const key = `${cluster.dept}|${cluster.ward}|${cluster.asset ?? ''}|${cluster.topic}`
    const existing = byCause.get(key)
    if (!existing) {
      byCause.set(key, { ...cluster, memberIds: [...cluster.memberIds] })
      continue
    }
    existing.size += cluster.size
    existing.repeatCount += cluster.repeatCount
    existing.memberIds.push(...cluster.memberIds)
  }

  const byId = new Map(complaints.map((complaint) => [complaint.id, complaint]))
  return [...byCause.values()]
    .map((cluster) => {
      const items = cluster.memberIds.map((id) => byId.get(id)).filter(Boolean)
      const dated = items.map((c) => c.date).sort()
      return {
        ...cluster,
        size: items.length,
        span: `${dated[0]} → ${dated[dated.length - 1]}`,
        confidence: Math.min(97, 58 + items.length + cluster.repeatCount * 2),
        cause: rootCauseFor(cluster.topic, cluster.asset, cluster.ward, cluster.repeatCount),
        action: actionFor(cluster.topic, cluster.asset, cluster.ward),
        color: DEPT_COLOR[cluster.dept] ?? '#e9c6a2',
        evidence: items
          .slice()
          .sort((a, b) => timeValue(b.date) - timeValue(a.date))
          .slice(0, 5)
          .map((c) => ({ id: c.id, date: c.date, text: c.text, is_repeat: c.is_repeat })),
      }
    })
    .filter((cluster) => cluster.size >= 5)
    .sort((a, b) => b.repeatCount - a.repeatCount || b.size - a.size)
    .map((cluster, i) => ({ ...cluster, id: `RC-${i + 1}` }))
}

export function scoreComplaint(input, complaints, index, clusters) {
  const vector = vectorize(input.text, index.idf)
  const referenceDate = complaints.reduce(
    (latest, c) => (timeValue(c.date) > timeValue(latest) ? c.date : latest),
    complaints[0]?.date ?? new Date().toISOString().slice(0, 10),
  )
  const candidates = []
  complaints.forEach((complaint, i) => {
    if (input.ward && complaint.ward !== input.ward) return
    if (input.dept && complaint.dept !== input.dept) return
    candidates.push({ complaint, similarity: cosine(vector, index.vectors[i]) })
  })
  candidates.sort((a, b) => b.similarity - a.similarity)
  const top = candidates.slice(0, 5)
  const best = top[0]?.similarity ?? 0
  const sameCitizen = top.find(
    (item) =>
      input.citizen_hash &&
      item.complaint.citizen_hash === input.citizen_hash &&
      daysBetween(item.complaint.date, referenceDate) <= 30,
  )
  const assetToken = input.text.toLowerCase()
  const sameAsset = top.find((item) => {
    const token = item.complaint.asset?.split(' ').pop()?.toLowerCase()
    return token && token.length > 2 && assetToken.includes(token)
  })
  const recentCount = top.filter((item) => daysBetween(item.complaint.date, referenceDate) <= 30).length
  const score = Math.max(
    4,
    Math.min(98, Math.round(best * 40 + (sameCitizen ? 26 : 0) + (sameAsset ? 12 : 0) + Math.min(recentCount, 3) * 6)),
  )
  const matchedCluster = score >= 45 ? clusters.find((cluster) => cluster.memberIds.includes(top[0]?.complaint.id)) : null

  const reasons = []
  if (top[0]) reasons.push(`${Math.round(best * 100)}% text match with ${top[0].complaint.id}`)
  if (sameCitizen) reasons.push('Same hashed citizen filed within 30 days')
  if (sameAsset) reasons.push(`Same asset: ${sameAsset.complaint.asset}`)
  if (recentCount > 1) reasons.push(`${recentCount} similar complaints in the last 30 days`)

  return {
    score,
    band: score >= 75 ? 'Critical' : score >= 45 ? 'Elevated' : 'Low',
    reasons,
    matchedClusterId: matchedCluster?.id ?? null,
    evidence: top.slice(0, 3).map((item) => ({
      id: item.complaint.id,
      date: item.complaint.date,
      ward: item.complaint.ward,
      text: item.complaint.text,
      similarity: Math.round(item.similarity * 100),
    })),
  }
}

export function projectOutcome(flagged, clusters, acceptedIds) {
  const baselineRepeats = flagged.filter((c) => c.is_repeat).length
  const saved = acceptedIds.reduce((total, id) => {
    const cluster = clusters.find((c) => c.id === id)
    return total + (cluster ? Math.round(cluster.repeatCount * 0.42) : 0)
  }, 0)
  const projectedRepeats = Math.max(0, baselineRepeats - saved)
  const total = flagged.length || 1
  return {
    baselineRepeats,
    projectedRepeats,
    saved,
    baselineRate: baselineRepeats / total,
    projectedRate: projectedRepeats / total,
  }
}

export function toISODate(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10)
}

export function normalizeUpload(rows) {
  return rows
    .map((row, i) => {
      const deptInput = String(row.dept ?? row.department ?? '').toLowerCase()
      const dept = DEPTS.find((name) => name.toLowerCase() === deptInput) ?? 'Water'
      const text = String(row.text ?? row.description ?? row.complaint ?? row.grievance ?? '').trim()
      return {
        id: String(row.id ?? row.grievance_id ?? `UP-${1000 + i}`),
        date: toISODate(row.date ?? row.created_at),
        text,
        ward: String(row.ward ?? row.location ?? 'Ward 1'),
        dept,
        asset: row.asset ? String(row.asset) : null,
        citizen_hash: String(row.citizen_hash ?? row.citizen ?? `upload_${i}`),
        status: String(row.status ?? 'Open'),
        resolution: String(row.resolution ?? ''),
      }
    })
    .filter((row) => row.text)
}
