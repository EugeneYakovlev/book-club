'use client'

import { useMemo, useState } from 'react'

import { getRatingLevel } from '@/utils/books'
import { MEMBER_COLOR_PALETTE } from '@/utils/member'

import { usePresence } from './presence'
import { Star } from './Star'
import type { SceneBook, SceneMember } from './types'
import { useSceneFocus } from './useSceneFocus'

type Order = 'best' | 'worst'
type Source = number | null | 'reading'
type View = 'simple' | 'extended'

const HEAT = [
  'bg-rose-500/35',
  'bg-rose-500/25',
  'bg-rose-400/15',
  'bg-yellow-500/15',
  'bg-lime-500/15',
  'bg-emerald-500/18',
  'bg-green-500/25',
  'bg-emerald-500/35'
] as const

const PLACE_STYLES: Record<number, string> = {
  1: 'bg-amber-300 text-amber-950',
  2: 'bg-slate-200 text-slate-900',
  3: 'bg-orange-300 text-orange-950'
}

const pill = (active: boolean) =>
  `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ring-1 transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
    active ? 'bg-white text-neutral-950 ring-white' : 'bg-white/[0.06] text-white/75 ring-white/10 hover:bg-white/[0.12] hover:text-white'
  }`

function scoreOf(book: SceneBook, source: Source) {
  if (source === null) return book.average
  if (source === 'reading') return book.id
  return book.details.ratings.find((rating) => rating.memberId === source)?.value ?? null
}

function sortBooks(books: SceneBook[], order: Order, source: Source) {
  const direction = (order === 'best' ? -1 : 1) * (source === 'reading' ? -1 : 1)
  return [...books].sort((a, b) => {
    const scoreA = scoreOf(a, source)
    const scoreB = scoreOf(b, source)
    if (scoreA === null || scoreB === null) {
      if (scoreA === scoreB) return 0
      return scoreA === null ? 1 : -1
    }
    if (scoreA !== scoreB) return (scoreA - scoreB) * direction
    if (a.average !== b.average) return (a.average - b.average) * direction
    return a.title.localeCompare(b.title, 'uk')
  })
}

