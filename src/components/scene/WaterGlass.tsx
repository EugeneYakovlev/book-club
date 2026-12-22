'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

import { lathe, random } from './geometry'
import { GLASS_SHEEN, useGlassReflections } from './glass'
import { TABLE_TOP_Y, TABLEWARE } from './layout'
import { drawTexture } from './textures'

const H = 0.2
const R = H * (75 / 2 / 105)
const SCALE = (0.105 * TABLEWARE) / H
const MM = H / 105
const BASE = H * 0.13
const WALL = 0.004
const WATER_TOP = H * 0.72
const FACETS = 16
const FACET_TOP = 0.8
const NAPKIN = H * (120 / 105)
const NAPKIN_T = 0.003
const DROPS = 70

function round(y: number) {
  const t = y / H
  if (t > FACET_TOP + 0.02) return R
  return R * (0.86 + 0.12 * (t / FACET_TOP))
}

function facet(angle: number, y: number) {
  const t = y / H
  const strength = t < FACET_TOP - 0.03 ? 1 : t > FACET_TOP ? 0 : (FACET_TOP - t) / 0.03
  if (strength === 0) return 1
  const step = (Math.PI * 2) / FACETS
  const d = (((((angle / step) % 1) + 1) % 1) - 0.5) * step
  return 1 - (1 - Math.cos(Math.PI / FACETS) / Math.cos(d)) * strength
}

function outerAt(angle: number, y: number) {
  return round(y) * facet(angle, y)
}

function inner(y: number) {
  return round(Math.min(y, H * FACET_TOP)) * Math.cos(Math.PI / FACETS) - WALL
}

function glassGeometry() {
  const steps = 60
  const outside: THREE.Vector2[] = []
  for (let i = 0; i <= steps; i++) {
    const y = (H * i) / steps
    outside.push(new THREE.Vector2(round(y), y))
  }
  const inside: THREE.Vector2[] = []
  inside.push(new THREE.Vector2(R - WALL * 0.5, H + WALL * 0.35))
  for (let i = 20; i >= 0; i--) {
    const y = BASE + ((H - BASE) * i) / 20
    inside.push(new THREE.Vector2(i === 20 ? R - WALL : inner(y), y))
  }
  const profile = [new THREE.Vector2(0, 0), ...outside, ...inside, new THREE.Vector2(0, BASE)]
  return lathe(profile, FACETS * 8, facet, (j) => j >= 1 && j <= outside.length)
}

function facetSkin() {
  const steps = 24
  const from = H * 0.05
  const to = H * (FACET_TOP - 0.02)
  const profile: THREE.Vector2[] = []
  for (let i = 0; i <= steps; i++) {
    const y = from + ((to - from) * i) / steps
    profile.push(new THREE.Vector2(round(y) * 1.002, y))
  }
  return lathe(profile, FACETS * 8, facet)
}

function facetTexture() {
  const width = FACETS * 32
  const height = 128
  const texture = drawTexture(width, height, (ctx) => {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, width, height)
    for (let f = 0; f < FACETS; f++) {
      const x = f * 32
      const level = 0.25 + random(f + 40) * 0.45
      const gradient = ctx.createLinearGradient(x, 0, x + 32, 0)
      gradient.addColorStop(0, `rgba(255,255,255,${level})`)
      gradient.addColorStop(0.55, `rgba(255,255,255,${level * 0.3})`)
      gradient.addColorStop(1, 'rgba(255,255,255,0.05)')
      ctx.fillStyle = gradient
      ctx.fillRect(x, 0, 32, height)
      ctx.fillStyle = 'rgba(255,255,255,0.95)'
      ctx.fillRect(x, 0, 2, height)
    }
    const fade = ctx.createLinearGradient(0, 0, 0, height)
    fade.addColorStop(0, 'rgba(0,0,0,1)')
    fade.addColorStop(0.15, 'rgba(0,0,0,0)')
    fade.addColorStop(0.85, 'rgba(0,0,0,0)')
    fade.addColorStop(1, 'rgba(0,0,0,1)')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, width, height)
  })
  texture.anisotropy = 4
  return texture
}

function waterGeometry() {
  const steps = 16
  const bottom = BASE + 0.0006
  const profile = [new THREE.Vector2(0, bottom)]
  for (let i = 0; i <= steps; i++) {
    const y = bottom + ((WATER_TOP - bottom) * i) / steps
    profile.push(new THREE.Vector2(inner(y) - 0.0006, y))
  }
  const edge = inner(WATER_TOP) - 0.0006
  profile.push(new THREE.Vector2(edge, WATER_TOP + 0.0022))
  profile.push(new THREE.Vector2(edge - 0.0025, WATER_TOP + 0.0006))
  profile.push(new THREE.Vector2(edge - 0.007, WATER_TOP))
  profile.push(new THREE.Vector2(0, WATER_TOP))
  return new THREE.LatheGeometry(profile, 96)
}

