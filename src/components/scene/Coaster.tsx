'use client'

import { useMemo } from 'react'

import { random } from './geometry'
import { TABLE_TOP_Y, TABLEWARE } from './layout'
import { drawTexture } from './textures'

const RADIUS = 0.0535 * TABLEWARE
export const COASTER_T = 0.002 * TABLEWARE

function coasterTexture(ink: string, seed: number) {
  const size = 512
  const c = size / 2
  const texture = drawTexture(size, size, (ctx) => {
    ctx.fillStyle = '#efe5d0'
    ctx.fillRect(0, 0, size, size)
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = `rgba(120,100,70,${0.03 + random(seed + i) * 0.05})`
      ctx.fillRect(random(seed + i * 3) * size, random(seed + i * 7) * size, 1 + random(i) * 2, 1)
    }
    ctx.strokeStyle = ink
    ctx.fillStyle = ink
    ctx.lineWidth = 18
    ctx.beginPath()
    ctx.arc(c, c, c - 22, 0, Math.PI * 2)
    ctx.stroke()
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(c, c, c - 104, 0, Math.PI * 2)
    ctx.stroke()
    ctx.font = 'bold 44px Georgia, "Times New Roman", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const text = 'ЧОТИРИ ВАЛЬТА · КНИЖКОВИЙ КЛУБ · '
    const letters = [...text]
    const step = (Math.PI * 2) / letters.length
    letters.forEach((letter, i) => {
      ctx.save()
      ctx.translate(c, c)
      ctx.rotate(i * step)
      ctx.fillText(letter, 0, -(c - 64))
      ctx.restore()
    })
    ctx.font = 'bold 190px Georgia, "Times New Roman", serif'
    ctx.fillText('J', c, c + 8)
    ctx.strokeStyle = 'rgba(150,110,50,0.12)'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(c + 18, c - 10, c - 120, 0.4, 5.2)
    ctx.stroke()
  })
  texture.anisotropy = 4
  return texture
}

export const Coaster = ({ position, ink, seed = 1 }: { position: [number, number]; ink: string; seed?: number }) => {
  const texture = useMemo(() => coasterTexture(ink, seed), [ink, seed])

  return (
    <mesh position={[position[0], TABLE_TOP_Y + COASTER_T / 2, position[1]]} rotation-y={random(seed) * Math.PI * 2} receiveShadow castShadow>
      <cylinderGeometry args={[RADIUS, RADIUS, COASTER_T, 64]} />
      <meshStandardMaterial attach='material-0' color='#e6dac2' roughness={1} />
      <meshStandardMaterial attach='material-1' map={texture} roughness={0.9} />
      <meshStandardMaterial attach='material-2' color='#e6dac2' roughness={1} />
    </mesh>
  )
}
