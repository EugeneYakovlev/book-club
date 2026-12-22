'use client'

import { useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { useProgress } from '@react-three/drei'

import type { SceneData } from './types'

const Scene = dynamic(() => import('./Scene'), { ssr: false })

interface Env {
  webgl: boolean
  isTouch: boolean
  reducedMotion: boolean
}

let cachedEnv: Env | null = null

function detectEnv(): Env {
  if (cachedEnv) return cachedEnv
  const canvas = document.createElement('canvas')
  const webgl = Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))

  cachedEnv = {
    webgl,
    isTouch: window.matchMedia('(pointer: coarse)').matches,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return cachedEnv
}

const subscribe = () => () => {}

const Loader = () => {
  const { active, progress } = useProgress()

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 grid place-items-center bg-[#0e0c0b] transition-opacity duration-700 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className='h-px w-40 overflow-hidden rounded-full bg-white/10'>
        <div className='h-full origin-left bg-white/70 transition-transform duration-300' style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
    </div>
  )
}

export const ClubTable = ({ data, dateLabel }: { data: SceneData; dateLabel: string }) => {
  const env = useSyncExternalStore(subscribe, detectEnv, () => null)

  if (env && !env.webgl) return null

  return (
    <div className='relative h-full w-full overflow-hidden bg-[#0e0c0b]'>
      {env && <Scene data={data} dateLabel={dateLabel} isTouch={env.isTouch} reducedMotion={env.reducedMotion} />}
      <Loader />
    </div>
  )
}
