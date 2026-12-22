'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

import { random } from './geometry'
import { BOARD, SCENE_FONT } from './layout'
import { drawTexture, useColorTexture } from './textures'
import type { SceneBook } from './types'
import { useSceneFocus } from './useSceneFocus'

const HEIGHT = 1.2
const SPREAD = 0.3
const LEG = Math.hypot(HEIGHT, SPREAD)
const TILT = Math.atan2(SPREAD, HEIGHT)
const WIDTH = 0.66
const STILE = 0.045
const DEPTH = 0.03
const SLATE_BOTTOM = 0.46
const SLATE_TOP = LEG - 0.07
const SLATE_W = WIDTH - STILE * 2
const SLATE_H = SLATE_TOP - SLATE_BOTTOM

const TITLE_WIDTH = SLATE_W - 0.085 - 0.14

const CHALK = '#f1ede3'
const CHALK_YELLOW = '#f3d98b'
const CHALK_PINK = '#f5c2c8'

function slateTexture() {
  const width = 512
  const height = Math.round((512 * SLATE_H) / SLATE_W)
  return drawTexture(width, height, (ctx) => {
    ctx.fillStyle = '#242826'
    ctx.fillRect(0, 0, width, height)
    for (let i = 0; i < 40; i++) {
      const x = random(i + 11) * width
      const y = random(i + 37) * height
      const r = 40 + random(i + 59) * 140
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, r)
      cloud.addColorStop(0, `rgba(220,225,215,${0.03 + random(i + 71) * 0.05})`)
      cloud.addColorStop(1, 'rgba(220,225,215,0)')
      ctx.fillStyle = cloud
      ctx.fillRect(0, 0, width, height)
    }
    ctx.strokeStyle = 'rgba(230,232,225,0.05)'
    for (let i = 0; i < 14; i++) {
      ctx.lineWidth = 18 + random(i + 90) * 30
      ctx.beginPath()
      const y = random(i + 120) * height
      ctx.moveTo(-20, y)
      ctx.bezierCurveTo(width * 0.3, y - 60, width * 0.6, y + 60, width + 20, y - 20)
      ctx.stroke()
    }
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = `rgba(235,235,225,${0.04 + random(i + 300) * 0.08})`
      ctx.fillRect(random(i + 500) * width, random(i + 900) * height, 1, 1)
    }
  })
}

function starShape(outer: number) {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : outer * 0.45
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  return new THREE.ShapeGeometry(shape)
}

function flourishGeometry() {
  const curve = new THREE.CatmullRomCurve3(
    [
      [-0.2, 0.004],
      [-0.08, -0.006],
      [0.05, 0.003],
      [0.17, -0.004],
      [0.22, 0.006]
    ].map(([x, y]) => new THREE.Vector3(x, y, 0))
  )
  return new THREE.TubeGeometry(curve, 40, 0.0028, 6, false)
}

const Chalk = ({ children, color = CHALK, ...props }: React.ComponentProps<typeof Text>) => (
  <Text font={SCENE_FONT} color={color} anchorY='middle' {...props}>
    {children}
    <meshBasicMaterial color={color as string} transparent opacity={0.9} toneMapped={false} />
  </Text>
)

