'use client'

import { Home, CalendarDays, Target, CheckSquare, Settings2, X, Calendar } from 'lucide-react'
import { NavPage } from './AppShell'

const NAV = [
  { id: 'today' as NavPage, label: 'Today', Icon: Home },
  { id: 'calendar' as NavPage, label: 'Calendar', Icon: CalendarDays },
  { id: 'habits' as NavPage, label: 'Habits', Icon: Target },
  { id: 'completed' as NavPage, label: 'Completed', Icon: CheckSquare },
  { id: 'settings' as NavPage, label: 'Settings', Icon: Settings2 },
]

interface Props {
  current: NavPage
  onNavigate: (p: NavPage) => void
  onClose: () => void
  mobile?: boolean
}

export default function Sidebar({ current, onNavigate, onClose, mobile }: Props) {
  return (
    <div style={{
      width: mobile ? '100%' : 220,
      height: '100%',
      background: 'var(--sidebar-bg)',
      borderRight: mobile ? 'none' : '1px solid var(--sidebar-border)',
      display: 'flex',
      flexDirection: 'column',
      paddingTop: mobile ? 'calc(env(safe-area-inset-top) + 16px)' : 0,
    }}>
      {/* Logo */}
      <div style={{
        padding: '28px 24px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--sidebar-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Calendar size={18} color="#072ac8" strokeWidth={2} />
          <span style={{
            color: '#072ac8',
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}>
            MyCal 1.0
          </span>
        </div>
        {mobile && (
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(({ id, label, Icon }) => {
          const active = current === id
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 14px',
                borderRadius: 8,
                border: 'none',
                background: active ? 'rgba(7,42,200,0.08)' : 'transparent',
                color: active ? '#072ac8' : 'var(--text-muted)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 13,
                textAlign: 'left',
                width: '100%',
                transition: 'all 0.12s',
                fontWeight: active ? 600 : 400,
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--bg-input)' }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <Icon size={16} strokeWidth={active ? 2.5 : 1.8} />
              <span>{label}</span>
              {active && (
                <div style={{
                  marginLeft: 'auto',
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  background: '#072ac8',
                }} />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
