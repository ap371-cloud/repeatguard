import { Activity, CheckCircle2, Repeat2 } from 'lucide-react'
import { WARDS } from '../data/sampleData.js'
import { Badge } from './ui.jsx'

function StatRow({ icon, label, value, detail }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-seam py-2.5 last:border-b-0">
      <div className="flex min-w-0 items-center gap-2 text-xs text-muted">
        <span className="text-faint" aria-hidden="true">{icon}</span>
        <span className="truncate">{label}</span>
      </div>
      <div className="text-right">
        <p className="tabular text-sm font-semibold text-ink">{value}</p>
        {detail && <p className="tabular text-[10px] text-faint">{detail}</p>}
      </div>
    </div>
  )
}

export default function ServicePulse({ complaints, clusters, outcome, acceptedCount, wardFilter, onWardSelect }) {
  const wardCounts = WARDS.map((ward) => ({
    ward,
    count: complaints.filter((c) => c.ward === ward).length,
  }))
  const maxCount = Math.max(1, ...wardCounts.map((item) => item.count))
  const recent = complaints.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)

  return (
    <div className="space-y-4">
      <div>
        <StatRow icon={<Activity size={14} />} label="Grievances indexed" value={complaints.length} detail="synthetic dataset" />
        <StatRow icon={<Repeat2 size={14} />} label="Repeat rate now" value={`${(outcome.baselineRate * 100).toFixed(1)}%`} detail={`${outcome.baselineRepeats} repeat filings`} />
        <StatRow
          icon={<CheckCircle2 size={14} />}
          label="Projected after actions"
          value={`${(outcome.projectedRate * 100).toFixed(1)}%`}
          detail={`${outcome.saved} repeats prevented · ${acceptedCount} actions`}
        />
        <StatRow icon={<Activity size={14} />} label="Hot cause lines" value={clusters.filter((c) => c.repeatCount >= 6).length} detail="6+ repeat filings" />
      </div>

      <div className="border-t border-seam pt-4">
        <p className="mb-2 text-xs font-medium text-muted">Ward station load</p>
        <div className="grid grid-cols-4 gap-2">
          {wardCounts.map(({ ward, count }) => {
            const selected = wardFilter === ward
            const strength = count / maxCount
            return (
              <button
                key={ward}
                type="button"
                aria-pressed={selected}
                onClick={() => onWardSelect(selected ? 'All' : ward)}
                className={`rounded-md border px-2 py-2 text-center transition-colors duration-150 ${selected ? 'border-power bg-power/10' : 'border-seam hover:bg-panel-2'}`}
              >
                <span className="mx-auto mb-1 block h-2 w-2 rounded-full" style={{ background: `rgba(246,208,140,${0.35 + strength * 0.65})` }} aria-hidden="true" />
                <span className="tabular block text-[11px] text-ink">{ward.replace('Ward ', 'W')}</span>
                <span className="tabular block text-[10px] text-faint">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-seam pt-4">
        <p className="mb-2 text-xs font-medium text-muted">Latest filings</p>
        <div className="space-y-2">
          {recent.map((complaint) => (
            <div key={complaint.id} className="flex items-center justify-between gap-2 text-[11px]">
              <div className="min-w-0">
                <p className="tabular text-ink">{complaint.id} <span className="text-faint">· {complaint.ward}</span></p>
                <p className="truncate text-muted">{complaint.text}</p>
              </div>
              {complaint.is_repeat && <Badge tone="critical" className="shrink-0">repeat</Badge>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