const Writing = ({ books }: { books: SceneBook[] }) => {
  const top = useMemo(() => [...books].sort((a, b) => b.average - a.average).slice(0, 5), [books])
  const star = useMemo(() => starShape(0.017), [])
  const flourish = useMemo(() => flourishGeometry(), [])
  const rows = top.map((_, i) => 0.085 - i * 0.094)

  return (
    <group position={[0, SLATE_BOTTOM + SLATE_H / 2, DEPTH / 2 + 0.002]}>
      <Chalk position={[0, 0.278, 0]} fontSize={0.092} anchorX='center'>
        Рейтинг
      </Chalk>
      <Chalk position={[0, 0.19, 0]} fontSize={0.05} anchorX='center' color={CHALK_YELLOW}>
        чотирьох вальтів
      </Chalk>
      <mesh geometry={flourish} position={[0, 0.148, 0]}>
        <meshBasicMaterial color={CHALK} transparent opacity={0.75} toneMapped={false} />
      </mesh>

      {top.map((book, i) => (
        <group key={book.id} position={[0, rows[i], 0]}>
          <Chalk position={[-SLATE_W / 2 + 0.035, 0, 0]} fontSize={0.056} anchorX='left' color={CHALK_YELLOW}>
            {`${book.place}.`}
          </Chalk>
          <Chalk position={[-SLATE_W / 2 + 0.085, 0, 0]} fontSize={0.042} lineHeight={0.95} maxWidth={TITLE_WIDTH} anchorX='left'>
            {book.title}
          </Chalk>
          <Chalk position={[SLATE_W / 2 - 0.058, 0, 0]} fontSize={0.05} anchorX='right' color={CHALK_PINK}>
            {book.average.toFixed(2)}
          </Chalk>
          <mesh geometry={star} position={[SLATE_W / 2 - 0.036, 0.002, 0]}>
            <meshBasicMaterial color={CHALK_YELLOW} transparent opacity={0.85} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

const Face = ({ wood, children }: { wood: THREE.Texture; children?: React.ReactNode }) => {
  const material = <meshStandardMaterial map={wood} color='#9a6440' roughness={0.6} />

  return (
    <>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (WIDTH / 2 - STILE / 2), LEG / 2, 0]} castShadow>
          <boxGeometry args={[STILE, LEG, DEPTH]} />
          {material}
        </mesh>
      ))}
      <mesh position={[0, SLATE_TOP + 0.035, 0]} castShadow>
        <boxGeometry args={[WIDTH, 0.07, DEPTH]} />
        {material}
      </mesh>
      <mesh position={[0, SLATE_BOTTOM - 0.03, 0]} castShadow>
        <boxGeometry args={[WIDTH, 0.06, DEPTH]} />
        {material}
      </mesh>
      {children}
    </>
  )
}

const LAMP = {
  pole: [-0.6, 0, -0.2] as [number, number, number],
  poleTop: 1.62,
  shade: [-0.26, 1.58, 0.42] as [number, number, number],
  aim: [0, SLATE_BOTTOM + SLATE_H / 2, 0.1] as [number, number, number]
}

const FloorLamp = () => {
  const { glow, area, reducedMotion } = useSceneFocus()
  const on = glow === 'board' || area === 'board'
  const spot = useRef<THREE.SpotLight>(null)
  const bulb = useRef<THREE.PointLight>(null)
  const glowMaterial = useRef<THREE.MeshBasicMaterial>(null)

  const { pole, poleTop, shade } = LAMP

  const { arm, quaternion, target } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(LAMP.pole[0], LAMP.poleTop, LAMP.pole[2]),
      new THREE.Vector3(-0.5, 1.75, 0.05),
      new THREE.Vector3(-0.34, 1.7, 0.3),
      new THREE.Vector3(...LAMP.shade).add(new THREE.Vector3(0, 0.07, 0))
    ])
    const direction = new THREE.Vector3(...LAMP.aim).sub(new THREE.Vector3(...LAMP.shade)).normalize()
    const object = new THREE.Object3D()
    object.position.set(...LAMP.aim)
    return {
      arm: new THREE.TubeGeometry(curve, 40, 0.009, 8, false),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), direction),
      target: object
    }
  }, [])

  useFrame((_, delta) => {
    const speed = reducedMotion ? 1000 : 6
    if (spot.current) spot.current.intensity = THREE.MathUtils.damp(spot.current.intensity, on ? 3.2 : 0, speed, delta)
    if (bulb.current) bulb.current.intensity = THREE.MathUtils.damp(bulb.current.intensity, on ? 0.6 : 0, speed, delta)
    if (glowMaterial.current) glowMaterial.current.opacity = THREE.MathUtils.damp(glowMaterial.current.opacity, on ? 1 : 0.12, speed, delta)
  })

  return (
    <group>
      <mesh position={[pole[0], 0.015, pole[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.16, 0.03, 40]} />
        <meshStandardMaterial color='#1a1918' roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[pole[0], poleTop / 2, pole[2]]} castShadow>
        <cylinderGeometry args={[0.011, 0.011, poleTop, 12]} />
        <meshStandardMaterial color='#a07a3c' roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh geometry={arm} castShadow>
        <meshStandardMaterial color='#a07a3c' roughness={0.35} metalness={0.8} />
      </mesh>
      <group position={shade} quaternion={quaternion}>
        <mesh castShadow>
          <cylinderGeometry args={[0.045, 0.12, 0.17, 40, 1, true]} />
          <meshStandardMaterial color='#a07a3c' roughness={0.35} metalness={0.8} side={THREE.FrontSide} />
        </mesh>
        <mesh scale={0.985}>
          <cylinderGeometry args={[0.045, 0.12, 0.17, 40, 1, true]} />
          <meshStandardMaterial color='#f0e2c8' emissive='#ffcf94' emissiveIntensity={0.3} roughness={0.8} side={THREE.BackSide} />
        </mesh>
        <mesh position={[0, -0.03, 0]}>
          <sphereGeometry args={[0.035, 20, 14]} />
          <meshBasicMaterial ref={glowMaterial} color='#ffd9a0' transparent opacity={0.12} toneMapped={false} />
        </mesh>
        <pointLight ref={bulb} position={[0, -0.08, 0]} intensity={0} distance={1.6} color='#ffc27a' />
      </group>
      <primitive object={target} />
      <spotLight ref={spot} position={shade} target={target} angle={0.62} penumbra={0.7} intensity={0} distance={3} decay={1.5} color='#ffcf94' />
    </group>
  )
}

