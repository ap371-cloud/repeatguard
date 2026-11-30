export function Panel({ id, title, meta, action, children, className = '', bodyClassName = '' }) {
  return (
    <section id={id} className={`panel min-w-0 ${className}`}>
      <header className="flex items-center justify-between gap-3 border-b border-seam px-4 py-3">
        <div className="flex min-w-0 items-baseline gap-3">
          <h2 className="truncate text-sm font-semibold text-ink">{title}</h2>
          {meta && <span className="tabular shrink-0 text-[11px] text-muted">{meta}</span>}
        </div>
        {action}
      </header>
      <div className={`p-4 ${bodyClassName}`}>{children}</div>
    </section>
  )
}

export function Button({ variant = 'ghost', size = 'md', className = '', children, ...props }) {
  const variants = {
    primary: 'bg-power text-shell hover:bg-[#ffdfa8] border border-power',
    ghost: 'bg-transparent text-ink border border-seam hover:bg-panel-2 hover:border-[#6b4a41]',
    subtle: 'bg-panel-2/60 text-muted border border-transparent hover:text-ink hover:bg-panel-2',
    danger: 'bg-transparent text-road border border-road/60 hover:bg-road/10',
  }
  const sizes = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2.5 text-sm',
  }
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Badge({ tone = 'neutral', children, className = '' }) {
  const tones = {
    neutral: 'border-seam text-muted',
    critical: 'border-road/70 text-road bg-road/10',
    elevated: 'border-power/70 text-power bg-power/10',
    low: 'border-sanitation/60 text-sanitation bg-sanitation/10',
    power: 'border-power/70 text-power bg-power/10',
    water: 'border-water/70 text-water bg-water/10',
    roads: 'border-road/70 text-road bg-road/10',
    sanitation: 'border-sanitation/60 text-sanitation bg-sanitation/10',
  }
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${tones[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function FieldLabel({ children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-muted">
      {children}
    </label>
  )
}

export const inputClass =
  'w-full rounded-md border border-seam bg-shell/70 px-3 py-2 text-sm text-ink placeholder:text-faint transition-colors duration-150 hover:border-[#6b4a41] focus:border-power focus:outline-none'
