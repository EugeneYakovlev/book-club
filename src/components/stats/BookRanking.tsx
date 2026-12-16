'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

import type { BookWithStats } from '@/types/book'
import type { Member } from '@/types/member'

import { getBookPlaces } from '@/utils/books'
import { getMemberColor } from '@/utils/member'
import { Panel } from '@/components/ui/Panel'
import { PillButton } from '@/components/ui/PillButton'
import { StarIcon } from '@/components/ui/StarIcon'

interface Props {
  books: BookWithStats[]
  members: Member[]
}

type Order = 'best' | 'worst'

/** `null` sorts by the club average, a member id by that member's own score. */
type ScoreSource = number | null

const PLACE_STYLES: Record<number, string> = {
  1: 'bg-amber-300 text-amber-950',
  2: 'bg-slate-300 text-slate-900',
  3: 'bg-orange-300 text-orange-950'
}

const DEFAULT_PLACE_STYLE =
  'bg-white text-slate-500 ring-1 ring-slate-900/10 dark:bg-white/5 dark:text-slate-400 dark:ring-white/10'

function getMemberScore(book: BookWithStats, memberId: number) {
  return book.ratings?.find((rating) => rating.memberId === memberId)?.value ?? null
}

function sortBooks(books: BookWithStats[], order: Order, source: ScoreSource) {
  const direction = order === 'best' ? -1 : 1
  const scoreOf = (book: BookWithStats) => (source === null ? book.average : getMemberScore(book, source))

  return [...books].sort((a, b) => {
    const scoreA = scoreOf(a)
    const scoreB = scoreOf(b)

    // A book the chosen member did not rate always goes to the end.
    if (scoreA === null || scoreB === null) {
      if (scoreA === scoreB) return 0
      return scoreA === null ? 1 : -1
    }

    if (scoreA !== scoreB) return (scoreA - scoreB) * direction
    if (a.average !== b.average) return (a.average - b.average) * direction

    return a.title.localeCompare(b.title, 'uk')
  })
}

export const BookRanking = ({ books, members }: Props) => {
  const [order, setOrder] = useState<Order>('best')
  const [source, setSource] = useState<ScoreSource>(null)

  const places = getBookPlaces(books)
  const sorted = sortBooks(books, order, source)
  const sourceMember = members.find((member) => member.id === source)

  return (
    <Panel className='mx-auto mt-10 max-w-4xl'>
      <div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-1.5' role='group' aria-label='Чия оцінка'>
          <PillButton isActive={source === null} aria-pressed={source === null} onClick={() => setSource(null)}>
            Загальна
          </PillButton>
          {members.map((member) => (
            <PillButton
              key={member.id}
              isActive={source === member.id}
              aria-pressed={source === member.id}
              onClick={() => setSource(member.id)}>
              <span
                aria-hidden='true'
                className='h-2 w-2 rounded-full'
                style={{ backgroundColor: getMemberColor(member.id, members) }}
              />
              {member.name}
            </PillButton>
          ))}
        </div>
        <div className='flex items-center gap-1.5' role='group' aria-label='Порядок'>
          <PillButton isActive={order === 'best'} aria-pressed={order === 'best'} onClick={() => setOrder('best')}>
            Від найвищої
          </PillButton>
          <PillButton isActive={order === 'worst'} aria-pressed={order === 'worst'} onClick={() => setOrder('worst')}>
            Від найнижчої
          </PillButton>
        </div>
      </div>

      <ol className='flex flex-col gap-2.5'>
        {sorted.map((book) => {
          const place = places.get(book.id) ?? 0
          const memberScore = source === null ? null : getMemberScore(book, source)

          return (
            <li key={book.id}>
              <Link
                href={`/books/${book.slug}`}
                className='group flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/60 p-2.5 transition duration-200 sm:gap-4 sm:p-3 lg:hover:-translate-y-0.5 lg:hover:shadow-md dark:border-white/10 dark:bg-white/5'>
                <span
                  title={`${place} місце за середньою оцінкою клубу`}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black tabular-nums shadow-sm ${
                    PLACE_STYLES[place] ?? DEFAULT_PLACE_STYLE
                  }`}>
                  {place}
                </span>

                <Image
                  src={book.cover}
                  alt=''
                  width={120}
                  height={180}
                  className='h-16 w-11 shrink-0 rounded-md object-cover shadow-sm ring-1 ring-slate-900/10 sm:h-20 sm:w-14 dark:ring-white/10'
                />

                <div className='min-w-0 flex-1'>
                  <p className='line-clamp-2 text-sm font-black leading-5 text-slate-800 transition-colors group-hover:text-violet-700 dark:text-slate-100 dark:group-hover:text-violet-300'>
                    {book.title}
                  </p>
                  <p className='truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400'>
                    {book.author}, {book.year}
                  </p>
                  <div className='mt-2 flex flex-wrap items-center gap-1'>
                    {(book.ratings ?? []).map((rating) => {
                      const member = members.find((item) => item.id === rating.memberId)
                      const isChosen = rating.memberId === source

                      return (
                        <span
                          key={rating.memberId}
                          title={`${member?.name ?? 'Учасник'}: ${rating.label || rating.value}`}
                          className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ring-1 transition ${
                            isChosen
                              ? 'bg-violet-600 text-white ring-violet-600'
                              : source === null
                                ? 'bg-white/70 text-slate-600 ring-slate-900/5 dark:bg-white/10 dark:text-slate-300 dark:ring-white/10'
                                : 'bg-white/40 text-slate-400 ring-slate-900/5 dark:bg-white/5 dark:text-slate-500 dark:ring-white/5'
                          }`}>
                          <span
                            aria-hidden='true'
                            className='h-1.5 w-1.5 rounded-full'
                            style={{ backgroundColor: getMemberColor(rating.memberId, members) }}
                          />
                          {rating.value}
                        </span>
                      )
                    })}
                  </div>
                </div>

                <div className='shrink-0 text-right'>
                  {source === null ? (
                    <p className='flex items-center gap-1.5 text-xl font-black tabular-nums text-slate-800 sm:text-2xl dark:text-slate-100'>
                      <StarIcon className='h-4 w-4 text-amber-500' />
                      {book.average.toFixed(2)}
                    </p>
                  ) : (
                    <>
                      <p className='text-xl font-black tabular-nums text-violet-700 sm:text-2xl dark:text-violet-300'>
                        {memberScore === null ? '—' : memberScore}
                      </p>
                      <p className='text-[10px] font-semibold tabular-nums text-slate-500 dark:text-slate-400'>
                        середня {book.average.toFixed(2)}
                      </p>
                    </>
                  )}
                </div>
              </Link>
            </li>
          )
        })}
      </ol>

      {sourceMember && (
        <p className='mt-5 text-center text-xs text-slate-500 dark:text-slate-400'>
          Порядок за оцінками: {sourceMember.name}. Номер ліворуч — місце книги за середньою оцінкою клубу.
        </p>
      )}
    </Panel>
  )
}
