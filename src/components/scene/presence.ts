'use client'

import { useEffect, useState } from 'react'

export function usePresence(visible: boolean, exitMs = 320) {
  const [mounted, setMounted] = useState(visible)
  const [entered, setEntered] = useState(false)
  if (visible && !mounted) setMounted(true)

  useEffect(() => {
    if (visible) {
      const frame = requestAnimationFrame(() => setEntered(true))
      return () => cancelAnimationFrame(frame)
    }
    const timer = setTimeout(() => {
      setMounted(false)
      setEntered(false)
    }, exitMs)
    return () => clearTimeout(timer)
  }, [visible, exitMs])

  return { mounted, shown: visible && entered }
}
