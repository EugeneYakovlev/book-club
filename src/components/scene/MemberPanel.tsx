'use client'

import { useState } from 'react'
import { Html } from '@react-three/drei'

import { usePresence } from './presence'
import { Star } from './Star'
import type { SceneMember, SceneScore, Vec3 } from './types'
import { GLASS as glass } from './ui'

interface Props {
  member: SceneMember
  visible: boolean
  top: Vec3
  side: Vec3
  bottom: Vec3
  sideAlign: 'left' | 'right'
}

const fade = (visible: boolean) => `transition duration-300 ease-out ${visible ? 'opacity-100 scale-100' : 'invisible opacity-0 scale-[0.97]'}`

const ScoreBlock = ({ label, rating, tone }: { label: string; rating: SceneScore; tone: 'good' | 'bad' }) => (
  <div className='rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10'>
    <p className={`text-xs font-medium ${tone === 'good' ? 'text-emerald-300' : 'text-rose-300'}`}>{label}</p>
    <div className='mt-1.5 flex items-start justify-between gap-3'>
      <p className='text-sm leading-snug font-semibold text-balance'>{rating.title}</p>
      <span
        className={`shrink-0 rounded-lg px-2 py-0.5 text-sm font-bold tabular-nums ${
          tone === 'good' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/15 text-rose-200'
        }`}
      >
        {rating.score}
      </span>
    </div>
  </div>
)

export const MemberPanel = ({ member, visible, top, side, bottom, sideAlign }: Props) => {
  const [showAll, setShowAll] = useState(false)
  const { profile } = member
  const { mounted, shown } = usePresence(visible)
  if (!mounted) return null

  return (
    <>
      <Html position={top} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <div className={`w-max -translate-x-1/2 -translate-y-full text-center ${fade(shown)}`}>
          <p className='text-3xl leading-none font-semibold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]'>{member.name}</p>
          {member.role && <p className='mt-1.5 text-sm text-white/70 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]'>{member.role}</p>}
        </div>
      </Html>

      <Html position={side} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <div className={`pointer-events-auto w-72 ${sideAlign === 'left' ? '-translate-x-full' : ''} ${glass} p-4 ${fade(shown)}`}>
          <div className='flex items-end justify-between gap-3'>
            <div>
              <p className='text-xs text-white/55'>Середня оцінка</p>
              <p className='mt-0.5 flex items-center gap-2 text-4xl leading-none font-semibold tracking-tight tabular-nums'>
                {profile.average !== null && <Star value={Number(profile.average)} className='h-8 w-8' />}
                {profile.average ?? '—'}
              </p>
            </div>
            <p className='pb-1 text-xs text-white/55'>{profile.booksLabel}</p>
          </div>

          <div className='mt-4 grid gap-2'>
            {profile.best && <ScoreBlock label='Найвища оцінка' rating={profile.best} tone='good' />}
            {profile.worst && <ScoreBlock label='Найнижча оцінка' rating={profile.worst} tone='bad' />}
          </div>

          {profile.ratings.length > 0 && (
            <div className='mt-3'>
              <button
                type='button'
                aria-expanded={showAll}
                onClick={() => setShowAll((open) => !open)}
                className='flex w-full items-center justify-between rounded-lg px-1 py-1.5 text-xs text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70'
              >
                <span>Усі оцінки ({profile.ratings.length})</span>
                <span aria-hidden className={`transition-transform duration-200 ${showAll ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>
              {showAll && (
                <ul className='mt-1 max-h-48 space-y-px overflow-y-auto overscroll-contain pr-1'>
                  {profile.ratings.map((rating) => (
                    <li key={rating.title} className='flex items-baseline justify-between gap-3 rounded-md px-1 py-1 text-[13px] odd:bg-white/[0.03]'>
                      <span className='truncate text-white/80'>{rating.title}</span>
                      <span className='shrink-0 font-semibold tabular-nums'>{rating.score}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </Html>

      {profile.perks.length > 0 && (
        <Html position={bottom} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`flex w-max max-w-md flex-wrap gap-2 ${sideAlign === 'right' ? '-translate-x-full justify-end' : 'justify-start'} ${fade(shown)}`}>
            {profile.perks.map((perk) => (
              <div key={perk.label} className={`${glass} rounded-full px-3.5 py-2`}>
                <p className={`text-xs font-semibold ${perk.tone === 'good' ? 'text-emerald-300' : 'text-rose-300'}`}>{perk.label}</p>
                <p className='text-[11px] text-white/60'>{perk.detail}</p>
              </div>
            ))}
          </div>
        </Html>
      )}
    </>
  )
}
