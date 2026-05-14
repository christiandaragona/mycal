'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { getSettings, saveSettings } from '@/lib/storage'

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

  const removeNotif = (min: number) =>
    updateSettings({ ...settings, defaultNotifications: settings.defaultNotifications.filter(n => n !== min) })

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
          setPinStep('idle')
          setNewPin('')
          setConfirmPin('')
          setPinError('')
        } else {
          setPinError('PINs do not match. Try again.')
          setPinStep('new')
          setNewPin('')
          setConfirmPin('')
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

  const saveTag = () => {
    if (!editingTag) return
    updateTag({ id: editingTag, name: tagName, color: tagColor })
    setEditingTag(null)
  }

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: 2 }}>SETTINGS</div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Preferences</div>
      </div>

      {/* Appearance */}
      <SettingSection title="Appearance">
        <SettingRow label="Dark Mode" description="Switch to dark background">
          <Toggle active={settings.darkMode} onToggle={toggleDark} />
        </SettingRow>
      </SettingSection>

      {/* PIN */}
      <SettingSection title="Security">
        <SettingRow label="PIN Lock" description={settings.pin ? 'PIN is set — tap to change' : 'No PIN set'}>
          <button className="btn-ghost" onClick={() => { setPinStep('new'); setNewPin(''); setConfirmPin(''); setPinError('') }} style={{ fontSize: 12, padding: '6px 14px' }}>
            {settings.pin ? 'Change PIN' : 'Set PIN'}
          </button>
        </SettingRow>
        {settings.pin && (
          <SettingRow label="" description="">
            <button
              onClick={() => updateSettings({ ...settings, pin: '' })}
              style={{ background: 'none', border: 'none', color: '#ff0000', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}
            >
              Remove PIN
            </button>
          </SettingRow>
        )}
        {pinStep !== 'idle' && (
          <div style={{ background: 'var(--bg-input)', borderRadius: 12, padding: 20, marginTop: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, textAlign: 'center' }}>
              {pinStep === 'new' ? 'Enter new 4-digit PIN' : 'Confirm your PIN'}
            </div>
            {pinError && <div style={{ color: '#ff0000', fontSize: 11, textAlign: 'center', marginBottom: 8 }}>{pinError}</div>}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
              {[0,1,2,3].map(i => (
                <div key={i} style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: i < (pinStep === 'new' ? newPin : confirmPin).length ? '#072ac8' : 'var(--border)',
                }} />
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, maxWidth: 200, margin: '0 auto' }}>
              {[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map((d, i) => {
                if (d === '') return <div key={i} />
                return (
                  <button
                    key={i}
                    onClick={() => d === '⌫'
                      ? pinStep === 'new' ? setNewPin(p => p.slice(0,-1)) : setConfirmPin(p => p.slice(0,-1))
                      : handlePinDigit(String(d), pinStep === 'new')}
                    style={{
                      height: 48,
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-card)',
                      color: 'var(--text)',
                      fontSize: 18,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {d}
                  </button>
                )
              })}
            </div>
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <button onClick={() => { setPinStep('idle'); setNewPin(''); setConfirmPin('') }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </SettingSection>

      {/* Notifications */}
      <SettingSection title="Notifications">
        <SettingRow label="Push Notifications" description={settings.notificationsEnabled ? 'Enabled' : 'Not enabled'}>
          <button className="btn-ghost" onClick={requestNotifications} style={{ fontSize: 12, padding: '6px 14px' }}>
            {settings.notificationsEnabled ? 'Re-enable' : 'Enable'}
          </button>
        </SettingRow>
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>DEFAULT REMINDER INTERVALS</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {settings.defaultNotifications.map(n => (
              <span key={n} style={{
                background: '#072ac8', color: '#fff', borderRadius: 20, padding: '4px 12px', fontSize: 12,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                {n} min
                <button onClick={() => removeNotif(n)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 12, padding: 0 }}>✕</button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="number"
              value={notifInput}
              onChange={e => setNotifInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addNotif()}
              placeholder="Add interval (min)"
            />
            <button className="btn-ghost" onClick={addNotif}>Add</button>
          </div>
        </div>
      </SettingSection>

      {/* Tags */}
      <SettingSection title="Color Tags">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {tags.map(tag => (
            <div key={tag.id}>
              {editingTag === tag.id ? (
                <div style={{
                  display: 'flex',
                  gap: 8,
                  alignItems: 'center',
                  padding: '10px 12px',
                  background: 'var(--bg-input)',
                  borderRadius: 10,
                }}>
                  <input
                    type="color"
                    value={tagColor}
                    onChange={e => setTagColor(e.target.value)}
                    style={{ width: 36, height: 36, padding: 2, cursor: 'pointer', border: 'none', borderRadius: 6 }}
                  />
                  <input value={tagName} onChange={e => setTagName(e.target.value)} style={{ flex: 1 }} />
                  <button className="btn-primary" onClick={saveTag} style={{ fontSize: 12, padding: '6px 12px' }}>Save</button>
                  <button className="btn-ghost" onClick={() => setEditingTag(null)} style={{ fontSize: 12, padding: '6px 10px' }}>✕</button>
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 14px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                }}>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', background: tag.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 13 }}>{tag.name}</span>
                  <button onClick={() => startEditTag(tag.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)' }}>✏️</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </SettingSection>

      {/* About */}
      <SettingSection title="About">
        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.8 }}>
          <div>MyCal 1.0</div>
          <div>Your personal life management calendar.</div>
          <div style={{ marginTop: 8 }}>Data stored locally on this device.</div>
        </div>
      </SettingSection>
    </div>
  )
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: 2, marginBottom: 10 }}>
        {title.toUpperCase()}
      </div>
      <div className="card" style={{ padding: '4px 0' }}>
        {children}
      </div>
    </div>
  )
}

function SettingRow({ label, description, children }: { label: string; description: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px',
      borderBottom: '1px solid var(--border)',
      gap: 12,
    }}>
      <div>
        {label && <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>}
        {description && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{description}</div>}
      </div>
      {children}
    </div>
  )
}

function Toggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        border: 'none',
        background: active ? '#072ac8' : 'var(--border)',
        cursor: 'pointer',
        position: 'relative',
        transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute',
        top: 2,
        left: active ? 22 : 2,
        width: 20,
        height: 20,
        borderRadius: '50%',
        background: '#fff',
        transition: 'left 0.2s',
      }} />
    </button>
  )
}
