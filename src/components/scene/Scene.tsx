'use client'

import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

import type { SceneData, Vec3 } from './types'
import { TABLE_TOP_Y } from './layout'
import { BoardPanel } from './BoardPanel'
import { Bottle } from './Bottle'
import { Chalkboard } from './Chalkboard'
import { COASTER_T, Coaster } from './Coaster'
import { BeerMug } from './BeerMug'
import { StoutPint } from './StoutPint'
import { WaterGlass } from './WaterGlass'
import { CameraRig, SHOTS } from './CameraRig'
import { BOOK_H, BOOK_X, CURRENT_BOOK_ID, CurrentBook, OPEN_FORWARD, OPEN_LIFT, REST_Z } from './CurrentBook'
import { MemberCard, memberCardId } from './MemberCard'
import { Room } from './Room'
import { useGlowLight } from './lighting'
import { Shelf, shelfOrder } from './Shelf'
import { ShelfNavigator } from './ShelfNavigator'
import { Lamp, Table } from './Table'
import { SceneFocusProvider, useSceneFocus } from './useSceneFocus'

const SEAT_RADIUS = 0.98
const SEAT_ANGLES = [-2.45, -0.7, 0.7, 2.45]

function seat(index: number): { position: [number, number]; angle: number } {
  const theta = SEAT_ANGLES[index % SEAT_ANGLES.length] + Math.PI / 2
  const x = Math.cos(theta) * SEAT_RADIUS
  const z = Math.sin(theta) * SEAT_RADIUS

  return { position: [x, z], angle: Math.atan2(x, z) }
}

interface Props {
  data: SceneData
  dateLabel: string
  isTouch: boolean
  reducedMotion: boolean
}

interface Fill {
  position: Vec3 | 'camera'
  intensity: number
  distance: number
}

const FocusFill = ({ data }: { data: SceneData }) => {
  const { armed, reducedMotion } = useSceneFocus()
  const light = useRef<THREE.PointLight>(null)
  const scratch = useRef({
    goal: new THREE.Vector3(),
    forward: new THREE.Vector3()
  })

  const fills = useMemo(() => {
    const map = new Map<string, Fill>()
    data.members.forEach((member, index) => {
      const { position } = seat(index)
      const far = position[1] < 0
      map.set(memberCardId(member.id), {
        position: [position[0], TABLE_TOP_Y + 0.75, position[1] + 1.05],
        intensity: far ? 0.35 : 1.6,
        distance: 1.8
      })
    })
    map.set(CURRENT_BOOK_ID, {
      position: [BOOK_X, TABLE_TOP_Y + BOOK_H / 2 + OPEN_LIFT + 0.15, REST_Z + OPEN_FORWARD + 0.9],
      intensity: 1.6,
      distance: 1.8
    })
    return map
  }, [data.members])

  useFrame((state, delta) => {
    const lamp = light.current
    if (!lamp) return
    const { goal, forward } = scratch.current
    const fill: Fill | undefined = armed?.startsWith('shelf-') ? { position: 'camera', intensity: 1.4, distance: 2 } : armed ? fills.get(armed) : undefined

    if (fill) {
      if (fill.position === 'camera') {
        forward.set(0, 0, -1).applyQuaternion(state.camera.quaternion)
        goal.copy(state.camera.position).addScaledVector(forward, 0.35)
      } else goal.set(...fill.position)
      if (lamp.intensity < 0.05 || fill.position === 'camera') lamp.position.copy(goal)
      else lamp.position.lerp(goal, 1 - Math.exp(-8 * delta))
      lamp.distance = fill.distance
    }
    lamp.intensity = THREE.MathUtils.damp(lamp.intensity, fill?.intensity ?? 0, reducedMotion ? 1000 : 6, delta)
  })

  return <pointLight ref={light} intensity={0} decay={1.5} color='#ffe8d0' />
}

const RoomLights = () => {
  const ambient = useGlowLight<THREE.AmbientLight>(0.32, 0.16)
  const sky = useGlowLight<THREE.HemisphereLight>(0.35, 0.15)
  const back = useGlowLight<THREE.PointLight>(2.2, 0.9)
  const left = useGlowLight<THREE.PointLight>(1.6, 0.6)
  const right = useGlowLight<THREE.PointLight>(1.8, 0.7)

  return (
    <>
      <ambientLight ref={ambient} intensity={0.32} color='#ffe6cc' />
      <hemisphereLight ref={sky} args={['#dfe6ff', '#120e0c', 0.35]} />
      <pointLight ref={back} position={[0, 2.4, -1.4]} intensity={2.2} distance={5} decay={1.4} color='#ffd2a1' />
      <pointLight ref={left} position={[-3.2, 1.8, 0.8]} intensity={1.6} distance={5} decay={1.5} color='#c9d4ff' />
      <pointLight ref={right} position={[3.2, 1.8, 0.8]} intensity={1.8} distance={5} decay={1.5} color='#ffcf9e' />
    </>
  )
}

