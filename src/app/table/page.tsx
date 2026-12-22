import type { Metadata } from 'next'
import Link from 'next/link'

import { ClubTable } from '@/components/scene/ClubTable'
import type { SceneBookDetails, SceneData, SceneMemberProfile, SceneScore } from '@/components/scene/types'

import { getBookSuperlatives, getBooksWithStats, getCurrentBook, getMembers } from '@/data/selectors'
import { getBookPlaces, getControversyLevel } from '@/utils/books'
import { formatDiscussionDate } from '@/utils/date'
import type { BookWithStats } from '@/types/book'
import type { Member, MemberBookRating } from '@/types/member'
import {
  getLeadersFromMembers,
  getMemberAverageRating,
  getMemberHighestRating,
  getMemberLowestRating,
  getMemberRatingCounts,
  getMemberRatings
} from '@/utils/member'

export const metadata: Metadata = {
  title: 'Стіл клубу',
  description: 'Стіл книжкового клубу «Чотири вальта»: учасники, книга, яку обговорюємо, і прочитані книги.'
}

const score = (rating: MemberBookRating): SceneScore => ({
  title: rating.book.title,
  score: rating.rating.label || String(rating.rating.value)
})

function booksLabel(count: number) {
  const form = new Intl.PluralRules('uk-UA').select(count)
  const noun = form === 'one' ? 'прочитана книга' : form === 'few' ? 'прочитані книги' : 'прочитаних книг'
  return `${count} ${noun}`
}

function getProfile(member: Member, books: BookWithStats[]): SceneMemberProfile {
  const ratings = getMemberRatings(member.id, books)
  const average = getMemberAverageRating(ratings)
  const best = getMemberHighestRating(ratings)
  const worst = getMemberLowestRating(ratings)
  const loyal = getLeadersFromMembers(getMemberRatingCounts(books, 'highest')).find((leader) => leader.memberId === member.id)
  const critic = getLeadersFromMembers(getMemberRatingCounts(books, 'lowest')).find((leader) => leader.memberId === member.id)

  const perks: SceneMemberProfile['perks'] = []
  if (loyal) perks.push({ label: 'Найлояльніший читач', detail: `Найбільше найвищих оцінок: ${loyal.count}`, tone: 'good' })
  if (critic) perks.push({ label: 'Найсуворіший критик', detail: `Найбільше найнижчих оцінок: ${critic.count}`, tone: 'bad' })

  return {
    average: average === null ? null : average.toFixed(2),
    booksLabel: booksLabel(ratings.length),
    best: best ? score(best) : null,
    worst: worst ? score(worst) : null,
    perks,
    ratings: ratings.map(score)
  }
}

function getBookDetails(book: BookWithStats, byId: Map<number, Member>, records: ReturnType<typeof getBookSuperlatives>): SceneBookDetails {
  const badges: SceneBookDetails['badges'] = []

  if (records && records.highestAverage > records.lowestAverage) {
    if (book.average === records.highestAverage)
      badges.push({ label: 'Найкраща книжка клубу', detail: `Найвища середня оцінка: ${records.highestAverage.toFixed(2)}`, tone: 'good' })
    if (book.average === records.lowestAverage)
      badges.push({ label: 'Найгірша книжка клубу', detail: `Найнижча середня оцінка: ${records.lowestAverage.toFixed(2)}`, tone: 'bad' })
  }
  if (records && book.controversy !== null && records.highestControversy > records.lowestControversy) {
    if (book.controversy === records.highestControversy)
      badges.push({ label: 'Найсуперечливіша книжка', detail: 'Думки учасників розійшлися найсильніше', tone: 'neutral' })
    if (book.controversy === records.lowestControversy) badges.push({ label: 'Унісон клубу', detail: 'Думки учасників зійшлися найсильніше', tone: 'neutral' })
  }

  return {
    year: book.year,
    dateLabel: formatDiscussionDate(book.discussionDate),
    controversy: book.controversy === null ? null : book.controversy.toFixed(2),
    controversyLevel: book.controversy === null ? null : getControversyLevel(book.controversy),
    badges,
    ratings: (book.ratings ?? []).flatMap((rating) => {
      const member = byId.get(rating.memberId)
      return member ? [{ memberId: member.id, name: member.name, pic: member.pic, score: rating.label || String(rating.value), value: rating.value }] : []
    })
  }
}

function getSceneData(): SceneData {
  const current = getCurrentBook()
  const rated = getBooksWithStats()
  const members = getMembers()
  const byId = new Map(members.map((member) => [member.id, member]))
  const records = getBookSuperlatives()
  const places = getBookPlaces(rated)

  return {
    members: members.map((member) => ({
      id: member.id,
      slug: member.slug,
      name: member.name,
      role: member.role,
      pic: member.pic,
      profile: getProfile(member, rated)
    })),
    books: rated.map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover,
      average: book.average,
      place: places.get(book.id) ?? 0,
      beer: book.beer,
      discussionDate: book.discussionDate,
      details: getBookDetails(book, byId, records)
    })),
    current: current
      ? {
          number: current.id,
          slug: current.slug,
          title: current.title,
          author: current.author,
          year: current.year,
          cover: current.cover,
          discussionDate: current.discussionDate
        }
      : null
  }
}

const TablePage = () => {
  const data = getSceneData()
  const dateLabel = data.current ? formatDiscussionDate(data.current.discussionDate) : ''

  return (
    <section className='relative -mt-20 h-svh w-full'>
      <h1 className='sr-only'>Стіл клубу «Чотири вальта»</h1>
      <ClubTable data={data} dateLabel={dateLabel} />

      <nav aria-label='Стіл клубу' className='sr-only'>
        {data.current && (
          <p>
            <Link href={`/books/${data.current.slug}`}>
              Зараз читаємо: {data.current.title}, обговорення {dateLabel}
            </Link>
          </p>
        )}
        <ul>
          {data.members.map((member) => (
            <li key={member.id}>
              <Link href={`/members/${member.slug}`}>{member.name}</Link>
            </li>
          ))}
        </ul>
        <p>
          <Link href='/stats/rating'>Рейтинг книг</Link>
        </p>
      </nav>
    </section>
  )
}

export default TablePage