const Arrow = ({ up }: { up: boolean }) => (
  <svg viewBox='0 0 24 24' className='h-3.5 w-3.5' fill='none' stroke='currentColor' strokeWidth={2.4} strokeLinecap='round' strokeLinejoin='round' aria-hidden>
    <path d={up ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
  </svg>
)

const BookList = ({ books, colour }: { books: SceneBook[]; colour: (memberId: number) => string }) => (
  <ol className='flex-1 space-y-2 overflow-y-auto overscroll-contain p-4'>
    {books.map((book) => (
      <li key={book.id} className='flex items-center gap-3 rounded-xl bg-white/[0.05] p-2.5 ring-1 ring-white/[0.08]'>
        <span
          title={`${book.place} місце за середньою оцінкою клубу`}
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums ${
            PLACE_STYLES[book.place] ?? 'bg-white/[0.08] text-white/70 ring-1 ring-white/10'
          }`}
        >
          {book.place}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small cover inside the scene's overlay */}
        <img src={book.cover} alt='' className='h-16 w-11 shrink-0 rounded-md object-cover ring-1 ring-white/10' />
        <div className='min-w-0 flex-1'>
          <p className='line-clamp-2 text-[15px] leading-snug font-semibold'>{book.title}</p>
          <p className='truncate text-sm text-white/50'>
            {book.author}, {book.details.year}
          </p>
          <div className='mt-1.5 flex flex-wrap gap-1'>
            {book.details.ratings.map((rating) => (
              <span
                key={rating.memberId}
                title={`${rating.name}: ${rating.score}`}
                className='inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-1.5 py-0.5 text-xs font-semibold text-white/75 tabular-nums ring-1 ring-white/10'
              >
                <span aria-hidden className='h-1.5 w-1.5 rounded-full' style={{ backgroundColor: colour(rating.memberId) }} />
                {rating.score}
              </span>
            ))}
          </div>
        </div>
        <p className='flex shrink-0 items-center gap-1.5 text-xl font-semibold tabular-nums'>
          <Star value={book.average} className='h-4 w-4' />
          {book.average.toFixed(2)}
        </p>
      </li>
    ))}
  </ol>
)

interface TableProps {
  books: SceneBook[]
  members: SceneMember[]
  source: Source
  order: Order
  heat: boolean
  onSort: (source: Source) => void
}

const RatingTable = ({ books, members, source, order, heat, onSort }: TableProps) => {
  const heading = (key: Source, label: React.ReactNode, title: string, align = 'justify-center') => {
    const active = source === key
    return (
      <button
        type='button'
        onClick={() => onSort(key)}
        aria-label={`Сортувати: ${title}`}
        className={`flex w-full items-center gap-1 rounded-lg px-1.5 py-0.5 transition duration-200 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-white/80 ${align} ${
          active ? 'text-white' : 'text-white/60 hover:text-white'
        }`}
      >
        {label}
        <span className={active ? 'opacity-100' : 'opacity-0'}>
          <Arrow up={(order === 'worst') !== (key === 'reading')} />
        </span>
      </button>
    )
  }

  return (
    <div className='flex-1 overflow-auto overscroll-contain'>
      <table className='w-full border-separate border-spacing-0 text-left'>
        <caption className='sr-only'>Оцінки учасників клубу за кожну прочитану книгу</caption>
        <thead>
          <tr>
            <th scope='col' className='sticky top-0 left-0 z-30 border-b border-white/10 bg-neutral-900/95 px-3 py-1.5 text-sm font-medium backdrop-blur'>
              {heading('reading', 'Книга', 'за порядком читання', 'justify-start')}
            </th>
            {members.map((member) => (
              <th
                key={member.id}
                scope='col'
                className='sticky top-0 z-20 w-20 border-b border-white/10 bg-neutral-900/95 px-1 py-1.5 text-sm font-medium backdrop-blur'
              >
                {heading(
                  member.id,
                  <span className='flex flex-col items-center gap-1'>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a small avatar inside the scene's overlay */}
                    <img src={member.pic} alt='' className='h-7 w-7 rounded-md object-cover object-top ring-1 ring-white/10' />
                    {member.name}
                  </span>,
                  `оцінки ${member.name}`
                )}
              </th>
            ))}
            <th scope='col' className='sticky top-0 z-20 w-24 border-b border-white/10 bg-neutral-900/95 px-1 py-1.5 text-sm font-medium backdrop-blur'>
              {heading(
                null,
                <span className='flex flex-col items-center gap-1'>
                  <Star value={5} className='h-5 w-5' />
                  Середня
                </span>,
                'середня оцінка клубу'
              )}
            </th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.id} className='group'>
              <th
                scope='row'
                className='sticky left-0 z-10 border-b border-white/[0.06] bg-neutral-950/90 px-3 py-1.5 font-normal backdrop-blur group-hover:bg-neutral-800/95'
              >
                <span className='flex items-center gap-2.5'>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small cover inside the scene's overlay */}
                  <img src={book.cover} alt='' className='h-10 w-7 shrink-0 rounded object-cover ring-1 ring-white/10' />
                  <span className='min-w-0'>
                    <span className='block text-[11px] leading-tight text-white/45 tabular-nums'>
                      №{book.id}, {book.details.dateLabel}
                    </span>
                    <span className='line-clamp-2 text-sm leading-tight font-semibold'>{book.title}</span>
                  </span>
                </span>
              </th>
              {members.map((member) => {
                const rating = book.details.ratings.find((item) => item.memberId === member.id)
                return (
                  <td
                    key={member.id}
                    className={`border-b border-l border-white/[0.06] text-center text-base font-semibold tabular-nums transition-colors ${
                      heat && rating ? HEAT[getRatingLevel(rating.value) - 1] : source === member.id ? 'bg-white/[0.05]' : ''
                    } ${heat ? '' : 'group-hover:bg-white/[0.06]'}`}
                  >
                    {rating ? rating.score : <span className='text-white/30'>—</span>}
                  </td>
                )
              })}
              <td
                className={`border-b border-l border-white/10 text-center text-lg font-semibold tabular-nums ${
                  heat ? HEAT[getRatingLevel(book.average) - 1] : 'bg-white/[0.04] group-hover:bg-white/[0.08]'
                }`}
              >
                {book.average.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const BoardPanel = ({ books, members }: { books: SceneBook[]; members: SceneMember[] }) => {
  const { area, dismiss } = useSceneFocus()
  const { mounted, shown } = usePresence(area === 'board')
  const [view, setView] = useState<View>('simple')
  const [simpleOrder, setSimpleOrder] = useState<Order>('best')
  const [order, setOrder] = useState<Order>('best')
  const [source, setSource] = useState<Source>(null)
  const [heat, setHeat] = useState(false)
  const ranked = useMemo(() => sortBooks(books, simpleOrder, null), [books, simpleOrder])
  const sorted = useMemo(() => sortBooks(books, order, source), [books, order, source])
  const colours = useMemo(() => new Map(members.map((member, i) => [member.id, MEMBER_COLOR_PALETTE[i % MEMBER_COLOR_PALETTE.length]])), [members])
  const colour = (memberId: number) => colours.get(memberId) ?? MEMBER_COLOR_PALETTE[0]

  const sortBy = (key: Source) => {
    if (key === source) setOrder(order === 'best' ? 'worst' : 'best')
    else {
      setSource(key)
      setOrder('best')
    }
  }

  if (!mounted) return null

  return (
    <aside
      aria-label='Рейтинг книг клубу'
      className={`absolute top-6 bottom-6 left-4 z-20 flex flex-col rounded-2xl bg-neutral-950/70 text-white ring-1 ring-white/12 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform] duration-300 ease-out md:left-8 ${
        view === 'extended' ? 'w-[min(46rem,calc(100vw-2rem))]' : 'w-[min(31rem,calc(100vw-2rem))]'
      } ${shown ? 'translate-x-0 opacity-100' : 'invisible -translate-x-4 opacity-0'}`}
    >
      <div className='flex items-center justify-between gap-4 px-5 pt-4 pb-3'>
        <h2 className='text-xl leading-tight font-semibold tracking-tight'>Рейтинг чотирьох вальтів</h2>
        <button
          type='button'
          onClick={dismiss}
          aria-label='Закрити рейтинг'
          className='grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] text-white/70 ring-1 ring-white/10 transition duration-200 hover:bg-white/[0.12] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80'
        >
          <svg viewBox='0 0 24 24' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' aria-hidden>
            <path d='M6 6l12 12M18 6L6 18' />
          </svg>
        </button>
      </div>

      <div className='flex flex-wrap items-center gap-2 border-b border-white/10 px-5 pb-3'>
        <Segmented
          label='Вигляд'
          value={view}
          onChange={setView}
          options={[
            ['simple', 'Простий'],
            ['extended', 'Розширений']
          ]}
        />
        {view === 'simple' ? (
          <Segmented
            label='Порядок'
            value={simpleOrder}
            onChange={setSimpleOrder}
            options={[
              ['best', 'Від найвищої'],
              ['worst', 'Від найнижчої']
            ]}
          />
        ) : (
          <button type='button' className={`${pill(heat)} ml-auto`} aria-pressed={heat} onClick={() => setHeat(!heat)}>
            Теплова мапа
          </button>
        )}
      </div>

      {view === 'simple' ? (
        <BookList books={ranked} colour={colour} />
      ) : (
        <RatingTable books={sorted} members={members} source={source} order={order} heat={heat} onSort={sortBy} />
      )}
    </aside>
  )
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange
}: {
  label: string
  value: T
  options: Array<[T, string]>
  onChange: (value: T) => void
}) {
  return (
    <div className='inline-flex rounded-full bg-white/[0.06] p-0.5 ring-1 ring-white/10' role='group' aria-label={label}>
      {options.map(([key, text]) => (
        <button
          key={key}
          type='button'
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`rounded-full px-3 py-1 text-sm font-medium transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
            value === key ? 'bg-white text-neutral-950' : 'text-white/70 hover:text-white'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