export const Chalkboard = ({ books }: { books: SceneBook[] }) => {
  const { area, isTouch, enterArea, dismiss, setGlow, setHoverCursor } = useSceneFocus()
  const wood = useColorTexture('/textures/oak_veneer_01_diff_1k.jpg')
  const slate = useMemo(() => slateTexture(), [])
  const atBoard = area === 'board'
  const elsewhere = area !== null && !atBoard

  return (
    <group position={[BOARD.x, 0, BOARD.z]} rotation-y={BOARD.turn} scale={BOARD.scale}>
      <group position={[0, 0, SPREAD]} rotation-x={-TILT}>
        <Face wood={wood}>
          <mesh position={[0, SLATE_BOTTOM + SLATE_H / 2, -0.004]} receiveShadow>
            <boxGeometry args={[SLATE_W, SLATE_H, DEPTH - 0.01]} />
            <meshStandardMaterial map={slate} color='#8f9592' roughness={0.95} />
          </mesh>
          <Writing books={books} />
        </Face>
      </group>
      <group position={[0, 0, -SPREAD]} rotation-x={TILT}>
        <Face wood={wood}>
          <mesh position={[0, SLATE_BOTTOM + SLATE_H / 2, 0]}>
            <boxGeometry args={[SLATE_W, SLATE_H, DEPTH - 0.012]} />
            <meshStandardMaterial color='#a27b55' roughness={0.9} />
          </mesh>
        </Face>
      </group>
      <mesh position={[0, HEIGHT + 0.01, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.012, 0.012, WIDTH * 0.9, 12]} />
        <meshStandardMaterial color='#3a3530' roughness={0.4} metalness={0.7} />
      </mesh>

      <FloorLamp />

      <mesh
        position={[0, HEIGHT / 2 + 0.05, 0]}
        onPointerOver={(event) => {
          if (area !== null || isTouch || event.pointerType === 'touch') return
          event.stopPropagation()
          setGlow('board')
          setHoverCursor(true)
        }}
        onPointerOut={() => {
          if (area !== null) return
          setGlow(null)
          setHoverCursor(false)
        }}
        onClick={(event) => {
          event.stopPropagation()
          if (elsewhere) dismiss()
          else if (!atBoard) enterArea('board')
        }}
      >
        <boxGeometry args={[WIDTH + 0.05, HEIGHT + 0.1, SPREAD * 2 + 0.05]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  )
}
