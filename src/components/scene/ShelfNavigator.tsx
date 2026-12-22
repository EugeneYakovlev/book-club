'use client'

import { useCallback, useEffect } from 'react'

import { shelfBookId } from './Shelf'
import { useSceneFocus } from './useSceneFocus'

const button =
  'pointer-events-auto grid h-12 w-12 place-items-center rounded-full bg-neutral-950/55 text-white ring-1 ring-white/15 backdrop-blur-xl transition duration-200 ' +
  'hover:bg-neutral-900/75 hover:ring-white/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ' +
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-neutral-950/55 disabled:hover:ring-white/15 disabled:active:scale-100'

const Chevron = ({ direction }: { direction: 'left' | 'right' }) => (
  <svg viewBox='0 0 24 24' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round' aria-hidden>
    <path d={direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
  </svg>
)

export const ShelfNavigator = ({ order }: { order: number[] }) => {
  const { armed, arm } = useSceneFocus()
  const index = armed?.startsWith('shelf-') ? order.indexOf(Number(armed.slice('shelf-'.length))) : -1
  const open = index >= 0
  const hasPrevious = open && index > 0
  const hasNext = open && index < order.length - 1

  const go = useCallback(
    (step: -1 | 1) => {
      const target = order[index + step]
      if (open && target !== undefined) arm(shelfBookId(target), 'shelf')
    },
    [arm, index, open, order]
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') go(-1)
      else if (event.key === 'ArrowRight') go(1)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, open])

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 ${open ? 'opacity-100' : 'invisible opacity-0'}`}
      aria-hidden={!open}
    >
      <div className='absolute inset-y-0 left-4 flex items-center md:left-8'>
        <button type='button' className={button} onClick={() => go(-1)} disabled={!hasPrevious} aria-label='Попередня книга'>
          <Chevron direction='left' />
        </button>
      </div>
      <div className='absolute inset-y-0 right-4 flex items-center md:right-8'>
        <button type='button' className={button} onClick={() => go(1)} disabled={!hasNext} aria-label='Наступна книга'>
          <Chevron direction='right' />
        </button>
      </div>
    </div>
  )
}
