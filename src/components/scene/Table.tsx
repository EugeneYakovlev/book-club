'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

import { TABLE_RADIUS, TABLE_TOP_Y } from './layout'
import { useGlowLight } from './lighting'
import { useWood } from './textures'

export const Table = () => {
  const wood = useWood(1.4)

  return (
    <group>
      <mesh position={[0, TABLE_TOP_Y - 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[TABLE_RADIUS, TABLE_RADIUS, 0.06, 96]} />
        <meshStandardMaterial {...wood} color='#cdbfb0' roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, TABLE_TOP_Y - 0.12, 0]} castShadow>
        <cylinderGeometry args={[TABLE_RADIUS - 0.12, TABLE_RADIUS - 0.12, 0.12, 64]} />
        <meshStandardMaterial {...wood} color='#8c7b6b' />
      </mesh>
      <mesh position={[0, (TABLE_TOP_Y - 0.18) / 2, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, TABLE_TOP_Y - 0.18, 32]} />
        <meshStandardMaterial {...wood} color='#6e6054' />
      </mesh>
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.08, 48]} />
        <meshStandardMaterial {...wood} color='#6e6054' />
      </mesh>
    </group>
  )
}

const LAMP_Y = 2.5

export const Lamp = ({ shadows }: { shadows: boolean }) => {
  const spot = useGlowLight<THREE.SpotLight>(13, 6)
  const bulb = useGlowLight<THREE.PointLight>(2.2, 1)
  const target = useMemo(() => {
    const object = new THREE.Object3D()
    object.position.set(0, TABLE_TOP_Y - LAMP_Y, 0)
    return object
  }, [])

  return (
    <group position={[0, LAMP_Y, 0]}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 1.8, 8]} />
        <meshStandardMaterial color='#0b0b0b' />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.36, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.1]} />
        <meshStandardMaterial color='#141414' roughness={0.55} metalness={0.2} side={THREE.FrontSide} />
      </mesh>
      <mesh scale={0.995}>
        <sphereGeometry args={[0.36, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.1]} />
        <meshStandardMaterial color='#f3e6d4' emissive='#ffcf94' emissiveIntensity={0.6} roughness={0.8} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.09, 24, 16]} />
        <meshBasicMaterial color='#ffd9a0' toneMapped={false} />
      </mesh>
      <primitive object={target} />
      <spotLight
        ref={spot}
        position={[0, -0.05, 0]}
        target={target}
        angle={0.95}
        penumbra={0.75}
        intensity={13}
        distance={6}
        decay={1.6}
        color='#ffc98a'
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <pointLight ref={bulb} position={[0, -0.15, 0]} intensity={2.2} distance={4} color='#ffb870' />
    </group>
  )
}
