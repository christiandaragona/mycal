'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { Menu, Calendar } from 'lucide-react'
import Sidebar from './Sidebar'
import TodayView from './views/TodayView'
import CalendarView from './views/CalendarView'
import HabitsView from './views/HabitsView'
import CompletedView from './views/CompletedView'
import SettingsView from './views/SettingsView'

export type NavPage = 'today' | 'calendar' | 'habits' | 'completed' | 'settings'

export default function AppShell() {
  const { settings } = useStore()
  const [page, setPage] = useState<NavPage>('today')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.darkMode ? 'dark' : 'light')
  }, [settings.darkMode])

  const views: Record<NavPage, React.ReactNode> = {
    today: <TodayView />,
    calendar: <CalendarView />,
    habits: <HabitsView />,
    completed: <CompletedView />,
    settings: <SettingsView />,
  }

  return (
    <div style={{
      display: 'flex',
      height: '100dvh',
      background: 'var(--bg)',
      color: 'var(--text)',
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      overflow: 'hidden',
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    }}>
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar current={page} onNavigate={setPage} onClose={() => {}} />
      </div>

      {/* Mobile full-screen overlay sidebar */}
      {sidebarOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100,
          background: 'var(--sidebar-bg)',
        }}>
          <Sidebar
            current={page}
            onNavigate={(p) => { setPage(p); setSidebarOpen(false) }}
            onClose={() => setSidebarOpen(false)}
            mobile
          />
        </div>
      )}

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Mobile topbar */}
        <div className="flex md:hidden" style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-card)',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <button className="btn-icon" onClick={() => setSidebarOpen(true)} aria-label="Menu">
            <Menu size={20} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={15} color="#072ac8" strokeWidth={2} />
            <span style={{ color: '#072ac8', fontWeight: 700, fontSize: 12, letterSpacing: 2 }}>
              MYCAL 1.0
            </span>
          </div>
          <div style={{ width: 28 }} />
        </div>

        <div style={{ flex: 1, overflow: 'auto' }}>
          {views[page]}
        </div>
      </div>
    </div>
  )
}
