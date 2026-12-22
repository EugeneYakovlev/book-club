'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

import { lathe, paintByHeight, radiusOn, smooth, traceOutline } from './geometry'
import { GLASS_SHEEN, useGlassReflections, wrapGeometry } from './glass'
import { TABLE_TOP_Y, TABLEWARE } from './layout'
import { useColorTexture } from './textures'

const H = 0.34
const R = H * (86 / 2 / 160)
const SCALE = (0.16 * TABLEWARE) / H
const BASE = H * 0.07
const WALL = 0.0035
const STOUT_TOP = H * 0.9
const HEAD_TOP = H * 1.012

const OUTLINE: [number, number][] = [
  [0, 0.77],
  [0.03, 0.8],
  [0.09, 0.81],
  [0.134, 0.808],
  [0.252, 0.81],
  [0.312, 0.825],
  [0.43, 0.88],
  [0.549, 0.94],
  [0.727, 1],
  [0.876, 1],
  [1, 0.982]
]

const DENT = { top: 0.64, tip: 0.17, halfAngle: 1.05, depth: 0.07 }
const LOGO_URL = '/images/scene/stout-logo.webp'
const LOGO_BOTTOM = H * 0.68
const LOGO_HEIGHT = H * 0.18
const LOGO_ASPECT = 1200 / 613

const POINTS = traceOutline(OUTLINE, 200)

function outer(y: number) {
  return R * radiusOn(POINTS, y / H)
}

function dent(angle: number, y: number) {
  const t = y / H
  if (t <= DENT.tip || t >= DENT.top) return 0
  const a = Math.atan2(Math.sin(angle), Math.cos(angle))
  const half = DENT.halfAngle * ((t - DENT.tip) / (DENT.top - DENT.tip)) ** 0.55
  const across = 1 - Math.abs(a) / half
  if (across <= 0) return 0
  return DENT.depth * smooth(across / 0.3) * smooth((DENT.top - t) / 0.06) * smooth((t - DENT.tip) / 0.04)
}

function dented(profile: THREE.Vector2[]) {
  return lathe(
    profile,
    128,
    (angle, y) => 1 - dent(angle, y),
    (j) => j > 0 && j < profile.length - 1
  )
}

function glassGeometry() {
  const steps = 120
  const profile = [new THREE.Vector2(0, 0)]
  for (let i = 0; i <= steps; i++) {
    const y = (H * i) / steps
    profile.push(new THREE.Vector2(outer(y), y))
  }
  for (let i = steps; i >= 0; i--) {
    const y = BASE + ((H - BASE) * i) / steps
    profile.push(new THREE.Vector2(outer(y) - WALL, y))
  }
  profile.push(new THREE.Vector2(0, BASE))
  return dented(profile)
}

function stoutGeometry() {
  const steps = 90
  const bottom = BASE + 0.0008
  const profile = [new THREE.Vector2(0, bottom)]
  for (let i = 0; i <= steps; i++) {
    const y = bottom + ((STOUT_TOP - bottom) * i) / steps
    profile.push(new THREE.Vector2(outer(y) - WALL - 0.0006, y))
  }
  profile.push(new THREE.Vector2(0, STOUT_TOP))
  return paintByHeight(dented(profile), bottom, STOUT_TOP, '#0d0605', '#5a2312', (t) => smooth((t - 0.72) / 0.28))
}

function headGeometry() {
  const steps = 12
  const profile = [new THREE.Vector2(0, STOUT_TOP)]
  for (let i = 0; i <= steps; i++) {
    const y = STOUT_TOP + ((H - STOUT_TOP) * i) / steps
    profile.push(new THREE.Vector2(outer(y) - WALL - 0.0006, y))
  }
  const rim = outer(H) - WALL - 0.0006
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    profile.push(new THREE.Vector2(rim * Math.cos((t * Math.PI) / 2) ** 0.25, H + (HEAD_TOP - H) * Math.sin((t * Math.PI) / 2)))
  }
  profile.push(new THREE.Vector2(0, HEAD_TOP))
  return new THREE.LatheGeometry(profile, 96)
}

export const StoutPint = ({ position, rotation = 0, lift = 0 }: { position: [number, number]; rotation?: number; lift?: number }) => {
  const reflections = useGlassReflections()
  const logo = useColorTexture(LOGO_URL, 8)
  const geometry = useMemo(
    () => ({
      glass: glassGeometry(),
      stout: stoutGeometry(),
      head: headGeometry(),
      logo: wrapGeometry((_, y) => outer(y), LOGO_BOTTOM, LOGO_HEIGHT, LOGO_ASPECT, outer(LOGO_BOTTOM + LOGO_HEIGHT / 2))
    }),
    []
  )

  return (
    <group position={[position[0], TABLE_TOP_Y + lift, position[1]]} rotation-y={rotation} scale={SCALE}>
      <mesh geometry={geometry.stout} castShadow>
        <meshPhysicalMaterial
          vertexColors
          emissive='#1e0703'
          emissiveIntensity={0.4}
          roughness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMap={reflections}
          envMapIntensity={0.3}
        />
      </mesh>
      <mesh geometry={geometry.head} castShadow>
        <meshStandardMaterial color='#efe4cc' roughness={0.9} />
      </mesh>
      <mesh geometry={geometry.glass} renderOrder={2}>
        <meshPhysicalMaterial color='#f2f6f5' transparent opacity={0.06} roughness={0.03} envMap={reflections} envMapIntensity={0.4} depthWrite={false} />
      </mesh>
      <mesh geometry={geometry.glass} renderOrder={3}>
        <meshPhysicalMaterial {...GLASS_SHEEN} envMapIntensity={1.3} envMap={reflections} />
      </mesh>
      <mesh geometry={geometry.logo} renderOrder={4}>
        <meshStandardMaterial map={logo} transparent alphaTest={0.05} roughness={0.4} metalness={0.1} depthWrite={false} />
      </mesh>
    </group>
  )
}
