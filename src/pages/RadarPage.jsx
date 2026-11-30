import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, GitBranch, Radar as RadarIcon } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, Button, Panel } from '../components/ui.jsx'
import RepeatRadar from '../components/RepeatRadar.jsx'

export default function RadarPage() {
  const { checkComplaint } = useApp()
  const [result, setResult] = useState(null)
  const navigate = useNavigate()

  function handleCheck(input) {
    setResult(checkComplaint(input))
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]">
      <Panel title="Screen a new complaint" meta="TF-IDF + cosine" action={<Badge tone="elevated"><RadarIcon size={12} className="mr-1" aria-hidden="true" />radar</Badge>}>
        <RepeatRadar result={result} onCheck={handleCheck} onHighlight={(id) => navigate('/causes', { state: { focus: id } })} />
      </Panel>

      <div className="space-y-4">
        <Panel title="How the score is built" meta="transparent by design">
          <ol className="space-y-3 text-xs leading-relaxed text-muted">
            <li className="flex gap-3"><span className="tabular shrink-0 text-power">01</span><span>Character n-grams keep Hinglish spellings close, so “bijli” and “power cut” still land on the same line.</span></li>
            <li className="flex gap-3"><span className="tabular shrink-0 text-power">02</span><span>Text similarity contributes up to 40 points against prior filings in the same ward and department.</span></li>
            <li className="flex gap-3"><span className="tabular shrink-0 text-power">03</span><span>A repeat from the same hashed citizen inside 30 days adds 26 points; the same asset adds 12.</span></li>
            <li className="flex gap-3"><span className="tabular shrink-0 text-power">04</span><span>Only scores of 45 or above link to a root-cause line. Low scores route normally.</span></li>
          </ol>
        </Panel>

        <Panel title="Linked cause line" meta="evidence trail">
          {result?.matchedClusterId ? (
            <div className="space-y-3">
              <p className="tabular text-2xl font-semibold text-ink">{result.matchedClusterId}</p>
              <p className="text-xs leading-relaxed text-muted">This complaint matched a recurring cause line. Open the cause page to inspect the five closest filings before deciding.</p>
              <Button variant="primary" onClick={() => navigate('/causes', { state: { focus: result.matchedClusterId } })}>
                <GitBranch size={15} aria-hidden="true" />
                Open cause evidence
                <ArrowUpRight size={13} aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-faint">Run a trace to see whether this complaint links to a recurring cause line.</p>
          )}
        </Panel>
      </div>
    </div>
  )
}
