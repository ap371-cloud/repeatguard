import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Check, Undo2 } from 'lucide-react'
import { Badge, Button } from './ui.jsx'

const chartData = (outcome) => [
  { name: 'Now', rate: Number((outcome.baselineRate * 100).toFixed(1)), fill: '#ff9e96' },
  { name: 'After', rate: Number((outcome.projectedRate * 100).toFixed(1)), fill: '#f0dfca' },
]

export default function PreventionBoard({ clusters, acceptedIds, outcome, onAccept, onRemove }) {
  const accepted = clusters.filter((cluster) => acceptedIds.includes(cluster.id))
  const pending = clusters.filter((cluster) => !acceptedIds.includes(cluster.id)).slice(0, 6)

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="min-w-0">
        <div className="mb-3 flex items-baseline gap-3">
          <p className="tabular text-3xl font-semibold text-ink">{(outcome.projectedRate * 100).toFixed(1)}%</p>
          <p className="text-xs text-muted">projected repeat rate · {outcome.saved} filings avoided</p>
        </div>
        <div className="h-52 w-full rounded-lg border border-seam bg-shell/50 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData(outcome)} margin={{ top: 12, right: 8, bottom: 4, left: -22 }}>
              <CartesianGrid stroke="#3d2a26" strokeDasharray="3 4" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#d8b8ac', fontSize: 11 }} axisLine={{ stroke: '#3d2a26' }} tickLine={false} />
              <YAxis tick={{ fill: '#a08177', fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip
                cursor={{ fill: 'rgba(255,158,150,0.05)' }}
                contentStyle={{ background: '#171211', border: '1px solid #3d2a26', borderRadius: 8, color: '#fff5ed', fontSize: 12 }}
                formatter={(value) => [`${value}%`, 'Repeat rate']}
              />
              <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                {chartData(outcome).map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-faint">
          Projection assumes each accepted action prevents 42% of that cause line&apos;s repeat filings. It is a demo estimate, not a measured field result.
        </p>
      </div>

      <div className="min-w-0">
        <p className="mb-2 text-xs font-medium text-muted">Recommended actions</p>
        <div className="space-y-2">
          {pending.map((cluster) => (
            <div key={cluster.id} className="flex items-start gap-3 rounded-lg border border-seam bg-shell/45 p-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: cluster.color }} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tabular text-[11px] text-faint">{cluster.id}</span>
                  <span className="text-xs font-medium text-ink">{cluster.label}</span>
                  <Badge tone="neutral">{cluster.ward}</Badge>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-muted">{cluster.action}</p>
              </div>
              <Button size="sm" variant="primary" className="shrink-0" onClick={() => onAccept(cluster.id)}>
                <Check size={13} aria-hidden="true" />
                Accept
              </Button>
            </div>
          ))}
          {pending.length === 0 && <p className="rounded-lg border border-seam px-3 py-4 text-xs text-muted">All cause lines have an accepted action.</p>}
        </div>

        {accepted.length > 0 && (
          <div className="mt-5 border-t border-seam pt-4">
            <p className="mb-2 text-xs font-medium text-muted">Accepted actions</p>
            <div className="space-y-2">
              {accepted.map((cluster) => (
                <div key={cluster.id} className="flex items-center justify-between gap-3 rounded-lg border border-sanitation/40 bg-sanitation/5 px-3 py-2">
                  <div className="min-w-0">
                    <p className="tabular text-[11px] text-sanitation">{cluster.id} · {cluster.ward}</p>
                    <p className="truncate text-xs text-ink">{cluster.action}</p>
                  </div>
                  <Button size="sm" variant="danger" className="ml-4 shrink-0" onClick={() => onRemove(cluster.id)} aria-label={`Undo action for ${cluster.id}`}>
                    <Undo2 size={13} aria-hidden="true" />
                    Undo
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
