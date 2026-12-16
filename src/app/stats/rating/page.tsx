import type { Metadata } from 'next'

import { Section } from '@/components/layouts/Section'
import { BookRanking } from '@/components/stats/BookRanking'

import { getBooksWithStats, getMembers } from '@/data/selectors'

export const metadata: Metadata = {
  title: 'Рейтинг книг',
  description: 'Усі прочитані книги клубу «Чотири вальта» за місцями: від найкращої до найгіршої.'
}

const RatingPage = () => {
  const books = getBooksWithStats()
  const members = getMembers()

  return (
    <Section eyebrow='Зал слави' title='Рейтинг книг' className='mb-12'>
      <p className='mx-auto mt-4 max-w-lg text-center text-sm leading-6 text-slate-500 dark:text-slate-400'>
        Усі прочитані книги за середньою оцінкою клубу. Можна перевернути порядок або подивитися, як книги
        розставив кожен із нас.
      </p>
      <BookRanking books={books} members={members} />
    </Section>
  )
}

export default RatingPage
