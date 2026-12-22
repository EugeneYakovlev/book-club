'use client'

import { useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import { gridGeometry, random } from './geometry'
import { drawTexture } from './textures'

const reflectionCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>()

export function useGlassReflections() {
  const gl = useThree((state) => state.gl)

  return useMemo(() => {
    const cached = reflectionCache.get(gl)
    if (cached) return cached
    const generator = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const texture = generator.fromScene(room, 0.04).texture
    room.dispose()
    generator.dispose()
    reflectionCache.set(gl, texture)
    return texture
  }, [gl])
}

export const GLASS_SHEEN = {
  color: '#000000',
  roughness: 0.03,
  metalness: 0,
  specularIntensity: 1,
  envMapIntensity: 0.9,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
} as const

export function wrapGeometry(radiusAt: (angle: number, y: number) => number, bottom: number, height: number, aspect: number, centreRadius: number) {
  const span = (height * aspect) / centreRadius

  return gridGeometry(48, 12, (u, v) => {
    const y = bottom + height * v
    const angle = -span / 2 + span * u
    const r = radiusAt(angle, y) + 0.0007
    return { position: [Math.sin(angle) * r, y, Math.cos(angle) * r], uv: [u, v] }
  })
}

export function gasTexture(seed = 1) {
  const texture = drawTexture(
    256,
    512,
    (ctx) => {
      const { width, height } = ctx.canvas
      let n = seed * 1000

      for (let trail = 0; trail < 14; trail++) {
        const x = random(n++) * width
        const from = height * (0.55 + random(n++) * 0.45)
        const to = height * random(n++) * 0.3
        for (let y = from; y > to; y -= 5 + random(n++) * 6) {
          ctx.fillStyle = `rgba(255,240,210,${0.18 + random(n++) * 0.25})`
          ctx.beginPath()
          ctx.arc(x + (random(n++) - 0.5) * 2, y, 0.6 + random(n++) * 0.9, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      for (let i = 0; i < 260; i++) {
        const r = 0.5 + random(n++) ** 3 * 2.4
        ctx.fillStyle = `rgba(255,244,220,${0.12 + random(n++) * 0.35})`
        ctx.beginPath()
        ctx.arc(random(n++) * width, random(n++) * height, r, 0, Math.PI * 2)
        ctx.fill()
      }
    },
    false
  )
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.set(3, 1)
  return texture
}
