'use client'

import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

import { BOARD_SHOT } from './layout'
import type { FocusTarget } from './types'
import { useSceneFocus } from './useSceneFocus'

interface Shot {
  position: [number, number, number]
  look: [number, number, number]
}

export const SHOTS: Record<FocusTarget, Shot> = {
  table: { position: [0, 2.45, 4.1], look: [0, 1.05, -0.9] },
  book: { position: [0, 1.55, 2.95], look: [0, 1.38, 0] },
  shelf: { position: [1.05, 1.62, -0.45], look: [-0.2, 1.48, -3.3] },
  board: BOARD_SHOT
}

const PARALLAX = { x: 0.35, y: 0.18 }

export const CameraRig = () => {
  const { focus, lean: leanRef, reducedMotion } = useSceneFocus()
  const size = useThree((state) => state.size)
  const vectors = useRef({
    look: new THREE.Vector3(...SHOTS.table.look),
    goal: new THREE.Vector3(),
    goalLook: new THREE.Vector3(),
    tmp: new THREE.Vector3()
  })

  useFrame((state, delta) => {
    const camera = state.camera
    const { look, goal, goalLook, tmp } = vectors.current
    const shot = SHOTS[focus]
    const pullBack = focus === 'table' && size.width < size.height ? 1.55 : 1

    goal.set(shot.position[0], shot.position[1] * (pullBack > 1 ? 1.12 : 1), shot.position[2] * pullBack)
    goalLook.set(...shot.look)

    const lean = leanRef.current.armed ?? leanRef.current.hover
    if (lean && focus === 'table') {
      tmp
        .set(...lean)
        .sub(goal)
        .multiplyScalar(0.22)
      goal.add(tmp)
      goalLook.add(tmp)
    }

    if (!reducedMotion) {
      const strength = focus === 'table' ? 1 : 0.35
      goal.x += state.pointer.x * PARALLAX.x * strength
      goal.y += state.pointer.y * PARALLAX.y * strength
    }

    if (reducedMotion) {
      camera.position.copy(goal)
      look.copy(goalLook)
    } else {
      const speed = 2.6
      camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.x, speed, delta)
      camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.y, speed, delta)
      camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.z, speed, delta)
      look.x = THREE.MathUtils.damp(look.x, goalLook.x, speed, delta)
      look.y = THREE.MathUtils.damp(look.y, goalLook.y, speed, delta)
      look.z = THREE.MathUtils.damp(look.z, goalLook.z, speed, delta)
    }

    camera.lookAt(look)
  })

  return null
}
