import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Database } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Panel } from '../components/ui.jsx'
import RepeatRadar from '../components/RepeatRadar.jsx'
import CauseTrail from '../components/CauseTrail.jsx'
import RootCauseCard from '../components/RootCauseCard.jsx'
import ServicePulse from '../components/ServicePulse.jsx'

export default function OverviewPage() {
  const { complaints, clusters, outcome, accepted, dbMode, fingerprint, checkComplaint, acceptAction } = useApp()
  const [result, setResult] = useState(null)
  const [trace, setTrace] = useState(null)
  const navigate = useNavigate()
  const active = clusters.find((cluster) => cluster.id === result?.matchedClusterId) ?? clusters[0] ?? null

  function handleCheck(input) {
    const score = checkComplaint(input)
    setResult(score)
    if (score.matchedClusterId) setTrace(score.matchedClusterId)
  }

  function highlight(id) {
    setTrace(id)
    navigate('/causes', { state: { focus: id } })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-seam bg-panel/70 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-ink">Live grievance workbench</p>
          <p className="mt-0.5 text-xs text-muted">Screen an incoming complaint, trace its cause line, then watch the repeat-rate projection move.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={dbMode === 'supabase' ? 'low' : 'elevated'}>
            <Database size={12} className="mr-1" aria-hidden="true" />
            {dbMode === 'supabase' ? 'Supabase live' : 'Local demo'}
          </Badge>
          <span className="tabular text-[11px] text-faint">{fingerprint.slice(0, 10) || '…'}</span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(290px,0.9fr)_minmax(0,1.45fr)_minmax(270px,0.85fr)]">
        <Panel title="Repeat Radar" meta="new complaint screening">
          <RepeatRadar result={result} onCheck={handleCheck} onHighlight={highlight} />
        </Panel>

        <Panel title="Cause network" meta={`${clusters.length} active lines`} action={<Badge tone="critical">live trace</Badge>}>
          <CauseTrail clusters={clusters} activeId={active?.id} traceClusterId={trace} onSelect={setTrace} />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {clusters.slice(0, 2).map((cluster) => (
              <RootCauseCard
                key={cluster.id}
                cluster={cluster}
                active={cluster.id === active?.id}
                accepted={accepted.includes(cluster.id)}
                onSelect={setTrace}
                onAccept={acceptAction}
                dense
              />
            ))}
          </div>
          <button type="button" onClick={() => navigate('/causes')} className="mt-3 inline-flex items-center gap-1 text-xs text-power hover:text-ink">
            Open all cause lines <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        </Panel>

        <Panel title="Service pulse" meta="index + outcome">
          <ServicePulse
            complaints={complaints}
            clusters={clusters}
            outcome={outcome}
            acceptedCount={accepted.length}
            wardFilter="All"
            onWardSelect={() => navigate('/queue')}
          />
        </Panel>
      </div>
    </div>
  )
}
