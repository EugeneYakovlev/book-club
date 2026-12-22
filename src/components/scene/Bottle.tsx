'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

import { gridGeometry, radiusOn, traceOutline } from './geometry'
import { GLASS_SHEEN, useGlassReflections, wrapGeometry } from './glass'
import { TABLE_TOP_Y, TABLEWARE } from './layout'
import { useColorTexture } from './textures'

const H = 0.4
const R = H * (67.5 / 2 / 191)
const SCALE = (0.191 * TABLEWARE) / H
const MM = H / 191
const CAP_OFFSET = [0.14, 0.24] as const

const OUTLINE: [number, number][] = [
  [0, 0.6],
  [0.012, 0.76],
  [0.03, 0.85],
  [0.06, 0.91],
  [0.1, 0.945],
  [0.2, 0.955],
  [0.45, 0.95],
  [0.57, 0.945],
  [0.6, 0.905],
  [0.63, 0.81],
  [0.66, 0.62],
  [0.685, 0.5],
  [0.72, 0.46],
  [0.8, 0.405],
  [0.885, 0.335],
  [0.905, 0.33],
  [0.92, 0.37],
  [0.955, 0.36],
  [0.985, 0.35],
  [1, 0.31]
]
const HOOPS = [0.115, 0.17, 0.48, 0.535]

function hoops(t: number) {
  return HOOPS.reduce((height, at) => height + 0.045 * Math.exp(-(((t - at) / 0.011) ** 2)), 0)
}

const OUTSIDE = traceOutline(OUTLINE, 260).map((point) => new THREE.Vector2(R * (point.x + hoops(point.y)), H * point.y))

const radiusAt = (y: number) => radiusOn(OUTSIDE, y)

function bottleGeometry() {
  const profile = [new THREE.Vector2(0, 0), ...OUTSIDE, new THREE.Vector2(R * 0.24, H), new THREE.Vector2(R * 0.24, H * 0.9), new THREE.Vector2(0, H * 0.9)]
  const geometry = new THREE.LatheGeometry(profile, 96)
  geometry.computeVertexNormals()
  return geometry
}

const LABELS = {
  front: { url: '/images/scene/bottle-label-front.webp', aspect: 856 / 338, bottom: 0.19, height: 0.23 },
  back: { url: '/images/scene/bottle-label-back.webp', aspect: 707 / 361, bottom: 0.205, height: 0.2 },
  neck: { url: '/images/scene/bottle-label-neck.webp', bottom: 0.73, top: 0.905 }
}
const NECK_ART = { width: 790, height: 320, cx: 395, cy: -715, inner: 774, outer: 1027, halfAngle: 0.42 }

function neckLabelGeometry() {
  const { width, height, cx, cy, inner, outer, halfAngle } = NECK_ART
  const bottom = H * LABELS.neck.bottom
  const top = H * LABELS.neck.top
  const slant = Math.hypot(top - bottom, radiusAt(bottom) - radiusAt(top))
  const pixels = (outer - inner) / slant
  const natural = (halfAngle * outer) / (radiusAt(bottom) * pixels)
  const squeeze = Math.min(1, (Math.PI * 0.97) / natural)

  return gridGeometry(64, 10, (u, v) => {
    const y = bottom + (top - bottom) * v
    const d = outer + (inner - outer) * v
    const r = radiusAt(y)
    const alpha = -halfAngle + 2 * halfAngle * u
    const angle = ((alpha * d) / (r * pixels)) * squeeze
    return {
      position: [Math.sin(angle) * (r + 0.0006), y, Math.cos(angle) * (r + 0.0006)],
      uv: [(cx + d * Math.sin(alpha)) / width, 1 - (cy + d * Math.cos(alpha)) / height]
    }
  })
}

function bodyLabelGeometry({ bottom, height, aspect }: { bottom: number; height: number; aspect: number }) {
  return wrapGeometry((_, y) => radiusAt(y), H * bottom, H * height, aspect, radiusAt(H * (bottom + height / 2)))
}

function capGeometry() {
  const radius = 13 * MM
  const height = 6 * MM
  const geometry = new THREE.CylinderGeometry(radius, radius * 1.06, height, 84, 3, false)
  const position = geometry.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    if (v.y > height / 2 - 0.0001) continue
    const r = Math.hypot(v.x, v.z)
    if (r < radius * 0.9) continue
    const pleat = 1 + 0.06 * Math.max(0, Math.cos(Math.atan2(v.x, v.z) * 21))
    position.setXYZ(i, v.x * pleat, v.y, v.z * pleat)
  }
  geometry.computeVertexNormals()
  return geometry
}

export const Bottle = ({ position, rotation = 0, lift = 0 }: { position: [number, number]; rotation?: number; lift?: number }) => {
  const reflections = useGlassReflections()
  const geometry = useMemo(
    () => ({
      bottle: bottleGeometry(),
      cap: capGeometry(),
      front: bodyLabelGeometry(LABELS.front),
      back: bodyLabelGeometry(LABELS.back),
      neck: neckLabelGeometry()
    }),
    []
  )
  const labels = [useColorTexture(LABELS.front.url, 8), useColorTexture(LABELS.back.url, 8), useColorTexture(LABELS.neck.url, 8)]

  return (
    <group position={[position[0], TABLE_TOP_Y + lift, position[1]]} rotation-y={rotation} scale={SCALE}>
      <mesh geometry={geometry.bottle} castShadow>
        <meshPhysicalMaterial
          color='#2a0f06'
          emissive='#4a1405'
          emissiveIntensity={0.3}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMap={reflections}
          envMapIntensity={0.35}
        />
      </mesh>
      <mesh geometry={geometry.bottle} renderOrder={3}>
        <meshPhysicalMaterial {...GLASS_SHEEN} envMapIntensity={0.7} envMap={reflections} />
      </mesh>
      {(
        [
          [geometry.front, labels[0], 0],
          [geometry.back, labels[1], Math.PI],
          [geometry.neck, labels[2], 0]
        ] as const
      ).map(([shape, map, turn], i) => (
        <mesh key={i} geometry={shape} rotation-y={turn}>
          <meshStandardMaterial map={map} alphaTest={0.4} roughness={0.55} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <group rotation-y={-rotation}>
        <mesh
          geometry={geometry.cap}
          position={[CAP_OFFSET[0] / SCALE, 3 * MM - lift / SCALE, CAP_OFFSET[1] / SCALE]}
          rotation={[Math.PI, 0.7, 0.12]}
          castShadow
        >
          <meshStandardMaterial color='#c9a043' metalness={0.9} roughness={0.3} envMap={reflections} envMapIntensity={1} />
        </mesh>
      </group>
    </group>
  )
}
