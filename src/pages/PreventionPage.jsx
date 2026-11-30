import { Link } from 'react-router-dom'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Panel } from '../components/ui.jsx'
import PreventionBoard from '../components/PreventionBoard.jsx'

export default function PreventionPage() {
  const { clusters, accepted, outcome, acceptAction, undoAction, audit } = useApp()
  const lastAction = audit.find((entry) => entry.event === 'action')

  return (
    <div className="space-y-4">
      <Panel title="Prevention board" meta="before → after simulation" action={<Badge tone="low"><ShieldCheck size={12} className="mr-1" aria-hidden="true" />{accepted.length} active</Badge>}>
        <PreventionBoard
          clusters={clusters}
          acceptedIds={accepted}
          outcome={outcome}
          onAccept={acceptAction}
          onRemove={undoAction}
        />
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Projection math" meta="honest estimate">
          <p className="text-xs leading-relaxed text-muted">
            Each accepted action is assumed to prevent 42% of that cause line&apos;s repeat filings. The chart is a planning estimate, not a measured field result — undo an action and the number moves back immediately.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-seam bg-shell/50 p-3">
              <p className="tabular text-xl font-semibold text-road">{(outcome.baselineRate * 100).toFixed(1)}%</p>
              <p className="text-[11px] text-faint">now</p>
            </div>
            <div className="rounded-lg border border-seam bg-shell/50 p-3">
              <p className="tabular text-xl font-semibold text-sanitation">{(outcome.projectedRate * 100).toFixed(1)}%</p>
              <p className="text-[11px] text-faint">projected</p>
            </div>
            <div className="rounded-lg border border-seam bg-shell/50 p-3">
              <p className="tabular text-xl font-semibold text-power">{outcome.saved}</p>
              <p className="text-[11px] text-faint">filings avoided</p>
            </div>
          </div>
        </Panel>

        <Panel title="Audit trail" meta="latest action" action={<Link to="/audit" className="inline-flex items-center gap-1 text-xs text-power hover:text-ink">Full log <ArrowUpRight size={13} aria-hidden="true" /></Link>}>
          {lastAction ? (
            <div className="rounded-lg border border-seam bg-shell/50 p-3">
              <p className="tabular text-xs text-power">{lastAction.ref_id}</p>
              <p className="mt-1 text-xs text-muted">{lastAction.detail}</p>
              <p className="tabular mt-2 text-[10px] text-faint">{lastAction.created_at}</p>
            </div>
          ) : (
            <p className="text-xs text-faint">No prevention actions recorded yet.</p>
          )}
          <p className="mt-4 text-[11px] leading-relaxed text-faint">Accepted actions are written to the database audit log with an event id and timestamp.</p>
        </Panel>
      </div>
    </div>
  )
}
