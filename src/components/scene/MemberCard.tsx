'use client'

import { useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import type { SceneMember } from './types'
import { CARD_W, TABLE_TOP_Y } from './layout'
import { MemberPanel } from './MemberPanel'
import { roundedRect } from './geometry'
import { useColorTexture } from './textures'
import { useInteractive, useSceneFocus } from './useSceneFocus'

export const memberCardId = (id: number) => `member-${id}`

const CARD_H = CARD_W * (1024 / 729)

const CARD_RADIUS = CARD_W * 0.065
const PHOTO_INSET = CARD_W * 0.11
const PHOTO_W = CARD_W - PHOTO_INSET * 2
const PHOTO_H = CARD_H - PHOTO_INSET * 2
const PHOTO_RADIUS = CARD_W * 0.05

const OPEN_SCALE = 1.3
const HOVER_MARGIN = 1.8
const OPEN_W = CARD_W * OPEN_SCALE
const OPEN_H = CARD_H * OPEN_SCALE

const cardShape = roundedRect(CARD_W, CARD_H, CARD_RADIUS)
const photoShape = roundedRect(PHOTO_W, PHOTO_H, PHOTO_RADIUS)

interface Props {
  member: SceneMember
  position: [number, number]
  angle: number
}

const CardBack = () => {
  const back = useColorTexture('/images/card.png')

  return (
    <mesh geometry={cardShape} castShadow>
      <meshStandardMaterial map={back} color='#d9cfc8' roughness={0.85} alphaTest={0.5} />
    </mesh>
  )
}

export const MemberCard = ({ member, position, angle }: Props) => {
  const source = useTexture(member.pic)
  const { reducedMotion } = useSceneFocus()
  const { hovered, armed, handlers } = useInteractive(memberCardId(member.id), { peek: [position[0], TABLE_TOP_Y, position[1]] })

  const lift = useRef<THREE.Group>(null)
  const size = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)

  const photo = useMemo(() => {
    const texture = source.clone()
    texture.colorSpace = THREE.SRGBColorSpace
    const image = texture.image as { width: number; height: number } | undefined
    if (image) {
      const ratio = image.width / image.height / (PHOTO_W / PHOTO_H)
      texture.repeat.set(ratio > 1 ? 1 / ratio : 1, ratio > 1 ? 1 : ratio)
      texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) * 0.85)
    }
    texture.needsUpdate = true
    return texture
  }, [source])

  useFrame((state, delta) => {
    if (!lift.current || !size.current || !spin.current) return
    const open = armed ? 1 : 0
    const damp = (from: number, to: number, rate = 6) => THREE.MathUtils.damp(from, to, reducedMotion ? 1000 : rate, delta)

    const touched = hovered && !armed ? 1 : 0
    const rock = touched && !reducedMotion ? Math.sin(state.clock.elapsedTime * 7) * 0.05 : 0

    lift.current.position.y = damp(lift.current.position.y, TABLE_TOP_Y + 0.004 + touched * 0.035 + open * 0.55)
    lift.current.rotation.z = damp(lift.current.rotation.z, rock + touched * 0.04, 10)
    lift.current.position.z = damp(lift.current.position.z, open * 0.35)
    lift.current.rotation.y = damp(lift.current.rotation.y, angle * (1 - open))
    lift.current.rotation.x = damp(lift.current.rotation.x, open * 1.25)
    size.current.scale.setScalar(damp(size.current.scale.x, 1 + open * (OPEN_SCALE - 1)))
    spin.current.rotation.y = damp(spin.current.rotation.y, open * Math.PI)
  })

  return (
    <group position={[position[0], 0, position[1]]}>
      <group ref={lift} position-y={TABLE_TOP_Y + 0.004} rotation-y={angle}>
        <group ref={size}>
          <group rotation-x={-Math.PI / 2}>
            <group ref={spin}>
              <group {...handlers}>
                <mesh geometry={cardShape} scale={hovered ? HOVER_MARGIN : 1} position-z={0.002}>
                  <meshBasicMaterial colorWrite={false} depthWrite={false} />
                </mesh>
                <CardBack />
                <group rotation-y={Math.PI} position-z={-0.001}>
                  <mesh geometry={cardShape}>
                    <meshStandardMaterial color='#f9fafb' roughness={0.7} />
                  </mesh>
                  <mesh geometry={photoShape} position-z={0.001}>
                    <meshStandardMaterial map={photo} roughness={0.75} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        </group>
        <MemberPanel
          member={member}
          visible={armed}
          top={[0, 0.02, -(OPEN_H / 2 + 0.04)]}
          bottom={position[0] > 0 ? [-OPEN_W / 2, 0.02, OPEN_H / 2 + 0.04] : [OPEN_W / 2, 0.02, OPEN_H / 2 + 0.04]}
          side={position[0] > 0 ? [-(OPEN_W / 2 + 0.04), 0.02, -OPEN_H / 2] : [OPEN_W / 2 + 0.04, 0.02, -OPEN_H / 2]}
          sideAlign={position[0] > 0 ? 'left' : 'right'}
        />
      </group>
    </group>
  )
}
