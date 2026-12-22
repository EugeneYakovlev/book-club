'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import type { SceneCurrentBook } from './types'
import { TABLE_TOP_Y, TABLEWARE } from './layout'
import { Label } from './Label'
import { useColorTexture } from './textures'
import { useInteractive, useSceneFocus } from './useSceneFocus'

const D = 0.205 * TABLEWARE
export const BOOK_H = 0.025 * TABLEWARE

export const CURRENT_BOOK_ID = 'current-book'

export const REST_Z = 0.05
const REST_YAW = -0.12
export const OPEN_LIFT = 0.5
const FACE_CAMERA = Math.PI / 2 - 0.3

export const BOOK_X = -0.05
export const OPEN_FORWARD = 0.25

export const CurrentBook = ({ book, dateLabel }: { book: SceneCurrentBook; dateLabel: string }) => {
  const cover = useColorTexture(book.cover)
  const { reducedMotion } = useSceneFocus()
  const { active, armed, handlers } = useInteractive(CURRENT_BOOK_ID, { openFocus: 'book' })
  const group = useRef<THREE.Group>(null)
  const turn = useRef<THREE.Group>(null)

  const image = cover.image as { width: number; height: number } | undefined
  const W = image ? D * (image.width / image.height) : D * 0.7

  const materials = useMemo(() => {
    const pages = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9 })
    const board = new THREE.MeshStandardMaterial({ color: '#2b2a33', roughness: 0.6 })
    const front = new THREE.MeshStandardMaterial({ map: cover, color: '#ddd6cc', roughness: 0.85 })
    return [pages, board, front, board, pages, pages]
  }, [cover])

  useFrame((_, delta) => {
    if (!group.current || !turn.current) return
    const damp = (from: number, to: number) => THREE.MathUtils.damp(from, to, reducedMotion ? 1000 : 6, delta)
    const lift = armed ? OPEN_LIFT : active ? 0.08 : 0
    group.current.position.y = damp(group.current.position.y, TABLE_TOP_Y + BOOK_H / 2 + lift)
    group.current.position.z = damp(group.current.position.z, REST_Z + (armed ? OPEN_FORWARD : 0))
    turn.current.rotation.x = damp(turn.current.rotation.x, armed ? FACE_CAMERA : active ? 0.3 : 0)
    turn.current.rotation.y = damp(turn.current.rotation.y, armed ? 0 : REST_YAW)
  })

  return (
    <group ref={group} position={[BOOK_X, TABLE_TOP_Y + BOOK_H / 2, REST_Z]}>
      <group ref={turn} rotation-y={REST_YAW}>
        <mesh material={materials} castShadow receiveShadow {...handlers}>
          <boxGeometry args={[W, BOOK_H, D]} />
        </mesh>
      </group>
      <Label
        eyebrow={`Книга №${book.number}`}
        visible={armed}
        position={[0, D / 2 + 0.12, 0]}
        title={book.title}
        detail={`${book.author} · ${book.year}`}
        note={`Обговорення ${dateLabel}`}
      />
    </group>
  )
}
