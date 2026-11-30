import { Database, ShieldCheck } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Button, Panel } from '../components/ui.jsx'

export default function AuditPage() {
  const { rawComplaints, audit, fingerprint, dbMode, verifyRecord } = useApp()
  const unverified = rawComplaints.filter((row) => !row.verified).slice(0, 8)

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.15fr)]">
      <div className="space-y-4">
        <Panel title="Dataset verification" meta={dbMode === 'supabase' ? 'supabase' : 'local'} action={<Badge tone={dbMode === 'supabase' ? 'low' : 'elevated'}>{dbMode}</Badge>}>
          <div className="rounded-lg border border-seam bg-shell/50 p-3">
            <p className="flex items-center gap-2 text-[10px] text-faint"><Database size={12} aria-hidden="true" /> SHA-256 DATASET FINGERPRINT</p>
            <p className="tabular mt-2 break-all text-[11px] leading-relaxed text-ink">{fingerprint || 'hashing…'}</p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">The fingerprint covers every complaint id, date, text, and hashed citizen id. Verification of a single record stores its own hash and appends an immutable audit event.</p>
        </Panel>

        <Panel title="Verify a filing" meta="top unverified" action={<ShieldCheck size={15} className="text-faint" aria-hidden="true" />}>
          <div className="space-y-2">
            {unverified.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-3 rounded-lg border border-seam bg-shell/45 px-3 py-2">
                <div className="min-w-0">
                  <p className="tabular text-xs text-ink">{row.id} · {row.ward}</p>
                  <p className="truncate text-[11px] text-muted">{row.text}</p>
                </div>
                <Button size="sm" variant="ghost" className="shrink-0" onClick={() => verifyRecord(row.id)}>Verify</Button>
              </div>
            ))}
            {unverified.length === 0 && <p className="text-xs text-faint">All visible filings are verified.</p>}
          </div>
        </Panel>
      </div>

      <Panel title="Audit log" meta={`${audit.length} events`} action={<Badge tone="neutral">append-only</Badge>}>
        <div className="overflow-x-auto rounded-lg border border-seam">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead className="bg-shell/60 text-[11px] text-muted">
              <tr><th className="px-3 py-2 font-medium">Time</th><th className="px-3 py-2 font-medium">Event</th><th className="px-3 py-2 font-medium">Ref</th><th className="px-3 py-2 font-medium">Detail</th><th className="px-3 py-2 font-medium">Hash</th></tr>
            </thead>
            <tbody>
              {audit.map((entry, index) => (
                <tr key={`${entry.created_at}-${index}`} className="border-t border-seam">
                  <td className="tabular px-3 py-2 text-faint">{entry.created_at ? entry.created_at.slice(0, 16).replace('T', ' ') : '—'}</td>
                  <td className="px-3 py-2"><Badge tone={entry.event === 'verify' ? 'low' : entry.event === 'intake' ? 'elevated' : 'neutral'}>{entry.event}</Badge></td>
                  <td className="tabular px-3 py-2 text-ink">{entry.ref_id ?? '—'}</td>
                  <td className="max-w-[280px] truncate px-3 py-2 text-muted">{entry.detail ?? '—'}</td>
                  <td className="tabular max-w-[120px] truncate px-3 py-2 text-faint">{entry.hash ? `${entry.hash.slice(0, 10)}…` : '—'}</td>
                </tr>
              ))}
              {audit.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-xs text-muted">No audit events yet. File, verify, or accept an action to create one.</td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
