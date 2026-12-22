'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { ThreeEvent } from '@react-three/fiber'

import type { FocusTarget, GlowTarget, Vec3 } from './types'

interface SceneFocus {
  focus: FocusTarget
  lean: RefObject<{ hover: Vec3 | null; armed: Vec3 | null }>
  armed: string | null
  area: FocusTarget | null
  glow: GlowTarget | null
  isTouch: boolean
  reducedMotion: boolean
  setPeek: (point: Vec3 | null) => void
  arm: (id: string | null, pin?: FocusTarget, peek?: Vec3) => void
  enterArea: (target: FocusTarget) => void
  dismiss: () => void
  setGlow: (target: GlowTarget | null) => void
  setHoverCursor: (on: boolean) => void
}

const SceneFocusContext = createContext<SceneFocus | null>(null)

interface ProviderProps {
  children: React.ReactNode
  isTouch: boolean
  reducedMotion: boolean
}

export const SceneFocusProvider = ({ children, isTouch, reducedMotion }: ProviderProps) => {
  const [focus, setFocus] = useState<FocusTarget>('table')
  const lean = useRef<{ hover: Vec3 | null; armed: Vec3 | null }>({ hover: null, armed: null })
  const [armed, setArmed] = useState<string | null>(null)
  const [area, setArea] = useState<FocusTarget | null>(null)
  const [glow, setGlow] = useState<GlowTarget | null>(null)
  const areaRef = useRef<FocusTarget | null>(null)
  const armedRef = useRef<string | null>(null)

  const arm = useCallback((id: string | null, pin?: FocusTarget, point?: Vec3) => {
    setArmed(id)
    armedRef.current = id
    lean.current.armed = id !== null ? point ?? null : null
    document.body.style.cursor = ''
    setFocus(id !== null && pin ? pin : areaRef.current ?? 'table')
  }, [])

  const enterArea = useCallback(
    (target: FocusTarget) => {
      areaRef.current = target
      setArea(target)
      setGlow(null)
      arm(null)
    },
    [arm]
  )

  const dismiss = useCallback(() => {
    if (armedRef.current !== null) {
      arm(null)
      return
    }
    if (areaRef.current !== null) {
      areaRef.current = null
      setArea(null)
      document.body.style.cursor = ''
      setFocus('table')
    }
  }, [arm])

  const setPeek = useCallback((point: Vec3 | null) => {
    lean.current.hover = point
  }, [])

  const setHoverCursor = useCallback((on: boolean) => {
    document.body.style.cursor = on ? 'pointer' : ''
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dismiss])

  useEffect(
    () => () => {
      document.body.style.cursor = ''
    },
    []
  )

  const value = useMemo(
    () => ({ focus, lean, armed, area, glow, isTouch, reducedMotion, setPeek, arm, enterArea, dismiss, setGlow, setHoverCursor }),
    [focus, armed, area, glow, isTouch, reducedMotion, setPeek, arm, enterArea, dismiss, setHoverCursor]
  )

  return <SceneFocusContext.Provider value={value}>{children}</SceneFocusContext.Provider>
}

export function useSceneFocus() {
  const context = useContext(SceneFocusContext)

  if (!context) throw new Error('useSceneFocus must be used inside SceneFocusProvider')

  return context
}

interface InteractiveOptions {
  peek?: Vec3
  openFocus?: FocusTarget
}

export function useInteractive(id: string, { peek, openFocus }: InteractiveOptions = {}) {
  const { armed, area, arm, setPeek, setHoverCursor } = useSceneFocus()
  const [hovered, setHovered] = useState(false)
  const isArmed = armed === id

  const [wasArmed, setWasArmed] = useState(isArmed)
  if (wasArmed !== isArmed) {
    setWasArmed(isArmed)
    if (!isArmed) setHovered(false)
  }

  const outside = area !== null && openFocus !== area && !isArmed

  const handlers = {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      if (event.pointerType === 'touch') return
      setHovered(true)
      setHoverCursor(true)
      if (peek) setPeek(peek)
    },
    onPointerOut: (event: ThreeEvent<PointerEvent>) => {
      if (event.pointerType === 'touch') return
      setHovered(false)
      setHoverCursor(false)
      if (peek) setPeek(null)
    },
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      arm(isArmed ? null : id, openFocus, isArmed ? undefined : peek)
    }
  }

  const shownHover = hovered && !outside

  return { hovered: shownHover, armed: isArmed, active: shownHover || isArmed, handlers: outside ? {} : handlers }
}
