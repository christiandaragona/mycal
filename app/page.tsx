'use client'

import { useEffect, useState } from 'react'
import { StoreProvider } from '@/lib/store'
import { getSettings } from '@/lib/storage'
import PinLock from '@/components/PinLock'
import AppShell from '@/components/AppShell'

export default function Home() {
  const [unlocked, setUnlocked] = useState(false)
  const [pinRequired, setPinRequired] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const settings = getSettings()
    setPinRequired(settings.pin.length === 4)
    setMounted(true)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  if (!mounted) return null

  if (pinRequired && !unlocked) {
    return <PinLock onUnlock={() => setUnlocked(true)} />
  }

  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  )
}
