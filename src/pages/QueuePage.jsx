import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Panel } from '../components/ui.jsx'
import ComplaintsTable from '../components/ComplaintsTable.jsx'
import { WARDS } from '../data/sampleData.js'

export default function QueuePage() {
  const { complaints, verifyRecord } = useApp()
  const [ward, setWard] = useState('All')

  return (
    <Panel title="Grievance queue" meta={`${complaints.length} indexed`} action={<Badge tone="neutral">verify before closure</Badge>}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">Ward</span>
        <select value={ward} onChange={(event) => setWard(event.target.value)} className="rounded-md border border-seam bg-shell px-2 py-1.5 text-xs text-ink" aria-label="Filter by ward">
          <option>All</option>
          {WARDS.map((item) => <option key={item}>{item}</option>)}
        </select>
        <span className="tabular ml-auto text-[11px] text-faint">{complaints.filter((item) => item.verified).length} verified</span>
      </div>
      <ComplaintsTable complaints={complaints} wardFilter={ward} onVerify={verifyRecord} />
    </Panel>
  )
}
