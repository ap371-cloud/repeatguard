import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Search, ShieldCheck } from 'lucide-react'
import { DEPTS, WARDS } from '../data/sampleData.js'
import { Badge, Button, inputClass } from './ui.jsx'

export default function ComplaintsTable({ complaints, wardFilter, onVerify }) {
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState('All')
  const [sortDesc, setSortDesc] = useState(true)
  const [limit, setLimit] = useState(12)

  const rows = useMemo(() => {
    const value = query.toLowerCase()
    return complaints
      .filter((complaint) => (dept === 'All' || complaint.dept === dept) && (wardFilter === 'All' || complaint.ward === wardFilter))
      .filter((complaint) => !value || `${complaint.id} ${complaint.text} ${complaint.asset ?? ''}`.toLowerCase().includes(value))
      .sort((a, b) => (sortDesc ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  }, [complaints, dept, query, sortDesc, wardFilter])

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={`${inputClass} pl-9`}
            placeholder="Search ID, text, or asset"
            aria-label="Search complaints"
          />
        </div>
        <select value={dept} onChange={(event) => setDept(event.target.value)} className={`${inputClass} w-auto`} aria-label="Filter by department">
          <option>All</option>
          {DEPTS.map((item) => <option key={item}>{item}</option>)}
        </select>
        <Button size="sm" variant="ghost" onClick={() => setSortDesc((current) => !current)}>
          Date {sortDesc ? <ArrowDown size={13} aria-hidden="true" /> : <ArrowUp size={13} aria-hidden="true" />}
        </Button>
        <span className="tabular text-[11px] text-faint">{rows.length} rows</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-seam">
        <table className="w-full min-w-[860px] text-left text-xs">
          <thead className="bg-shell/70 text-[11px] text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">ID</th>
              <th className="px-3 py-2 font-medium">Date</th>
              <th className="px-3 py-2 font-medium">Ward</th>
              <th className="px-3 py-2 font-medium">Dept</th>
              <th className="px-3 py-2 font-medium">Complaint</th>
              <th className="px-3 py-2 font-medium">Asset</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Flag</th>
              <th className="px-3 py-2 font-medium">Verify</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((complaint) => (
              <tr key={complaint.id} className="border-t border-seam transition-colors duration-150 hover:bg-panel-2/60">
                <td className="tabular px-3 py-2 text-ink">{complaint.id}</td>
                <td className="tabular px-3 py-2 text-muted">{complaint.date}</td>
                <td className="px-3 py-2 text-muted">{complaint.ward}</td>
                <td className="px-3 py-2 text-muted">{complaint.dept}</td>
                <td className="max-w-[320px] truncate px-3 py-2 text-ink">{complaint.text}</td>
                <td className="tabular px-3 py-2 text-faint">{complaint.asset ?? '—'}</td>
                <td className="px-3 py-2 text-muted">{complaint.status}</td>
                <td className="px-3 py-2">{complaint.is_repeat ? <Badge tone="critical">repeat</Badge> : <span className="text-faint">—</span>}</td>
                <td className="px-3 py-2">
                  {complaint.verified ? (
                    <Badge tone="low">verified</Badge>
                  ) : onVerify ? (
                    <button type="button" onClick={() => onVerify(complaint.id)} className="inline-flex items-center gap-1 rounded border border-seam px-2 py-1 text-[11px] text-muted hover:border-power hover:text-ink" aria-label={`Verify ${complaint.id}`}>
                      <ShieldCheck size={12} aria-hidden="true" /> Verify
                    </button>
                  ) : (
                    <span className="text-faint">—</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={9} className="px-3 py-8 text-center text-xs text-muted">No complaints match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {limit < rows.length && (
        <Button size="sm" variant="ghost" className="mt-3" onClick={() => setLimit((current) => current + 20)}>
          Show 20 more
        </Button>
      )}
      <p className="sr-only">Wards available: {WARDS.join(', ')}</p>
    </div>
  )
}
