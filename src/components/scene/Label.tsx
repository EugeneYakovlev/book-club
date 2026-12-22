'use client'

import { Html } from '@react-three/drei'

import type { ReactNode } from 'react'

import { usePresence } from './presence'
import { Star } from './Star'

interface Props {
  visible: boolean
  position: [number, number, number]
  title: string
  detail?: string
  note?: string
  eyebrow?: string
  rating?: number
  ratingLabel?: ReactNode
}

export const Label = ({ visible, position, title, detail, note, eyebrow, rating, ratingLabel }: Props) => {
  const { mounted, shown } = usePresence(visible)
  if (!mounted) return null

  return (
    <Html position={position} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div
        className={`w-max max-w-80 rounded-2xl bg-neutral-950/55 px-5 py-3.5 text-left text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/12 backdrop-blur-xl backdrop-saturate-150 transition duration-300 ease-out ${
          shown ? 'translate-y-[-50%] scale-100 opacity-100' : 'translate-y-[-44%] scale-[0.97] opacity-0'
        }`}
      >
        {eyebrow && <p className='mb-1 text-[13px] text-white/50'>{eyebrow}</p>}
        <p className='text-[17px] leading-snug font-semibold tracking-tight text-balance'>{title}</p>
        {detail && <p className='mt-0.5 text-[15px] leading-snug text-white/60'>{detail}</p>}
        {note && <p className='mt-2.5 border-t border-white/10 pt-2.5 text-[15px] leading-snug font-medium text-amber-200/95'>{note}</p>}
        {rating !== undefined && (
          <p className='mt-2.5 flex items-center gap-2 border-t border-white/10 pt-2.5 text-[15px] leading-none font-medium text-amber-200/95'>
            <Star value={rating} className='h-5 w-5' />
            <span className='font-semibold text-white tabular-nums'>{rating.toFixed(2)}</span>
            {ratingLabel && <span className='text-white/50'>{ratingLabel}</span>}
          </p>
        )}
      </div>
    </Html>
  )
}
