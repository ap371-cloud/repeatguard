import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  ClipboardList,
  FilePlus2,
  GitBranch,
  Menu,
  Radar,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Button } from './ui.jsx'
import UploadPanel from './UploadPanel.jsx'

const NAV = [
  { to: '/', label: 'Overview', icon: Activity, end: true },
  { to: '/radar', label: 'Repeat Radar', icon: Radar },
  { to: '/causes', label: 'Root Causes', icon: GitBranch },
  { to: '/prevention', label: 'Prevention', icon: ShieldCheck },
  { to: '/intake', label: 'Citizen Intake', icon: FilePlus2 },
  { to: '/queue', label: 'Grievance Queue', icon: ClipboardList },
  { to: '/audit', label: 'Audit & Verify', icon: ShieldCheck },
]

const TITLES = {
  '/': ['Overview', 'Live workbench'],
  '/radar': ['Repeat Radar', 'Screen an incoming grievance'],
  '/causes': ['Root Causes', 'Evidence-backed cause lines'],
  '/prevention': ['Prevention', 'Before → after simulation'],
  '/intake': ['Citizen Intake', 'File and screen a complaint'],
  '/queue': ['Grievance Queue', 'All indexed complaints'],
  '/audit': ['Audit & Verify', 'Database trail and record hashes'],
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 24 L12 24 L19 9 L28 9" fill="none" stroke="#f6d08c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="4" cy="24" r="3" fill="#0b0909" stroke="#ff9e96" strokeWidth="2" />
        <circle cx="19" cy="9" r="3" fill="#0b0909" stroke="#e9c6a2" strokeWidth="2" />
        <circle cx="28" cy="9" r="3" fill="#0b0909" stroke="#fff5ed" strokeWidth="2" />
      </svg>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-ink">RepeatGuard</p>
        <p className="text-[10px] text-faint">Grievance intelligence</p>
      </div>
    </div>
  )
}

function NavItems({ onNavigate }) {
  return NAV.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) => `flex items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors duration-150 ${
        isActive
          ? 'border-seam bg-panel-2 text-ink'
          : 'border-transparent text-muted hover:bg-panel-2/60 hover:text-ink'
      }`}
    >
      <item.icon size={16} className="shrink-0" aria-hidden="true" />
      {item.label}
    </NavLink>
  ))
}

export default function AppShell() {
  const { dbMode, fingerprint, toast, uploadRows, resetDemo } = useApp()
  const location = useLocation()
  const [showUpload, setShowUpload] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [title, subtitle] = TITLES[location.pathname] ?? ['RepeatGuard', '']

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-seam bg-panel/95 px-3 py-4 lg:flex">
        <div className="px-2"><Brand /></div>
        <nav aria-label="Main" className="mt-7 flex-1 space-y-1">
          <NavItems />
        </nav>
        <div className="rounded-lg border border-seam bg-shell/60 p-3">
          <p className="text-[10px] text-faint">DATA SOURCE</p>
          <p className="mt-1 text-xs font-medium text-ink">{dbMode === 'supabase' ? 'Supabase connected' : 'Local browser demo'}</p>
          <p className="tabular mt-1 truncate text-[10px] text-muted">{fingerprint ? `${fingerprint.slice(0, 12)}…` : 'hashing…'}</p>
        </div>
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 overflow-y-auto border-r border-seam bg-panel px-3 py-4">
            <div className="flex items-center justify-between px-2">
              <Brand />
              <Button size="sm" variant="subtle" onClick={() => setDrawer(false)} aria-label="Close menu">
                <X size={15} aria-hidden="true" />
              </Button>
            </div>
            <nav aria-label="Main mobile" className="mt-6 space-y-1">
              <NavItems onNavigate={() => setDrawer(false)} />
            </nav>
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-seam bg-shell/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-3 px-4">
            <Button size="sm" variant="ghost" className="lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu">
              <Menu size={16} aria-hidden="true" />
            </Button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-ink">{title}</h1>
              <p className="truncate text-[11px] text-faint">{subtitle}</p>
            </div>
            <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-seam px-2.5 py-1 text-[10px] text-muted sm:inline-flex">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-road" aria-hidden="true" />
              <span className="tabular">{dbMode === 'supabase' ? 'supabase · live' : 'local · offline'}</span>
            </span>
            <Button size="sm" variant={showUpload ? 'primary' : 'ghost'} onClick={() => setShowUpload((current) => !current)}>
              <Upload size={14} aria-hidden="true" />
              <span className="hidden sm:inline">Upload CSV</span>
            </Button>
          </div>
          {showUpload && (
            <UploadPanel
              onRows={uploadRows}
              onReset={resetDemo}
              onClose={() => setShowUpload(false)}
            />
          )}
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-5">
          <Outlet />
        </main>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-4 right-4 z-50 rounded-lg border border-seam bg-panel px-4 py-2.5 text-xs text-ink shadow-lg">
          {toast}
        </div>
      )}
    </div>
  )
}
