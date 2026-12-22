'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import type { GlowTarget } from './types'
import { useSceneFocus } from './useSceneFocus'

export function useGlowLight<T extends THREE.Light>(base: number, glowing: number, only?: GlowTarget) {
  const ref = useRef<T>(null)
  const { glow, reducedMotion } = useSceneFocus()
  const lit = only ? glow === only : glow !== null

  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.intensity = THREE.MathUtils.damp(ref.current.intensity, lit ? glowing : base, reducedMotion ? 1000 : 5, delta)
  })

  return ref
}
