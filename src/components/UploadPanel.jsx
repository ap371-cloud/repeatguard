import { useRef, useState } from 'react'
import Papa from 'papaparse'
import { FileUp, RotateCcw, X } from 'lucide-react'
import { Button } from './ui.jsx'

export default function UploadPanel({ onRows, onReset, onClose }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('')

  function readFile(file) {
    if (!file) return
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data.length) {
          setMessage('No rows found in that file.')
          return
        }
        onRows(results.data)
        setMessage(`${results.data.length} rows loaded. Columns accepted: id, date, text, ward, dept, asset, citizen_hash, status, resolution.`)
      },
      error: (error) => setMessage(`Could not read CSV: ${error.message}`),
    })
  }

  return (
    <div className="border-b border-seam bg-panel/95 px-4 py-4">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 md:flex-row md:items-center">
        <div
          onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            readFile(event.dataTransfer.files[0])
          }}
          className={`flex flex-1 items-center gap-3 rounded-lg border border-dashed px-4 py-3 transition-colors duration-150 ${dragging ? 'border-power bg-power/5' : 'border-seam'}`}
        >
          <FileUp size={18} className="text-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink">Drop a grievance CSV here</p>
            <p className="text-[11px] text-faint">or use the button · headers may be English or snake_case</p>
            {message && <p className="mt-1 text-[11px] text-power">{message}</p>}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="ghost" onClick={() => inputRef.current?.click()}>
            Choose file
          </Button>
          <Button size="sm" variant="subtle" onClick={onReset}>
            <RotateCcw size={13} aria-hidden="true" />
            Reset demo
          </Button>
          {onClose && (
            <Button size="sm" variant="subtle" onClick={onClose} aria-label="Close upload panel">
              <X size={14} aria-hidden="true" />
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(event) => readFile(event.target.files[0])}
        />
      </div>
    </div>
  )
}
