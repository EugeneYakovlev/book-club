'use client'

import { Html } from '@react-three/drei'

import { usePresence } from './presence'
import { Star } from './Star'
import type { SceneBook, Vec3 } from './types'
import { GLASS as glass } from './ui'

const CONTROVERSY_STEPS = ['bg-emerald-400', 'bg-lime-400', 'bg-yellow-300', 'bg-amber-400', 'bg-orange-500', 'bg-rose-500'] as const

const toneText = { good: 'text-emerald-300', bad: 'text-rose-300', neutral: 'text-sky-300' } as const

export const BookPanel = ({ book, visible, position }: { book: SceneBook; visible: boolean; position: Vec3 }) => {
  const { details } = book
  const { mounted, shown } = usePresence(visible)
  if (!mounted) return null

  return (
    <Html position={position} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
      <div
        className={`w-[27rem] -translate-y-1/2 ${glass} p-6 transition duration-300 ease-out ${
          shown ? 'scale-100 opacity-100' : 'invisible scale-[0.97] opacity-0'
        }`}
      >
        <p className='text-sm text-white/50'>Книга №{book.id}</p>
        <p className='mt-1 text-2xl leading-tight font-semibold tracking-tight text-balance'>{book.title}</p>
        <p className='mt-1.5 text-base text-white/65'>
          {book.author}, {details.year}
        </p>
        <p className='mt-0.5 text-sm text-white/45'>Обговорення {details.dateLabel}</p>

        <div className='mt-4 flex items-end justify-between gap-3 border-t border-white/10 pt-4'>
          <div>
            <p className='text-sm text-white/55'>Середня оцінка</p>
            <p className='mt-1 flex items-center gap-2 text-5xl leading-none font-semibold tracking-tight tabular-nums'>
              <Star value={book.average} className='h-9 w-9' />
              {book.average.toFixed(2)}
            </p>
          </div>
          {details.controversy && (
            <div className='text-right'>
              <p className='text-sm text-white/55'>Суперечливість</p>
              <div className='mt-1.5 flex items-center justify-end gap-2'>
                <span className='flex gap-0.5' aria-hidden>
                  {CONTROVERSY_STEPS.map((colour, i) => (
                    <span key={i} className={`h-3 w-1.5 rounded-full ${i < (details.controversyLevel ?? 0) ? colour : 'bg-white/15'}`} />
                  ))}
                </span>
                <span className='text-base font-semibold tabular-nums'>{details.controversy}</span>
              </div>
            </div>
          )}
        </div>

        {details.badges.length > 0 && (
          <div className='mt-3 flex flex-wrap gap-1.5'>
            {details.badges.map((badge) => (
              <span
                key={badge.label}
                title={badge.detail}
                className={`rounded-full bg-white/[0.07] px-3 py-1 text-sm font-medium ring-1 ring-white/10 ${toneText[badge.tone]}`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        )}

        <div className='mt-4 grid grid-cols-2 gap-2'>
          {details.ratings.map((rating) => (
            <div key={rating.name} className='flex items-center gap-2 rounded-xl bg-white/[0.06] p-2.5 ring-1 ring-white/10'>
              {/* eslint-disable-next-line @next/next/no-img-element -- a small avatar inside the 3D overlay */}
              <img src={rating.pic} alt='' className='h-9 w-9 shrink-0 rounded-lg object-cover object-top' />
              <span className='min-w-0 flex-1 truncate text-[15px] text-white/80'>{rating.name}</span>
              <span className='shrink-0 text-base font-semibold tabular-nums'>{rating.score}</span>
            </div>
          ))}
        </div>
      </div>
    </Html>
  )
}
