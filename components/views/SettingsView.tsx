'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { saveSettings } from '@/lib/storage'
import { Pencil, X, Delete } from 'lucide-react'

export default function SettingsView() {
  const { settings, updateSettings, tags, updateTag } = useStore()
  const [notifInput, setNotifInput] = useState('')
  const [pinStep, setPinStep] = useState<'idle' | 'new' | 'confirm'>('idle')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [editingTag, setEditingTag] = useState<string | null>(null)
  const [tagName, setTagName] = useState('')
  const [tagColor, setTagColor] = useState('')

  const toggleDark = () => updateSettings({ ...settings, darkMode: !settings.darkMode })

  const addNotif = () => {
    const val = parseInt(notifInput)
    if (!isNaN(val) && val > 0 && !settings.defaultNotifications.includes(val)) {
      updateSettings({ ...settings, defaultNotifications: [...settings.defaultNotifications, val].sort((a, b) => b - a) })
    }
    setNotifInput('')
  }

  const handlePinDigit = (d: string, isNew: boolean) => {
    if (isNew) {
      const next = newPin + d
      setNewPin(next)
      if (next.length === 4) setPinStep('confirm')
    } else {
      const next = confirmPin + d
      setConfirmPin(next)
      if (next.length === 4) {
        if (next === newPin) {
          updateSettings({ ...settings, pin: next })
          setPinStep('idle'); setNewPin(''); setConfirmPin(''); setPinError('')
        } else {
          setPinError('PINs do not match')
          setPinStep('new'); setNewPin(''); setConfirmPin('')
        }
      }
    }
  }

  const requestNotifications = async () => {
    const perm = await Notification.requestPermission()
    updateSettings({ ...settings, notificationsEnabled: perm === 'granted' })
  }

  const startEditTag = (id: string) => {
    const t = tags.find(t => t.id === id)
    if (t) { setEditingTag(id); setTagName(t.name); setTagColor(t.color) }
  }

  return (
    <div style={{ padding: '24px 24px', maxWidth: 560, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <div className="section-label" style={{ marginBottom: 6 }}>SETTINGS</div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>Preferences</div>
      </div>

      {/* Appearance */}
      <Group title="Appearance">
        <Row label="Dark Mode" sub="Switch to dark background">
          <Toggle active={settings.darkMode} onToggle={toggleDark} />
        </Row>
      </Group>

      {/* Security */}
      <Group title="Security">
        <Row label="PIN Lock" sub={settings.pin ? 'PIN is set' : 'No PIN configured'}>
          <button className="btn-ghost" onClick={() => { setPinStep('new'); setNewPin(''); setConfirmPin(''); setPinError('') }}
            style={{ fontSize: 11, padding: '6px 12px' }}>
            {settings.pin ? 'Change' : 'Set PIN'}
          </button>
        </Row>
        {settings.pin && (
          <Row label="" sub="">
            <button onClick={() => updateSettings({ ...settings, pin: '' })}
              style={{ background: 'none', border: 'none', color: '#ff0000', cursor: 'pointer', fontSize: 11, fontFamily: 'inherit' }}>
              Remove PIN
            </button>
          </Row>
        )}
        {pinStep !== 'idle' && (
          <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 16, letterSpacing: 1 }}>
              {pinStep === 'new' ? 'ENTER NEW PIN' : 'CONFIRM PIN'}
            </div>
            {pinError && <div style={{ color: '#ff0000', fontSize: 11, textAlign: 'center', marginBottom: 8 }}>{pinError}</div>}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
              {[0,1,2,3].map(i => (
                <div key={i} style={{
                  width: 10, height: 10, borderRadius: '50%',
                  border: `1px solid ${i < (pinStep === 'new' ? newPin : confirmPin).length ? 'var(--primary)' : 'var(--border)'}`,
                  background: i < (pinStep === 'new' ? newPin : confirmPin).length ? 'var(--primary)' : 'transparent',
                  transition: 'all 0.12s',
                }} />
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, maxWidth: 192, margin: '0 auto' }}>
              {[1,2,3,4,5,6,7,8,9,null,0,'del'].map((d, i) => {
                if (d === null) return <div key={i} />
                return (
                  <button key={i}
                    onClick={() => d === 'del'
                      ? pinStep === 'new' ? setNewPin(p => p.slice(0,-1)) : setConfirmPin(p => p.slice(0,-1))
                      : handlePinDigit(String(d), pinStep === 'new')}
                    style={{
                      height: 46, borderRadius: 7,
                      border: '1px solid var(--border)',
                      background: 'transparent', color: 'var(--text)',
                      fontSize: d === 'del' ? 13 : 18,
                      cursor: 'pointer', fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'border-color 0.12s',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)' }}
                  >
                    {d === 'del' ? <Delete size={15} strokeWidth={1.5} /> : d}
                  </button>
                )
              })}
            </div>
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <button onClick={() => { setPinStep('idle'); setNewPin(''); setConfirmPin('') }}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11, fontFamily: 'inherit' }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </Group>

      {/* Notifications */}
      <Group title="Notifications">
        <Row label="Push Notifications" sub={settings.notificationsEnabled ? 'Enabled' : 'Not enabled'}>
          <button className="btn-ghost" onClick={requestNotifications} style={{ fontSize: 11, padding: '6px 12px' }}>
            Enable
          </button>
        </Row>
        <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
          <div className="section-label" style={{ marginBottom: 10 }}>DEFAULT REMINDERS</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {settings.defaultNotifications.map(n => (
              <span key={n} style={{
                border: '1px solid var(--primary)', color: 'var(--primary)',
                borderRadius: 20, padding: '3px 10px', fontSize: 11,
                display: 'flex', alignItems: 'center', gap: 5,
              }}>
                {n}m
                <button
                  onClick={() => updateSettings({ ...settings, defaultNotifications: settings.defaultNotifications.filter(x => x !== n) })}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: 0, display: 'flex' }}
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="number" value={notifInput} onChange={e => setNotifInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addNotif()} placeholder="Add interval (min)" />
            <button className="btn-ghost" onClick={addNotif}>Add</button>
          </div>
        </div>
      </Group>

      {/* Tags */}
      <Group title="Color Tags">
        <div style={{ padding: '8px 0' }}>
          {tags.map(tag => (
            <div key={tag.id} style={{ padding: '0 8px', marginBottom: 4 }}>
              {editingTag === tag.id ? (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px', background: 'var(--bg-input)', borderRadius: 8 }}>
                  <input type="color" value={tagColor} onChange={e => setTagColor(e.target.value)}
                    style={{ width: 32, height: 32, padding: 2, cursor: 'pointer', border: 'none', borderRadius: 6, background: 'transparent' }} />
                  <input value={tagName} onChange={e => setTagName(e.target.value)} style={{ flex: 1 }} />
                  <button className="btn-primary" onClick={() => { updateTag({ id: editingTag, name: tagName, color: tagColor }); setEditingTag(null) }}
                    style={{ fontSize: 11, padding: '6px 12px', whiteSpace: 'nowrap' }}>Save</button>
                  <button className="btn-icon" onClick={() => setEditingTag(null)}><X size={14} /></button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', borderRadius: 8, transition: 'background 0.1s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-input)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: tag.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 12 }}>{tag.name}</span>
                  <button className="btn-icon" onClick={() => startEditTag(tag.id)}><Pencil size={12} strokeWidth={1.5} /></button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Group>

      {/* About */}
      <Group title="About">
        <div style={{ padding: '14px 16px', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.9, letterSpacing: 0.3 }}>
          <div>MyCal 1.0</div>
          <div>Personal life management calendar.</div>
          <div style={{ marginTop: 6 }}>All data stored locally on this device.</div>
        </div>
      </Group>
    </div>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div className="section-label" style={{ marginBottom: 8 }}>{title}</div>
      <div className="card" style={{ overflow: 'hidden' }}>{children}</div>
    </div>
  )
}

function Row({ label, sub, children }: { label: string; sub: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 16px', borderBottom: '1px solid var(--border)', gap: 12,
    }}>
      <div>
        {label && <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>}
        {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{sub}</div>}
      </div>
      {children}
    </div>
  )
}

function Toggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} style={{
      width: 40, height: 22, borderRadius: 11,
      border: `1px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
      background: 'transparent',
      cursor: 'pointer', position: 'relative',
      transition: 'border-color 0.2s',
      flexShrink: 0,
    }}>
      <div style={{
        position: 'absolute', top: 2,
        left: active ? 18 : 2,
        width: 16, height: 16, borderRadius: '50%',
        background: active ? 'var(--primary)' : 'var(--border)',
        transition: 'left 0.2s, background 0.2s',
      }} />
    </button>
  )
}
