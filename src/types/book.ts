import type { Rating } from "./rating"

export interface Book {
  id: number,
  title: string,
  slug: string,
  description?: string,
  cover: string,
  author: string,
  year: number,
  discussionDate: string,
  currentlyReading?: boolean,
  /** Empty bottles counted during the discussion. */
  beer?: number,
  ratings?: Rating[]
}

export type BookWithStats = Book & {
  average: number
  controversy: number | null
}
