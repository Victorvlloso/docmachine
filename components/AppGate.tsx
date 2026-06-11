'use client'
import { useState } from 'react'
import PasswordGate from './PasswordGate'

export default function AppGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false)

  if (unlocked) return <>{children}</>

  return <PasswordGate onUnlock={() => setUnlocked(true)} />
}
