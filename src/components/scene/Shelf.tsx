'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import type { SceneBook } from './types'
import { BAY_W, ROOM_HALF_W, SCENE_SANS, UNIT, UNIT_FRONT_Z, WALL_Z, bayX } from './layout'
import { BookPanel } from './BookPanel'
import { Label } from './Label'
import { useGlowLight } from './lighting'
import { useColorTexture, useWood } from './textures'
import { useInteractive, useSceneFocus } from './useSceneFocus'

const BOOK_D = 0.24
const BOOK_GAP = 0.006
const PER_COMPARTMENT = 11
const CLUB_SLOTS: Array<[bay: number, level: number]> = [
  [3, 1],
  [4, 1],
  [3, 2],
  [4, 2],
  [2, 1],
  [5, 1],
  [2, 2],
  [5, 2],
  [1, 1],
  [6, 1]
]
const OPEN_LEVELS = UNIT.levels.length

const SPINE_NUMBER_ROOM = 0.04
const restZ = (depth: number) => UNIT_FRONT_Z - depth / 2 - 0.03
const HOVER_SLIDE = 0.06
const READ_DISTANCE = 0.95
const READ_OFFSET_X = -0.14

function bookSize(id: number) {
  return {
    thickness: 0.055 + ((id * 37) % 5) * 0.007,
    height: 0.36 + ((id * 53) % 4) * 0.025
  }
}

function spineColours(image: CanvasImageSource | undefined) {
  const fallback = { spine: new THREE.Color('#3a3f47'), ink: '#f4f1ea' }
  if (!image) return fallback
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 8
  const ctx = canvas.getContext('2d')
  if (!ctx) return fallback
  ctx.drawImage(image, 0, 0, 8, 8)
  const data = ctx.getImageData(0, 0, 8, 8).data
  let r = 0
  let g = 0
  let b = 0
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
  }
  const n = data.length / 4
  const spine = new THREE.Color(r / n / 255, g / n / 255, b / n / 255)
  const luminance = 0.2126 * spine.r + 0.7152 * spine.g + 0.0722 * spine.b
  return { spine: spine.convertSRGBToLinear(), ink: luminance > 0.55 ? '#17181b' : '#f4f1ea' }
}

interface BookProps {
  book: SceneBook
  x: number
  y: number
  thickness: number
  height: number
}

const ShelfBook = ({ book, x, y, thickness, height }: BookProps) => {
  const cover = useColorTexture(book.cover)
  const { reducedMotion, armed: openId, area } = useSceneFocus()
  const { hovered: pointerOver, armed, handlers } = useInteractive(shelfBookId(book.id), { openFocus: 'shelf' })
  const locked = !armed && (area !== 'shelf' || (openId?.startsWith('shelf-') ?? false))
  const image = cover.image as { width: number; height: number } | undefined
  const depth = THREE.MathUtils.clamp(height * (image ? image.width / image.height : 0.68), 0.2, 0.33)
  const homeZ = restZ(depth)
  const titleLength = height - 0.06 - SPINE_NUMBER_ROOM
  const titleSize = Math.max(0.011, Math.min(0.024, thickness * 0.42, titleLength / (book.title.length * 0.6)))
  const numberSize = Math.min(titleSize, (thickness * 0.78) / (String(book.id).length * 0.62))
  const hovered = pointerOver && !locked
  const ref = useRef<THREE.Group>(null)
  const scratch = useRef({
    goal: new THREE.Vector3(),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    facing: new THREE.Quaternion(),
    coverToViewer: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2),
    upright: new THREE.Quaternion()
  })

  const { materials, ink } = useMemo(() => {
    const { spine, ink } = spineColours(cover.image as CanvasImageSource | undefined)
    const pages = new THREE.MeshStandardMaterial({ color: '#ece4d4', roughness: 0.9 })
    const spineMat = new THREE.MeshStandardMaterial({ color: spine, roughness: 0.55 })
    const coverMat = new THREE.MeshStandardMaterial({ map: cover, roughness: 0.6 })
    return { materials: [coverMat, spineMat, pages, pages, spineMat, pages], ink }
  }, [cover])

  useFrame((state, delta) => {
    const group = ref.current
    if (!group) return
    const { goal, forward, right, facing, coverToViewer, upright } = scratch.current
    const t = reducedMotion ? 1 : 1 - Math.exp(-7 * delta)

    if (armed) {
      const camera = state.camera
      forward.set(0, 0, -1).applyQuaternion(camera.quaternion)
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      goal.copy(camera.position).addScaledVector(forward, READ_DISTANCE).addScaledVector(right, READ_OFFSET_X)
      facing.copy(camera.quaternion).multiply(coverToViewer)
    } else {
      goal.set(x, y + height / 2, homeZ + (hovered ? HOVER_SLIDE : 0))
      facing.copy(upright)
    }

    group.position.lerp(goal, t)
    group.quaternion.slerp(facing, t)
  })

  return (
    <group ref={ref} position={[x, y + height / 2, homeZ]}>
      <group {...(locked ? {} : handlers)}>
        <mesh material={materials} castShadow>
          <boxGeometry args={[thickness, height, depth]} />
        </mesh>
        <mesh position-z={hovered && !armed ? -HOVER_SLIDE / 2 : 0} scale={hovered && !armed ? [1, 1, 1 + HOVER_SLIDE / depth] : 1}>
          <boxGeometry args={[thickness, height, depth]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </group>
      <Text
        font={SCENE_SANS}
        position={[0, SPINE_NUMBER_ROOM / 2, depth / 2 + 0.002]}
        rotation-z={Math.PI / 2}
        fontSize={titleSize}
        letterSpacing={0.02}
        maxWidth={titleLength}
        color={ink}
        anchorX='center'
        anchorY='middle'
        whiteSpace='nowrap'
        clipRect={[-titleLength / 2, -thickness, titleLength / 2, thickness]}
      >
        {book.title}
      </Text>
      <Text
        font={SCENE_SANS}
        position={[0, -height / 2 + 0.028, depth / 2 + 0.002]}
        fontSize={numberSize}
        color={ink}
        anchorX='center'
        anchorY='middle'
        outlineWidth={numberSize * 0.04}
        outlineColor={ink}
      >
        {book.id}
      </Text>
      <Label
        visible={hovered && !armed}
        position={[0, height / 2 + 0.1, 0.12]}
        title={book.title}
        detail={book.author}
        rating={book.average}
        ratingLabel='середня оцінка'
      />
      <BookPanel book={book} visible={armed} position={[0, 0, -(depth / 2 + 0.035)]} />
    </group>
  )
}

