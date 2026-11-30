import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext.jsx'
import AppShell from './components/AppShell.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import RadarPage from './pages/RadarPage.jsx'
import CausesPage from './pages/CausesPage.jsx'
import PreventionPage from './pages/PreventionPage.jsx'
import IntakePage from './pages/IntakePage.jsx'
import QueuePage from './pages/QueuePage.jsx'
import AuditPage from './pages/AuditPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<OverviewPage />} />
            <Route path="radar" element={<RadarPage />} />
            <Route path="causes" element={<CausesPage />} />
            <Route path="prevention" element={<PreventionPage />} />
            <Route path="intake" element={<IntakePage />} />
            <Route path="queue" element={<QueuePage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  )
}
