'use client'

import { NavPage } from './AppShell'

const NAV = [
  { id: 'today' as NavPage, label: 'Today', icon: '🏠' },
  { id: 'calendar' as NavPage, label: 'Calendar', icon: '📅' },
  { id: 'habits' as NavPage, label: 'Habits', icon: '🎯' },
  { id: 'completed' as NavPage, label: 'Completed', icon: '✅' },
  { id: 'settings' as NavPage, label: 'Settings', icon: '⚙️' },
]

interface Props {
  current: NavPage
  onNavigate: (p: NavPage) => void
  onClose: () => void
  mobile?: boolean
}

export default function Sidebar({ current, onNavigate, onClose, mobile }: Props) {
  return (
    <div
      style={{
        width: mobile ? '100%' : 220,
        height: '100%',
        background: 'var(--sidebar-bg)',
        borderRight: mobile ? 'none' : '1px solid var(--sidebar-border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 0',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '0 20px 24px',
        borderBottom: '1px solid var(--sidebar-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>📅</span>
          <span style={{ color: '#072ac8', fontWeight: 700, fontSize: 15, letterSpacing: 1 }}>
            MyCal 1.0
          </span>
        </div>
        {mobile && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text)',
              cursor: 'pointer',
              fontSize: 22,
              fontFamily: 'inherit',
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV.map(item => {
          const active = current === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 10,
                border: 'none',
                background: active ? '#072ac8' : 'transparent',
                color: active ? '#ffffff' : 'var(--text)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 14,
                textAlign: 'left',
                width: '100%',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--bg-input)' }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <span style={{ fontSize: 18, minWidth: 22 }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
