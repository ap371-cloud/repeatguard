import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, Network } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Button, Panel } from '../components/ui.jsx'
import RootCauseCard from '../components/RootCauseCard.jsx'
import CauseTrail from '../components/CauseTrail.jsx'

export default function CausesPage() {
  const { clusters, accepted, acceptAction } = useApp()
  const location = useLocation()
  const [selected, setSelected] = useState(location.state?.focus ?? clusters[0]?.id ?? null)
  const cluster = clusters.find((item) => item.id === selected) ?? clusters[0] ?? null

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.15fr)]">
      <Panel title="Cause lines" meta={`${clusters.length} clusters`} action={<Badge tone="critical">evidence-backed</Badge>}>
        <div className="space-y-3">
          {clusters.map((item) => (
            <RootCauseCard
              key={item.id}
              cluster={item}
              active={item.id === cluster?.id}
              accepted={accepted.includes(item.id)}
              onSelect={setSelected}
              onAccept={acceptAction}
            />
          ))}
          {clusters.length === 0 && <p className="text-xs text-muted">No recurring clusters in this dataset yet.</p>}
        </div>
      </Panel>

      <div className="space-y-4">
        <Panel title="Cause detail" meta={cluster ? `${cluster.id} · ${cluster.confidence}% confidence` : 'none selected'} action={<Network size={15} className="text-faint" aria-hidden="true" />}>
          {cluster ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: cluster.color }} aria-hidden="true" />
                  <h2 className="text-base font-semibold text-ink">{cluster.label}</h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink">{cluster.cause}</p>
                <p className="tabular mt-1 text-[11px] text-faint">{cluster.ward} · {cluster.dept} · {cluster.size} complaints · {cluster.span}</p>
              </div>

              <CauseTrail clusters={clusters} activeId={cluster.id} traceClusterId={cluster.id} onSelect={setSelected} />

              <div>
                <p className="mb-2 text-xs font-medium text-muted">Closest filings</p>
                <div className="overflow-hidden rounded-lg border border-seam">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-shell/60 text-[11px] text-muted">
                      <tr><th className="px-3 py-2 font-medium">ID</th><th className="px-3 py-2 font-medium">Date</th><th className="px-3 py-2 font-medium">Filing</th><th className="px-3 py-2 font-medium">Flag</th></tr>
                    </thead>
                    <tbody>
                      {cluster.evidence.map((item) => (
                        <tr key={item.id} className="border-t border-seam">
                          <td className="tabular px-3 py-2 text-ink">{item.id}</td>
                          <td className="tabular px-3 py-2 text-muted">{item.date}</td>
                          <td className="max-w-[320px] truncate px-3 py-2 text-muted">{item.text}</td>
                          <td className="px-3 py-2">{item.is_repeat ? <Badge tone="critical">repeat</Badge> : <span className="text-faint">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-lg border border-seam bg-shell/50 p-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink">Preventive action</p>
                  <p className="mt-1 text-[11px] leading-snug text-muted">{cluster.action}</p>
                </div>
                <Button size="sm" variant={accepted.includes(cluster.id) ? 'subtle' : 'primary'} disabled={accepted.includes(cluster.id)} onClick={() => acceptAction(cluster.id)} className="shrink-0">
                  <Check size={13} aria-hidden="true" />
                  {accepted.includes(cluster.id) ? 'Accepted' : 'Accept'}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">Select a cause line to inspect its evidence.</p>
          )}
        </Panel>
      </div>
    </div>
  )
}