function useDrops() {
  return useMemo(() => {
    const matrix = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    return Array.from({ length: DROPS }, (_, i) => {
      const angle = random(i + 700) * Math.PI * 2
      const y = BASE * 0.6 + random(i + 800) * (WATER_TOP - BASE * 0.6) * 0.97
      const r = outerAt(angle, y)
      const size = (0.5 + random(i + 900) ** 2 * 1.4) * MM
      const normal = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle))
      q.setFromUnitVectors(up, normal)
      matrix.compose(new THREE.Vector3(Math.sin(angle) * r, y, Math.cos(angle) * r), q, new THREE.Vector3(size, size * 0.45, size * 1.25))
      return matrix.clone()
    })
  }, [])
}

function napkinTexture() {
  const size = 512
  return drawTexture(size, size, (ctx) => {
    ctx.fillStyle = '#f6f3ec'
    ctx.fillRect(0, 0, size, size)
    for (let y = 10; y < size; y += 14) {
      for (let x = 10 + ((y / 14) % 2) * 7; x < size; x += 14) {
        ctx.fillStyle = `rgba(150,140,125,${0.07 + random(x * 3 + y) * 0.05})`
        ctx.fillRect(x, y, 2, 2)
      }
    }
    ctx.strokeStyle = 'rgba(140,128,110,0.28)'
    ctx.lineWidth = 3
    ctx.strokeRect(26, 26, size - 52, size - 52)
    ctx.lineWidth = 1.5
    ctx.strokeRect(38, 38, size - 76, size - 76)
    ctx.strokeStyle = 'rgba(120,110,95,0.18)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(size / 2, 0)
    ctx.lineTo(size / 2, size)
    ctx.moveTo(0, size / 2)
    ctx.lineTo(size, size / 2)
    ctx.stroke()
  })
}

export const WaterGlass = ({ position, rotation = 0 }: { position: [number, number]; rotation?: number }) => {
  const reflections = useGlassReflections()
  const napkin = useMemo(() => napkinTexture(), [])
  const stripes = useMemo(() => facetTexture(), [])
  const geometry = useMemo(() => ({ glass: glassGeometry(), water: waterGeometry(), skin: facetSkin() }), [])
  const drops = useDrops()

  return (
    <group position={[position[0], TABLE_TOP_Y, position[1]]} rotation-y={rotation} scale={SCALE}>
      <mesh position-y={NAPKIN_T / 2} rotation-y={0.42} receiveShadow>
        <boxGeometry args={[NAPKIN, NAPKIN_T, NAPKIN]} />
        <meshStandardMaterial map={napkin} color='#ffffff' roughness={0.95} />
      </mesh>

      <group position-y={NAPKIN_T}>
        <mesh geometry={geometry.water} renderOrder={1}>
          <meshPhysicalMaterial color='#cfe8ee' transparent opacity={0.1} roughness={0.02} envMap={reflections} envMapIntensity={0.6} depthWrite={false} />
        </mesh>
        <mesh geometry={geometry.water} renderOrder={2}>
          <meshPhysicalMaterial {...GLASS_SHEEN} envMap={reflections} />
        </mesh>
        <mesh geometry={geometry.glass} renderOrder={2} castShadow>
          <meshPhysicalMaterial
            color='#f2f6f5'
            transparent
            opacity={0.08}
            roughness={0.03}
            envMap={reflections}
            envMapIntensity={0.6}
            depthWrite={false}
            flatShading
          />
        </mesh>
        <mesh geometry={geometry.glass} renderOrder={3}>
          <meshPhysicalMaterial {...GLASS_SHEEN} envMapIntensity={1.6} envMap={reflections} flatShading />
        </mesh>
        <mesh geometry={geometry.skin} renderOrder={3}>
          <meshBasicMaterial map={stripes} color='#dfe9ec' transparent opacity={0.42} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <instancedMesh
          args={[undefined, undefined, DROPS]}
          renderOrder={3}
          ref={(mesh) => {
            if (!mesh) return
            drops.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
            mesh.instanceMatrix.needsUpdate = true
          }}
        >
          <sphereGeometry args={[1, 8, 6]} />
          <meshPhysicalMaterial color='#ffffff' transparent opacity={0.35} roughness={0.02} envMap={reflections} envMapIntensity={1.6} depthWrite={false} />
        </instancedMesh>
      </group>
    </group>
  )
}
