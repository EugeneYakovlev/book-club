'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import { lathe, paintByHeight, random } from './geometry'
import { GLASS_SHEEN, gasTexture, useGlassReflections, wrapGeometry } from './glass'
import { TABLE_TOP_Y, TABLEWARE } from './layout'
import { useColorTexture } from './textures'
import { useSceneFocus } from './useSceneFocus'

const H = 0.3
const R = H * (98 / 2 / 120)
const SCALE = (0.12 * TABLEWARE) / H
const BASE = H * 0.07
const BEER_TOP = H * 0.86
const FOAM_TOP = H * 1.03
const BAND = 0.85

const DIMPLE_ROWS = 4
const DIMPLE_COLUMNS = 10
const DIMPLE_FROM = 0.06
const DIMPLE_TO = 0.83
const DIMPLE_DEPTH = 0.07

const SEGMENTS = 180
const LOGO_URL = '/images/scene/mug-logo.png'
const LOGO_BOTTOM = H * 0.36
const LOGO_HEIGHT = H * 0.32
const LOGO_ASPECT = 530 / 375

function barrel(y: number) {
  const t = Math.min(1, Math.max(0, y / H))
  if (t >= BAND) return 0.95
  if (t <= 0.5) return 0.8 + 0.2 * Math.sin((Math.PI / 2) * (t / 0.5))
  return 1 - 0.07 * ((t - 0.5) / (BAND - 0.5)) ** 2
}

function dimple(angle: number, y: number) {
  const t = y / H
  if (t < DIMPLE_FROM || t > DIMPLE_TO) return 0
  const rowF = ((t - DIMPLE_FROM) / (DIMPLE_TO - DIMPLE_FROM)) * DIMPLE_ROWS
  const row = Math.floor(rowF)
  const step = (Math.PI * 2) / DIMPLE_COLUMNS
  const shifted = angle / step + (row % 2) * 0.5
  const cellW = R * step
  const cellH = (H * (DIMPLE_TO - DIMPLE_FROM)) / DIMPLE_ROWS
  const dx = ((((shifted % 1) + 1) % 1) - 0.5) * cellW
  const dy = (rowF - row - 0.5) * cellH
  const s = Math.hypot(dx, dy) / (Math.min(cellW, cellH) * 0.5 * 0.97)
  if (s >= 1) return 0
  const fade = row === 0 ? Math.min(1, (rowF - 0.15) / 0.5) : 1
  return DIMPLE_DEPTH * Math.sqrt(1 - s * s) * Math.max(0, fade)
}

function outerAt(angle: number, y: number) {
  return R * barrel(y) * (1 - dimple(angle, y))
}

function innerAt(y: number) {
  const t = y / H
  return R * barrel(Math.min(y, H * (BAND - 0.01))) * (t > BAND ? 0.86 : t < 0.2 ? 0.8 + 0.04 * (t / 0.2) : 0.86)
}

function glassGeometry() {
  const steps = 140
  const outside: THREE.Vector2[] = []
  for (let i = 0; i <= steps; i++) {
    const y = (H * i) / steps
    outside.push(new THREE.Vector2(R * barrel(y), y))
  }
  const inside: THREE.Vector2[] = []
  for (let i = 40; i >= 0; i--) {
    const y = BASE + ((H - BASE) * i) / 40
    inside.push(new THREE.Vector2(innerAt(y), y))
  }
  const profile = [new THREE.Vector2(0, 0), ...outside, ...inside, new THREE.Vector2(0, BASE)]
  return lathe(
    profile,
    SEGMENTS,
    (angle, y) => 1 - dimple(angle, y),
    (j) => j >= 1 && j <= outside.length
  )
}

function liquidGeometry(bottom: number, top: number, inset: number) {
  const steps = 90
  const profile = [new THREE.Vector2(0, bottom)]
  for (let i = 0; i <= steps; i++) {
    const y = bottom + ((top - bottom) * i) / steps
    profile.push(new THREE.Vector2(innerAt(y) - inset, y))
  }
  profile.push(new THREE.Vector2(0, top))
  const geometry = new THREE.LatheGeometry(profile, SEGMENTS)
  const position = geometry.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    if (Math.hypot(v.x, v.z) < innerAt(v.y) - inset - 0.0005) continue
    const scale = 1 - dimple(Math.atan2(v.x, v.z), v.y) * 1.1
    position.setXYZ(i, v.x * scale, v.y, v.z * scale)
  }
  geometry.computeVertexNormals()
  return paintByHeight(geometry, bottom, top, '#5a3000', '#c88a04', (t) => THREE.MathUtils.clamp(t, 0, 1) ** 0.35)
}

