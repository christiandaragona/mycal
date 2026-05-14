'use client'

import { useState, useEffect } from 'react'
import { Calendar, Delete } from 'lucide-react'
import { checkPin, getSettings, saveSettings } from '@/lib/storage'

interface Props {
  onUnlock: () => void
}

export default function PinLock({ onUnlock }: Props) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)
  const [isSetup, setIsSetup] = useState(false)
  const [confirmPin, setConfirmPin] = useState('')
  const [step, setStep] = useState<'enter' | 'confirm'>('enter')
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const s = getSettings()
    setIsSetup(s.pin.length !== 4)
    setDark(s.darkMode)
  }, [])

  const handleDigit = (d: string) => {
    if (isSetup) {
      if (step === 'enter') {
        const next = pin + d
        setPin(next)
        if (next.length === 4) { setStep('confirm'); setConfirmPin('') }
      } else {
        const next = confirmPin + d
        setConfirmPin(next)
        if (next.length === 4) {
          if (next === pin) {
            saveSettings({ ...getSettings(), pin: next })
            onUnlock()
          } else {
            triggerError()
            setStep('enter')
            setPin('')
            setConfirmPin('')
          }
        }
      }
    } else {
      const next = pin + d
      setPin(next)
      if (next.length === 4) {
        if (checkPin(next)) onUnlock()
        else { triggerError(); setPin('') }
      }
    }
  }

  const triggerError = () => {
    setError(true); setShake(true)
    setTimeout(() => { setError(false); setShake(false) }, 600)
  }

  const handleDelete = () => {
    if (step === 'confirm' && isSetup) setConfirmPin(p => p.slice(0, -1))
    else setPin(p => p.slice(0, -1))
  }

  const currentPin = step === 'confirm' ? confirmPin : pin
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'del'] as const

  return (
    <div data-theme={dark ? 'dark' : 'light'} style={{
      minHeight: '100dvh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
      gap: 0,
    }}>
      {/* Logo */}
      <div style={{ marginBottom: 48, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 56,
          height: 56,
          border: '1px solid #072ac8',
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Calendar size={26} color="#072ac8" strokeWidth={1.5} />
        </div>
        <span style={{ color: '#072ac8', fontSize: 11, fontWeight: 700, letterSpacing: 3 }}>MYCAL 1.0</span>
      </div>

      {/* Label */}
      <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 28, letterSpacing: 2 }}>
        {isSetup ? (step === 'enter' ? 'CREATE PIN' : 'CONFIRM PIN') : 'ENTER PIN'}
      </div>

      {/* Dots */}
      <div style={{
        display: 'flex',
        gap: 14,
        marginBottom: 44,
        animation: shake ? 'shake 0.4s ease' : undefined,
      }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            border: `1px solid ${error ? '#ff0000' : i < currentPin.length ? '#072ac8' : 'var(--border)'}`,
            background: i < currentPin.length ? (error ? '#ff0000' : '#072ac8') : 'transparent',
            transition: 'all 0.12s',
          }} />
        ))}
      </div>

      {/* Keypad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {digits.map((d, i) => {
          if (d === null) return <div key={i} />
          return (
            <button
              key={i}
              onClick={() => d === 'del' ? handleDelete() : handleDigit(String(d))}
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: d === 'del' ? 13 : 20,
                fontFamily: 'inherit',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'border-color 0.12s, background 0.12s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#072ac8' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)' }}
            >
              {d === 'del' ? <Delete size={18} strokeWidth={1.5} /> : d}
            </button>
          )
        })}
      </div>

      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  )
}
