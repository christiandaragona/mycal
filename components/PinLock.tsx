'use client'

import { useState, useEffect } from 'react'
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
        if (next.length === 4) {
          setConfirmPin('')
          setStep('confirm')
        }
      } else {
        const next = confirmPin + d
        setConfirmPin(next)
        if (next.length === 4) {
          if (next === pin) {
            const s = getSettings()
            saveSettings({ ...s, pin: next })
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
        if (checkPin(next)) {
          onUnlock()
        } else {
          triggerError()
          setPin('')
        }
      }
    }
  }

  const triggerError = () => {
    setError(true)
    setShake(true)
    setTimeout(() => { setError(false); setShake(false) }, 600)
  }

  const handleDelete = () => {
    if (step === 'confirm' && isSetup) {
      setConfirmPin(p => p.slice(0, -1))
    } else {
      setPin(p => p.slice(0, -1))
    }
  }

  const currentPin = step === 'confirm' ? confirmPin : pin
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫']

  return (
    <div
      data-theme={dark ? 'dark' : 'light'}
      style={{
        minHeight: '100dvh',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        fontFamily: "'JetBrains Mono', 'Courier New', monospace",
      }}
    >
      {/* Logo */}
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>📅</div>
        <div style={{ color: '#072ac8', fontSize: 20, fontWeight: 700, letterSpacing: 2 }}>
          MyCal 1.0
        </div>
      </div>

      {/* Label */}
      <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24, letterSpacing: 1 }}>
        {isSetup
          ? step === 'enter'
            ? 'CREATE A 4-DIGIT PIN'
            : 'CONFIRM YOUR PIN'
          : 'ENTER PIN'}
      </div>

      {/* Dots */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          marginBottom: 40,
          animation: shake ? 'shake 0.4s ease' : undefined,
        }}
      >
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: i < currentPin.length
                ? error ? '#ff0000' : '#072ac8'
                : 'var(--border)',
              transition: 'background 0.15s',
            }}
          />
        ))}
      </div>

      {/* Keypad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {digits.map((d, i) => {
          if (d === '') return <div key={i} />
          return (
            <button
              key={i}
              onClick={() => d === '⌫' ? handleDelete() : handleDigit(String(d))}
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'var(--bg-card)',
                color: 'var(--text)',
                fontSize: d === '⌫' ? 20 : 24,
                fontFamily: 'inherit',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.1s',
              }}
            >
              {d}
            </button>
          )
        })}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
      `}</style>
    </div>
  )
}
