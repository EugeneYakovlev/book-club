'use client'

import { useId } from 'react'

const PATH = (() => {
  const cx = 12
  const cy = 12.6
  const outer = 11
  const inner = outer * 0.4
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    return `${(cx + r * Math.cos(a)).toFixed(3)} ${(cy + r * Math.sin(a)).toFixed(3)}`
  })
  return `M${points.join('L')}Z`
})()

export const Star = ({ value, max = 5, className = 'h-5 w-5' }: { value: number; max?: number; className?: string }) => {
  const id = useId()
  const fill = Math.min(1, Math.max(0, value / max))
  const edge = 1.54 + 20.92 * fill

  return (
    <svg viewBox='0 0 24 24' className={`shrink-0 overflow-visible ${className}`} aria-hidden>
      <defs>
        <clipPath id={id}>
          <rect x='-1' y='-1' width={fill >= 1 ? 26 : edge + 1} height='26' />
        </clipPath>
      </defs>
      <path d={PATH} fill='rgb(255 255 255 / 0.14)' stroke='rgb(255 255 255 / 0.14)' strokeWidth={1.6} strokeLinejoin='round' />
      <path d={PATH} fill='rgb(252 211 77)' stroke='rgb(252 211 77)' strokeWidth={1.6} strokeLinejoin='round' clipPath={`url(#${id})`} />
    </svg>
  )
}