const ClubLight = ({ position }: { position: [number, number, number] }) => {
  const light = useGlowLight<THREE.PointLight>(1.6, 4.2, 'shelf')

  return <pointLight ref={light} position={position} intensity={1.6} distance={1.3} decay={1.6} color='#ffc98a' />
}

const ShelfTrigger = ({ area: rect }: { area: ShelfArea }) => {
  const { area, armed, isTouch, enterArea, arm, dismiss, setGlow, setHoverCursor } = useSceneFocus()
  const atShelf = area === 'shelf'
  const elsewhere = area !== null && !atShelf

  return (
    <mesh
      position={[(rect.minX + rect.maxX) / 2, (rect.minY + rect.maxY) / 2, WALL_Z + 0.03]}
      onPointerOver={(event) => {
        if (area !== null || isTouch || event.pointerType === 'touch') return
        event.stopPropagation()
        setGlow('shelf')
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
        else if (!atShelf) enterArea('shelf')
        else if (armed) arm(null)
      }}
    >
      <planeGeometry args={[rect.maxX - rect.minX, rect.maxY - rect.minY]} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} />
    </mesh>
  )
}

export const shelfBookId = (id: number) => `shelf-${id}`

const byReading = (books: SceneBook[]) => [...books].sort((a, b) => Date.parse(a.discussionDate) - Date.parse(b.discussionDate))

export function shelfOrder(books: SceneBook[]) {
  return byReading(books).map((book) => book.id)
}

function clubShelfArea(used: Array<[number, number]>) {
  const xs = used.map(([bay]) => bayX(bay))
  const ys = used.map(([, level]) => UNIT.levels[level])
  return {
    minX: Math.min(...xs) - BAY_W / 2,
    maxX: Math.max(...xs) + BAY_W / 2,
    minY: Math.min(...ys),
    maxY: Math.max(...ys) + (UNIT.levels[1] - UNIT.levels[0])
  }
}

type ShelfArea = ReturnType<typeof clubShelfArea>

function placeClubBooks(books: SceneBook[]) {
  const ordered = byReading(books)
  const slotCount = Math.min(CLUB_SLOTS.length, Math.max(1, Math.ceil(ordered.length / PER_COMPARTMENT)))
  const perSlot = Math.ceil(ordered.length / slotCount)

  const placed = Array.from({ length: slotCount }, (_, slot) => {
    const [bay, level] = CLUB_SLOTS[slot]
    const row = ordered.slice(slot * perSlot, slot * perSlot + perSlot)
    const widths = row.map((book) => bookSize(book.id).thickness + BOOK_GAP)
    const rowWidth = widths.reduce((sum, w) => sum + w, 0)
    let cursor = bayX(bay) - rowWidth / 2

    return row.map((book) => {
      const { thickness, height } = bookSize(book.id)
      const x = cursor + thickness / 2
      cursor += thickness + BOOK_GAP
      return { book, x, y: UNIT.levels[level] + UNIT.board / 2, thickness, height }
    })
  }).flat()

  return { placed, used: CLUB_SLOTS.slice(0, slotCount) }
}

