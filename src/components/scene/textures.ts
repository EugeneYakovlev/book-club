'use client'

import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

export function useColorTexture(url: string, anisotropy = 1) {
  const source = useTexture(url)

  return useMemo(() => {
    const texture = source.clone()
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = anisotropy
    texture.needsUpdate = true
    return texture
  }, [source, anisotropy])
}

export function useTiledTextures(urls: string[], repeat: number | [number, number]) {
  const sources = useTexture(urls)
  const [x, y] = typeof repeat === 'number' ? [repeat, repeat] : repeat

  return useMemo(
    () =>
      sources.map((source, i) => {
        const texture = source.clone()
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping
        texture.repeat.set(x, y)
        if (i === 0) texture.colorSpace = THREE.SRGBColorSpace
        texture.needsUpdate = true
        return texture
      }),
    [sources, x, y]
  )
}

const WOOD = ['/textures/oak_veneer_01_diff_1k.jpg', '/textures/oak_veneer_01_nor_gl_1k.jpg', '/textures/oak_veneer_01_rough_1k.jpg']

export function useWood(repeat = 1) {
  const [map, normalMap, roughnessMap] = useTiledTextures(WOOD, repeat)
  return { map, normalMap, roughnessMap }
}

export function drawTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, colour = true) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  if (colour) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