function foamGeometry() {
  const rim = innerAt(H) - 0.0008
  const profile: THREE.Vector2[] = [new THREE.Vector2(0, BEER_TOP), new THREE.Vector2(innerAt(BEER_TOP) - 0.0008, BEER_TOP), new THREE.Vector2(rim, H)]
  const steps = 12
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const r = (rim + 0.003) * Math.cos((t * Math.PI) / 2) ** 0.3
    profile.push(new THREE.Vector2(Math.max(r, 0.0001), H + (FOAM_TOP - H) * Math.sin((t * Math.PI) / 2) ** 0.6))
  }
  const geometry = new THREE.LatheGeometry(profile, 72)
  const position = geometry.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i)
    if (v.y <= H) continue
    const bump = 1 + 0.03 * Math.sin(v.x * 110 + 1.3) * Math.cos(v.z * 95) + 0.02 * Math.sin(v.x * 330) * Math.sin(v.z * 290)
    position.setXYZ(i, v.x, H + (v.y - H) * bump, v.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

function handleGeometry() {
  const curve = new THREE.CatmullRomCurve3(
    [
      [-0.86, 0.79],
      [-1.2, 0.8],
      [-1.52, 0.72],
      [-1.66, 0.52],
      [-1.55, 0.32],
      [-1.25, 0.21],
      [-0.84, 0.19]
    ].map(([x, y]) => new THREE.Vector3(R * x, H * y, 0))
  )
  return new THREE.TubeGeometry(curve, 80, R * 0.11, 18, false)
}

const BUBBLES = 70

const Bubbles = () => {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { reducedMotion } = useSceneFocus()
  const seeds = useMemo(
    () =>
      Array.from({ length: BUBBLES }, (_, i) => ({
        angle: random(i) * Math.PI * 2,
        radius: Math.sqrt(random(i + 100)) * 0.82,
        start: random(i + 200),
        speed: 0.18 + random(i + 300) * 0.25,
        size: 0.0007 + random(i + 400) * 0.0009
      })),
    []
  )
  const matrix = useMemo(() => new THREE.Matrix4(), [])

  useFrame((state) => {
    if (!mesh.current) return
    const time = reducedMotion ? 0 : state.clock.elapsedTime
    seeds.forEach((seed, i) => {
      const t = (seed.start + time * seed.speed * 0.3) % 1
      const y = BASE + 0.004 + (BEER_TOP - BASE - 0.008) * t
      const r = innerAt(y) * seed.radius
      const wobble = Math.sin(time * 3 + i) * 0.001
      matrix.makeScale(seed.size, seed.size, seed.size)
      matrix.setPosition(Math.sin(seed.angle) * r + wobble, y, Math.cos(seed.angle) * r)
      mesh.current?.setMatrixAt(i, matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, BUBBLES]} renderOrder={1}>
      <sphereGeometry args={[1, 6, 4]} />
      <meshBasicMaterial color='#ffe7b0' transparent opacity={0.35} depthWrite={false} />
    </instancedMesh>
  )
}

export const BeerMug = ({ position, rotation = 0, lift = 0 }: { position: [number, number]; rotation?: number; lift?: number }) => {
  const reflections = useGlassReflections()
  const logo = useColorTexture(LOGO_URL, 4)
  const gas = useMemo(() => gasTexture(1), [])

  const geometry = useMemo(
    () => ({
      glass: glassGeometry(),
      beer: liquidGeometry(BASE + 0.001, BEER_TOP, 0.0008),
      foam: foamGeometry(),
      handle: handleGeometry(),
      logo: wrapGeometry(outerAt, LOGO_BOTTOM, LOGO_HEIGHT, LOGO_ASPECT, R),
      gas: liquidGeometry(BASE + 0.004, BEER_TOP - 0.002, 0.002)
    }),
    []
  )

  return (
    <group position={[position[0], TABLE_TOP_Y + lift, position[1]]} rotation-y={rotation} scale={SCALE}>
      <mesh geometry={geometry.beer} castShadow>
        <meshPhysicalMaterial
          vertexColors
          transparent
          opacity={0.95}
          emissive='#8a5000'
          emissiveIntensity={0.45}
          roughness={0.35}
          envMap={reflections}
          envMapIntensity={0.05}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={geometry.gas} renderOrder={1}>
        <meshBasicMaterial map={gas} color='#ffe2a0' transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <Bubbles />
      <mesh geometry={geometry.foam} castShadow>
        <meshStandardMaterial color='#fbf6ea' roughness={1} />
      </mesh>
      <mesh geometry={geometry.glass} renderOrder={2}>
        <meshPhysicalMaterial color='#f2f6f5' transparent opacity={0.035} roughness={0.04} envMap={reflections} envMapIntensity={0.3} depthWrite={false} />
      </mesh>
      <mesh geometry={geometry.glass} renderOrder={3}>
        <meshPhysicalMaterial {...GLASS_SHEEN} envMap={reflections} />
      </mesh>
      <mesh geometry={geometry.handle} renderOrder={2} castShadow>
        <meshPhysicalMaterial color='#eef4f2' transparent opacity={0.22} roughness={0.04} envMap={reflections} envMapIntensity={0.6} depthWrite={false} />
      </mesh>
      <mesh geometry={geometry.handle} renderOrder={3}>
        <meshPhysicalMaterial {...GLASS_SHEEN} envMap={reflections} />
      </mesh>
      <mesh geometry={geometry.logo} renderOrder={3}>
        <meshStandardMaterial
          map={logo}
          transparent
          alphaTest={0.02}
          roughness={0.35}
          metalness={0.15}
          envMap={reflections}
          envMapIntensity={0.4}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