function hash(a: number, b: number, salt = 0) {
  const n = Math.sin(a * 127.1 + b * 311.7 + salt * 74.7) * 43758.5453
  return n - Math.floor(n)
}

const DECOR_COLOURS = ['#2c3236', '#5f5850', '#a39684', '#38404c', '#7c5542', '#cfc6b6', '#1e2124', '#4b5a52']

interface DecorBook {
  x: number
  y: number
  w: number
  h: number
  d: number
  lean: number
  colour: string
}

interface DecorVase {
  x: number
  y: number
  h: number
  r: number
  colour: string
}

function pick<T>(list: readonly T[], t: number) {
  return list[Math.floor(t * list.length) % list.length]
}

function planDecor(clubSlots: Array<[number, number]>) {
  const books: DecorBook[] = []
  const vases: DecorVase[] = []
  const taken = new Set(clubSlots.map(([bay, level]) => `${bay}:${level}`))

  for (let bay = 0; bay < UNIT.bays; bay++) {
    for (let level = 0; level < OPEN_LEVELS; level++) {
      if (taken.has(`${bay}:${level}`)) continue
      const floor = UNIT.levels[level] + UNIT.board / 2
      const space = (UNIT.levels[level + 1] ?? UNIT.top) - floor - 0.04
      const left = bayX(bay) - BAY_W / 2 + UNIT.board + 0.04
      const kind = hash(bay, level)

      if (kind < 0.45) {
        const count = 4 + Math.floor(hash(bay, level, 1) * 6)
        let cursor = left + hash(bay, level, 2) * 0.2
        for (let i = 0; i < count; i++) {
          const w = 0.04 + hash(bay, level, 10 + i) * 0.04
          const h = Math.min(space, 0.3 + hash(bay, level, 20 + i) * 0.14)
          const lean = i === count - 1 ? -0.22 : 0
          books.push({ x: cursor + w / 2 + (lean ? 0.04 : 0), y: floor + h / 2, w, h, d: BOOK_D, lean, colour: pick(DECOR_COLOURS, hash(bay, level, 30 + i)) })
          cursor += w + 0.004
        }
      } else if (kind < 0.7) {
        const count = 2 + Math.floor(hash(bay, level, 3) * 3)
        const x = bayX(bay) + (hash(bay, level, 4) - 0.5) * 0.4
        let y = floor
        for (let i = 0; i < count; i++) {
          const h = 0.035 + hash(bay, level, 40 + i) * 0.025
          books.push({
            x: x + (hash(bay, level, 50 + i) - 0.5) * 0.04,
            y: y + h / 2,
            w: 0.3 - i * 0.02,
            h,
            d: BOOK_D - 0.02,
            lean: 0,
            colour: pick(DECOR_COLOURS, hash(bay, level, 60 + i))
          })
          y += h
        }
      } else if (kind < 0.88) {
        vases.push({
          x: bayX(bay) + (hash(bay, level, 5) - 0.5) * 0.5,
          y: floor,
          h: Math.min(space - 0.04, 0.18 + hash(bay, level, 6) * 0.2),
          r: 0.05 + hash(bay, level, 7) * 0.04,
          colour: pick(['#d9d2c5', '#2a2a2a', '#9a7b62', '#5b6b63'], hash(bay, level, 8))
        })
      }
    }
  }

  return { books, vases }
}

const DecorBooks = ({ books }: { books: DecorBook[] }) => {
  const mesh = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const instanced = mesh.current
    if (!instanced) return
    const matrix = new THREE.Matrix4()
    const rotation = new THREE.Quaternion()
    const euler = new THREE.Euler()
    const colour = new THREE.Color()
    books.forEach((book, i) => {
      rotation.setFromEuler(euler.set(0, 0, book.lean))
      matrix.compose(new THREE.Vector3(book.x, book.y, restZ(BOOK_D)), rotation, new THREE.Vector3(book.w, book.h, book.d))
      instanced.setMatrixAt(i, matrix)
      instanced.setColorAt(i, colour.set(book.colour))
    })
    instanced.instanceMatrix.needsUpdate = true
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
  }, [books])

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, books.length]} castShadow receiveShadow>
      <boxGeometry />
      <meshStandardMaterial roughness={0.75} />
    </instancedMesh>
  )
}

