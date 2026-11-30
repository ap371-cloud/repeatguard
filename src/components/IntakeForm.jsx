import { useState } from 'react'
import { FilePlus2 } from 'lucide-react'
import { DEPTS, WARDS } from '../data/sampleData.js'
import { Badge, Button, FieldLabel, inputClass } from './ui.jsx'

export default function IntakeForm({ onSubmit, result }) {
  const [text, setText] = useState('')
  const [ward, setWard] = useState('Ward 7')
  const [dept, setDept] = useState('Power')
  const [citizenHash, setCitizenHash] = useState('')

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          onSubmit({ text: text.trim(), ward, dept, citizen_hash: citizenHash.trim() || `walkin_${Date.now().toString().slice(-6)}` })
          setText('')
        }}
        className="space-y-3"
      >
        <div>
          <FieldLabel htmlFor="intake-text">Complaint as filed by citizen</FieldLabel>
          <textarea
            id="intake-text"
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className={`${inputClass} resize-none`}
            placeholder="e.g. ward 3 me kachra 3 din se nahi uthaaya"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <FieldLabel htmlFor="intake-ward">Ward</FieldLabel>
            <select id="intake-ward" value={ward} onChange={(event) => setWard(event.target.value)} className={inputClass}>
              {WARDS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="intake-dept">Department</FieldLabel>
            <select id="intake-dept" value={dept} onChange={(event) => setDept(event.target.value)} className={inputClass}>
              {DEPTS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="intake-citizen">Hashed citizen ID</FieldLabel>
          <input
            id="intake-citizen"
            value={citizenHash}
            onChange={(event) => setCitizenHash(event.target.value)}
            className={`${inputClass} tabular`}
            placeholder="Leave blank to generate"
          />
        </div>
        <Button type="submit" variant="primary" disabled={!text.trim()}>
          <FilePlus2 size={15} aria-hidden="true" />
          File and screen complaint
        </Button>
      </form>

      <div className="rounded-lg border border-seam bg-shell/50 p-4">
        <p className="text-xs font-medium text-muted">Screening result</p>
        {result ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="tabular text-3xl font-semibold text-ink">{result.score}<span className="text-sm text-muted">/100</span></p>
                <p className="text-[11px] text-faint">filed as {result.id}</p>
              </div>
              <Badge tone={result.band === 'Critical' ? 'critical' : result.band === 'Elevated' ? 'elevated' : 'low'}>{result.band}</Badge>
            </div>
            <p className="text-[11px] leading-relaxed text-muted">{result.summary}</p>
            {result.clusterId && (
              <p className="tabular rounded border border-seam px-2 py-1.5 text-[11px] text-power">
                Linked cause line · {result.clusterId}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-faint">
            File a complaint to see its repeat-risk score, the evidence behind it, and the cause line it joins. New filings stay in this browser only.
          </p>
        )}
      </div>
    </div>
  )
}
