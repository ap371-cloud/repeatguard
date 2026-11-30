import { Check, ChevronRight, MapPin, Repeat2 } from 'lucide-react'
import { Badge, Button } from './ui.jsx'

export default function RootCauseCard({ cluster, active, accepted, onSelect, onAccept, dense = false }) {
  return (
    <article
      className={`rounded-lg border bg-shell/45 transition-colors duration-150 ${active ? 'bg-panel-2/70' : ''}`}
      style={{ borderColor: active ? cluster.color : undefined, borderWidth: active ? '1.5px' : '1px' }}
    >
      <button
        type="button"
        onClick={() => onSelect(cluster.id)}
        className="block w-full p-3 text-left hover:bg-panel-2/40 focus:outline-none"
        aria-expanded={active}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: cluster.color }} aria-hidden="true" />
            <span className="truncate text-sm font-semibold text-ink">{cluster.label}</span>
          </div>
          <ChevronRight size={14} className={`shrink-0 text-faint transition-transform duration-150 ${active ? 'rotate-90' : ''}`} aria-hidden="true" />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden="true" />{cluster.ward}</span>
          <span className="tabular">{cluster.size} complaints</span>
          <span className="inline-flex items-center gap-1 text-power"><Repeat2 size={12} aria-hidden="true" />{cluster.repeatCount} repeats</span>
          {!dense && <Badge tone="neutral">{cluster.confidence}% conf.</Badge>}
        </div>
      </button>

      {active && (
        <div className="border-t border-seam px-3 py-3">
          <p className="text-xs leading-relaxed text-ink">{cluster.cause}</p>
          <p className="mt-1 tabular text-[11px] text-faint">{cluster.span}</p>
          <ul className="mt-3 space-y-1.5">
            {cluster.evidence.slice(0, dense ? 3 : 5).map((item) => (
              <li key={item.id} className="flex items-start gap-2 text-[11px] text-muted">
                <span className="tabular shrink-0 text-faint">{item.id}</span>
                <span className="truncate">{item.text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-seam pt-3">
            <p className="min-w-0 flex-1 text-[11px] leading-snug text-muted">{cluster.action}</p>
            <Button
              size="sm"
              variant={accepted ? 'subtle' : 'primary'}
              disabled={accepted}
              onClick={() => onAccept(cluster.id)}
              aria-label={accepted ? `Action accepted for ${cluster.label}` : `Accept action for ${cluster.label}`}
            >
              <Check size={13} aria-hidden="true" />
              {accepted ? 'Accepted' : 'Accept'}
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}
