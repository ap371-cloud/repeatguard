import { useState } from 'react'
import { Database, ShieldCheck } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Panel } from '../components/ui.jsx'
import IntakeForm from '../components/IntakeForm.jsx'

export default function IntakePage() {
  const { fileComplaint, dbMode, fingerprint } = useApp()
  const [result, setResult] = useState(null)

  async function handleSubmit(input) {
    setResult(await fileComplaint(input))
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]">
      <Panel title="Citizen intake" meta="screen before routing" action={<Badge tone="elevated">public form</Badge>}>
        <IntakeForm onSubmit={handleSubmit} result={result} />
      </Panel>

      <div className="space-y-4">
        <Panel title="Where the filing goes" meta="storage + verification">
          <div className="space-y-3 text-xs leading-relaxed text-muted">
            <p className="flex items-start gap-2"><Database size={14} className="mt-0.5 shrink-0 text-power" aria-hidden="true" /><span>{dbMode === 'api' ? 'Saved through the server proxy; no key is exposed in the browser.' : 'No backend configured — saved to this browser only.'}</span></p>
            <p className="flex items-start gap-2"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-road" aria-hidden="true" /><span>An intake event is appended to the audit log with the new complaint id.</span></p>
          </div>
          <div className="mt-4 rounded-lg border border-seam bg-shell/50 p-3">
            <p className="text-[10px] text-faint">DATASET FINGERPRINT</p>
            <p className="tabular mt-1 break-all text-[11px] text-ink">{fingerprint || 'hashing…'}</p>
          </div>
        </Panel>

        <Panel title="Officer reminder" meta="no auto closure">
          <p className="text-xs leading-relaxed text-muted">This form screens and files. It never closes a complaint automatically. Verify the record from the queue and review evidence on the cause page before taking action.</p>
        </Panel>
      </div>
    </div>
  )
}
