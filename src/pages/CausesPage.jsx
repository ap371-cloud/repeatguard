import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, Network, Sparkles, AlertCircle, LoaderCircle } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Button, Panel } from '../components/ui.jsx'
import RootCauseCard from '../components/RootCauseCard.jsx'
import CauseTrail from '../components/CauseTrail.jsx'
import { analyzeCauseCluster } from '../lib/ai.js'

function AIAnalysis({ result }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-power">AI summary</p>
        <p className="mt-1 text-sm leading-relaxed text-ink">{result.summary}</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-power">Probable causes · hypotheses</p>
        <div className="space-y-2">
          {result.probable_causes.map((item, index) => (
            <div key={index} className="rounded-lg border border-seam bg-shell/50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">{item.cause}</p>
                <Badge tone={item.confidence === 'High' ? 'critical' : 'neutral'}>{item.confidence || 'Unrated'} confidence</Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">{item.reasoning}</p>
              {Array.isArray(item.evidence_ids) && item.evidence_ids.length > 0 && (
                <p className="mt-2 text-[10px] text-faint">Evidence: {item.evidence_ids.join(', ')}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-power">Suggested preventive actions</p>
        <div className="space-y-2">
          {result.preventive_actions.map((item, index) => (
            <div key={index} className="rounded-lg border border-seam p-3">
              <p className="text-sm text-ink">{item.action}</p>
              <p className="mt-1 text-[11px] text-muted">{item.owner_role} · {item.timeframe}</p>
              <p className="mt-1 text-[11px] text-faint">Success check: {item.success_check}</p>
            </div>
          ))}
        </div>
      </div>

      {result.citizen_update && (
        <div className="rounded-lg border border-seam bg-shell/50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-power">Citizen update draft</p>
          <p className="mt-1 text-sm leading-relaxed text-ink">{result.citizen_update}</p>
        </div>
      )}

      {Array.isArray(result.uncertainties) && result.uncertainties.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-semibold text-muted">What still needs verification</p>
          <ul className="list-disc space-y-1 pl-4 text-xs text-muted">
            {result.uncertainties.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function CausesPage() {
  const { clusters, accepted, acceptAction } = useApp()
  const location = useLocation()
  const [selected, setSelected] = useState(location.state?.focus ?? clusters[0]?.id ?? null)
  const [aiResult, setAiResult] = useState(null)
  const [aiError, setAiError] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const cluster = clusters.find((item) => item.id === selected) ?? clusters[0] ?? null

  async function runAIAnalysis() {
    if (!cluster || aiLoading) return
    setAiLoading(true)
    setAiError('')
    setAiResult(null)
    try {
      const response = await analyzeCauseCluster(cluster)
      setAiResult(response.result)
    } catch (error) {
      setAiError(error.message || 'AI analysis could not be generated.')
    } finally {
      setAiLoading(false)
    }
  }

  function chooseCluster(id) {
    setSelected(id)
    setAiResult(null)
    setAiError('')
  }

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
              onSelect={chooseCluster}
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

              <CauseTrail clusters={clusters} activeId={cluster.id} traceClusterId={cluster.id} onSelect={chooseCluster} />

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

              <div className="rounded-lg border border-seam bg-shell/50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Sparkles size={15} className="text-power" aria-hidden="true" />
                      <p className="text-xs font-semibold text-ink">AI Root Cause Copilot</p>
                      <Badge tone="low">Gemini</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-muted">Analyze the complaint evidence and suggest causes for human review.</p>
                  </div>
                  <Button size="sm" disabled={aiLoading} onClick={runAIAnalysis}>
                    {aiLoading ? <LoaderCircle size={13} className="animate-spin" aria-hidden="true" /> : <Sparkles size={13} aria-hidden="true" />}
                    {aiLoading ? 'Analyzing…' : aiResult ? 'Regenerate analysis' : 'Generate AI analysis'}
                  </Button>
                </div>

                {aiError && (
                  <div role="alert" className="mt-3 flex items-start gap-2 rounded-md border border-seam p-3 text-xs text-muted">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{aiError}</span>
                  </div>
                )}

                {aiResult && (
                  <div className="mt-4 border-t border-seam pt-4">
                    <AIAnalysis result={aiResult} />
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between gap-3 rounded-lg border border-seam bg-shell/50 p-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink">Existing preventive action</p>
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