const Vase = ({ x, y, h, r, colour }: DecorVase) => {
  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(r * 0.8, 0),
      new THREE.Vector2(r, h * 0.35),
      new THREE.Vector2(r * 0.55, h * 0.85),
      new THREE.Vector2(r * 0.5, h),
      new THREE.Vector2(r * 0.42, h)
    ]
    return new THREE.LatheGeometry(points, 32)
  }, [h, r])

  return (
    <mesh geometry={geometry} position={[x, y, UNIT_FRONT_Z - UNIT.depth / 2]} castShadow>
      <meshStandardMaterial color={colour} roughness={0.45} />
    </mesh>
  )
}

export const Shelf = ({ books }: { books: SceneBook[] }) => {
  const wood = useWood(0.8)
  const { placed, used } = useMemo(() => placeClubBooks(books), [books])
  const area = useMemo(() => clubShelfArea(used), [used])
  const decor = useMemo(() => planDecor(used), [used])

  const width = ROOM_HALF_W * 2
  const openHeight = UNIT.top - UNIT.cabinetTop
  const midZ = WALL_Z + UNIT.depth / 2
  const usedKeys = useMemo(() => new Set(used.map(([bay, level]) => `${bay}:${level}`)), [used])

  return (
    <group>
      <mesh position={[0, UNIT.cabinetTop + openHeight / 2, WALL_Z + 0.01]} receiveShadow>
        <planeGeometry args={[width, openHeight]} />
        <meshStandardMaterial color='#191513' roughness={0.9} />
      </mesh>

      <mesh position={[0, UNIT.cabinetTop / 2, midZ]} receiveShadow>
        <boxGeometry args={[width, UNIT.cabinetTop, UNIT.depth - 0.01]} />
        <meshStandardMaterial color='#181412' roughness={0.8} />
      </mesh>
      {Array.from({ length: UNIT.bays }, (_, bay) => (
        <mesh key={bay} position={[bayX(bay), UNIT.cabinetTop / 2 + 0.03, UNIT_FRONT_Z + 0.001]} castShadow receiveShadow>
          <boxGeometry args={[BAY_W - 0.012, UNIT.cabinetTop - 0.07, 0.02]} />
          <meshStandardMaterial {...wood} color='#4a4038' roughness={0.6} />
        </mesh>
      ))}

      {[...UNIT.levels, UNIT.top].map((y, i) => (
        <mesh key={`board-${i}`} position={[0, y, midZ]} castShadow receiveShadow>
          <boxGeometry args={[width, UNIT.board, UNIT.depth]} />
          <meshStandardMaterial {...wood} color='#5e5045' roughness={0.6} />
        </mesh>
      ))}
      {Array.from({ length: UNIT.bays + 1 }, (_, i) => (
        <mesh key={`upright-${i}`} position={[-ROOM_HALF_W + BAY_W * i, UNIT.cabinetTop + openHeight / 2, midZ]} castShadow receiveShadow>
          <boxGeometry args={[UNIT.board, openHeight, UNIT.depth]} />
          <meshStandardMaterial {...wood} color='#5e5045' roughness={0.6} />
        </mesh>
      ))}

      {Array.from({ length: UNIT.bays }, (_, bay) =>
        UNIT.levels.map((_, level) => {
          const ceiling = UNIT.levels[level + 1] ?? UNIT.top
          const club = usedKeys.has(`${bay}:${level}`)
          return (
            <mesh key={`led-${bay}-${level}`} position={[bayX(bay), ceiling - UNIT.board / 2 - 0.004, UNIT_FRONT_Z - 0.03]}>
              <boxGeometry args={[BAY_W - UNIT.board - 0.06, 0.006, 0.012]} />
              <meshBasicMaterial color={club ? '#ffd29a' : '#8a6d4f'} toneMapped={false} />
            </mesh>
          )
        })
      )}
      {used.map(([bay, level]) => (
        <ClubLight key={`light-${bay}-${level}`} position={[bayX(bay), (UNIT.levels[level + 1] ?? UNIT.top) - 0.06, UNIT_FRONT_Z - 0.06]} />
      ))}
      <ShelfTrigger area={area} />

      <DecorBooks books={decor.books} />
      {decor.vases.map((vase, i) => (
        <Vase key={i} {...vase} />
      ))}

      {placed.map((item) => (
        <ShelfBook key={item.book.id} {...item} />
      ))}
    </group>
  )
}
