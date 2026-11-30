import { useState } from 'react'
import { ArrowUpRight, Radar, Search } from 'lucide-react'
import { DEPTS, WARDS } from '../data/sampleData.js'
import { Badge, Button, FieldLabel, inputClass } from './ui.jsx'

const toneFor = { Critical: 'critical', Elevated: 'elevated', Low: 'low' }

export default function RepeatRadar({ result, onCheck, onHighlight }) {
  const [text, setText] = useState('ward 7 me transformer phir se band hai, 2 din se bijli nahi')
  const [ward, setWard] = useState('Ward 7')
  const [dept, setDept] = useState('Power')
  const [citizenHash, setCitizenHash] = useState('c_7a31')

  const segments = result ? Math.round(result.score / 10) : 0

  return (
    <div className="space-y-3">
      <div>
        <FieldLabel htmlFor="radar-text">New grievance text</FieldLabel>
        <textarea
          id="radar-text"
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={`${inputClass} resize-none leading-relaxed`}
          placeholder="Type the incoming complaint…"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <FieldLabel htmlFor="radar-ward">Ward</FieldLabel>
          <select id="radar-ward" value={ward} onChange={(event) => setWard(event.target.value)} className={inputClass}>
            {WARDS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <FieldLabel htmlFor="radar-dept">Department</FieldLabel>
          <select id="radar-dept" value={dept} onChange={(event) => setDept(event.target.value)} className={inputClass}>
            {DEPTS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <div>
        <FieldLabel htmlFor="radar-citizen">Hashed citizen ID (optional)</FieldLabel>
        <input
          id="radar-citizen"
          value={citizenHash}
          onChange={(event) => setCitizenHash(event.target.value)}
          className={`${inputClass} tabular`}
          placeholder="c_…"
        />
      </div>
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        disabled={!text.trim()}
        onClick={() => onCheck({ text, ward, dept, citizen_hash: citizenHash.trim() })}
      >
        <Search size={15} aria-hidden="true" />
        Trace repeat risk
      </Button>

      {result && (
        <div className="rounded-lg border border-seam bg-shell/60 p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] text-muted">Repeat risk score</p>
              <p className="tabular mt-0.5 text-4xl font-semibold leading-none text-ink">{result.score}<span className="text-base text-muted">/100</span></p>
            </div>
            <Badge tone={toneFor[result.band]}>{result.band}</Badge>
          </div>
          <div className="mt-3 flex gap-1" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <span
                key={i}
                className="h-1.5 flex-1 rounded-sm"
                style={{ background: i < segments ? (result.score >= 75 ? '#ff9e96' : result.score >= 45 ? '#f6d08c' : '#f0dfca') : '#3d2a26' }}
              />
            ))}
          </div>
          <ul className="mt-3 space-y-1.5">
            {result.reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2 text-[11px] text-muted">
                <Radar size={12} className="mt-0.5 shrink-0 text-power" aria-hidden="true" />
                {reason}
              </li>
            ))}
          </ul>
          {result.evidence.length > 0 && (
            <div className="mt-3 border-t border-seam pt-3">
              <p className="mb-2 text-[11px] font-medium text-muted">Closest prior complaints</p>
              <div className="space-y-2">
                {result.evidence.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-2 text-[11px]">
                    <div className="min-w-0">
                      <p className="tabular text-ink">{item.id} <span className="text-faint">· {item.date}</span></p>
                      <p className="truncate text-muted">{item.text}</p>
                    </div>
                    <span className="tabular shrink-0 text-power">{item.similarity}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {result.matchedClusterId && (
            <Button size="sm" variant="subtle" className="mt-3 w-full" onClick={() => onHighlight(result.matchedClusterId)}>
              Highlight on cause network
              <ArrowUpRight size={13} aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
