export default function CauseTrail({ clusters, activeId, traceClusterId, onSelect }) {
  const shown = clusters.slice(0, 4)
  const rows = shown.map((cluster, i) => ({
    cluster,
    startY: 46 + i * 46,
    trunkY: 120,
  }))

  return (
    <div className="w-full overflow-hidden rounded-lg border border-seam bg-shell/60">
      <svg viewBox="0 0 660 240" className="h-[240px] w-full" role="img" aria-label="Complaint clusters converging into root-cause interchanges">
        {[40, 80, 120, 160, 200].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="660" y2={y} stroke="#ffffff" strokeOpacity="0.045" />
        ))}
        {[80, 180, 280, 380, 480, 580].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="240" stroke="#ffffff" strokeOpacity="0.045" />
        ))}

        {rows.map(({ cluster, startY, trunkY }) => {
          const path = `M 44 ${startY} L 244 ${startY} L 350 ${trunkY} L 492 ${trunkY}`
          const active = cluster.id === activeId
          const traced = cluster.id === traceClusterId
          return (
            <g
              key={cluster.id}
              tabIndex={0}
              role="button"
              aria-label={`Open root cause ${cluster.label}, ${cluster.ward}`}
              onClick={() => onSelect(cluster.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(cluster.id)
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <title>{`${cluster.label} · ${cluster.ward} · ${cluster.size} complaints`}</title>
              <path d={path} fill="none" stroke={cluster.color} strokeWidth={active ? 3 : 1.7} strokeOpacity={active ? 1 : 0.6} strokeLinecap="round" strokeLinejoin="round" />
              {traced && <path d={path} fill="none" stroke="#fff5ed" strokeWidth="2.2" strokeOpacity="0.95" className="route-trace" />}
              <circle cx="44" cy={startY} r={active ? 6 : 4.5} fill="#0b0909" stroke={cluster.color} strokeWidth="2" />
              <circle cx="244" cy={startY} r="2.5" fill={cluster.color} />
              <text x="58" y={startY - 9} fill={active ? '#fff5ed' : '#d8b8ac'} fontSize="10.5" fontFamily="Fira Sans, sans-serif">
                {cluster.ward} · {cluster.dept}
              </text>
            </g>
          )
        })}

        <circle cx="492" cy="120" r="17" fill="#0b0909" stroke="#fff5ed" strokeWidth="2" />
        <circle cx="492" cy="120" r="6" fill={shown.find((c) => c.id === activeId)?.color ?? '#e9c6a2'} />
        <text x="519" y="116" fill="#fff5ed" fontSize="11" fontFamily="Fira Sans, sans-serif" fontWeight="600">
          ROOT CAUSE
        </text>
        <text x="519" y="131" fill="#a08177" fontSize="10" fontFamily="Fira Code, monospace">
          {shown.length} active lines
        </text>
        <text x="44" y="228" fill="#a08177" fontSize="10" fontFamily="Fira Code, monospace">
          TRACE: complaint → cluster → cause
        </text>
      </svg>
    </div>
  )
}