const PRINT_TURN = 0.6
const LABEL_TURN = 1.05
const PINT_TURN = 0.95

function besideSeat(data: SceneData, slug: string) {
  const index = data.members.findIndex((member) => member.slug === slug)
  if (index < 0) return null
  const seatTheta = SEAT_ANGLES[index % SEAT_ANGLES.length] + Math.PI / 2
  const theta = seatTheta - 0.4 * Math.sign(Math.cos(seatTheta) * Math.sin(seatTheta))
  const radius = 1.22
  const x = Math.cos(theta) * radius
  const z = Math.sin(theta) * radius
  const facing = Math.atan2(SHOTS.table.position[0] - x, SHOTS.table.position[2] - z)
  return { position: [x, z] as [number, number], facing }
}

const Drinks = ({ data }: { data: SceneData }) => {
  const kolya = besideSeat(data, 'kolya')
  const max = besideSeat(data, 'max')
  const eugene = besideSeat(data, 'eugene')
  const yura = besideSeat(data, 'yura')

  return (
    <>
      {kolya && <Coaster position={kolya.position} ink='#a3262a' seed={3} />}
      {kolya && <BeerMug position={kolya.position} rotation={kolya.facing - PRINT_TURN} lift={COASTER_T} />}
      {max && <WaterGlass position={max.position} />}
      {yura && <Coaster position={yura.position} ink='#6b3a1c' seed={7} />}
      {yura && <Bottle position={yura.position} rotation={yura.facing + LABEL_TURN} lift={COASTER_T} />}
      {eugene && <Coaster position={eugene.position} ink='#1f3b2c' seed={11} />}
      {eugene && <StoutPint position={eugene.position} rotation={eugene.facing + PINT_TURN} lift={COASTER_T} />}
    </>
  )
}

const Contents = ({ data, dateLabel, shadows }: { data: SceneData; dateLabel: string; shadows: boolean }) => (
  <>
    <CameraRig />
    <RoomLights />
    <Lamp shadows={shadows} />
    <FocusFill data={data} />

    <Suspense fallback={null}>
      <Room />
      <Shelf books={data.books} />
      <Table />
      {!shadows && <ContactShadows position={[0, TABLE_TOP_Y + 0.002, 0]} scale={3.2} blur={2.2} opacity={0.55} far={0.5} />}
      {data.current && <CurrentBook book={data.current} dateLabel={dateLabel} />}
      {data.members.map((member, index) => (
        <MemberCard key={member.id} member={member} {...seat(index)} />
      ))}
      <Drinks data={data} />
      <Chalkboard books={data.books} />
    </Suspense>
  </>
)

const Stage = ({ data, dateLabel, shadows }: { data: SceneData; dateLabel: string; shadows: boolean }) => {
  const { dismiss, isTouch } = useSceneFocus()

  return (
    <Canvas
      onPointerMissed={(event) => {
        if (event.target instanceof HTMLCanvasElement) dismiss()
      }}
      shadows={shadows}
      dpr={[1, isTouch ? 1.5 : 2]}
      camera={{ fov: 42, near: 0.1, far: 40, position: SHOTS.table.position }}
      gl={{ antialias: true }}
    >
      <color attach='background' args={['#0e0c0b']} />
      <fog attach='fog' args={['#0e0c0b', 9, 18]} />
      <Contents data={data} dateLabel={dateLabel} shadows={shadows} />
    </Canvas>
  )
}

const Scene = ({ data, dateLabel, isTouch, reducedMotion }: Props) => {
  const order = useMemo(() => shelfOrder(data.books), [data.books])

  return (
    <SceneFocusProvider isTouch={isTouch} reducedMotion={reducedMotion}>
      <Stage data={data} dateLabel={dateLabel} shadows={!isTouch} />
      <ShelfNavigator order={order} />
      <BoardPanel books={data.books} members={data.members} />
    </SceneFocusProvider>
  )
}

export default Scene
