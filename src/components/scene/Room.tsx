'use client'

import { useMemo } from 'react'

import { WALL_Z } from './layout'
import { drawTexture, useTiledTextures } from './textures'

const WALL = ['/textures/plastered_wall_04_diff_1k.jpg', '/textures/plastered_wall_04_nor_gl_1k.jpg']

function windowTexture() {
  return drawTexture(256, 384, (ctx) => {
    const { width, height } = ctx.canvas
    const sky = ctx.createLinearGradient(0, 0, 0, height)
    sky.addColorStop(0, '#0b1426')
    sky.addColorStop(1, '#1d1a2a')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)

    const colors = ['#ffb35c', '#ff7a45', '#ffd38a', '#5cc8ff', '#ff4f9a']
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

    for (let i = 0; i < 70; i++) {
      const x = random() * width
      const y = height * (0.25 + random() * 0.75)
      const r = 3 + random() * 14
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r)
      glow.addColorStop(0, colors[i % colors.length])
      glow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = 0.35 + random() * 0.5
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  })
}

export const Room = () => {
  const [wallMap, wallNormal] = useTiledTextures(WALL, [3, 2])
  const windowMap = useMemo(() => windowTexture(), [])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[14, 12]} />
        <meshStandardMaterial color='#141110' roughness={0.9} />
      </mesh>

      <mesh position={[0, 2.5, WALL_Z]} receiveShadow>
        <planeGeometry args={[12, 5]} />
        <meshStandardMaterial map={wallMap} normalMap={wallNormal} color='#5c5650' roughness={0.95} />
      </mesh>

      <mesh position={[-4.2, 2.5, 0]} rotation-y={Math.PI / 2} receiveShadow>
        <planeGeometry args={[12, 5]} />
        <meshStandardMaterial map={wallMap} normalMap={wallNormal} color='#4e4944' roughness={0.95} />
      </mesh>
      <group position={[-4.17, 2.2, -1.4]} rotation-y={Math.PI / 2}>
        <mesh>
          <planeGeometry args={[1.5, 2.1]} />
          <meshBasicMaterial map={windowMap} toneMapped={false} />
        </mesh>
        {[
          [0, 1.07, 1.6, 0.06],
          [0, -1.07, 1.6, 0.06],
          [-0.77, 0, 0.06, 2.2],
          [0.77, 0, 0.06, 2.2],
          [0, 0, 0.04, 2.1],
          [0, 0.35, 1.5, 0.04],
          [0, -0.35, 1.5, 0.04]
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.02]}>
            <boxGeometry args={[w, h, 0.04]} />
            <meshStandardMaterial color='#1a1210' roughness={0.6} />
          </mesh>
        ))}
      </group>

      <mesh position={[4.2, 2.5, 0]} rotation-y={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[12, 5]} />
        <meshStandardMaterial map={wallMap} normalMap={wallNormal} color='#4e4944' roughness={0.95} />
      </mesh>
    </group>
  )
}
