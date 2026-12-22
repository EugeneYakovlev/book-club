export interface SceneMember {
  id: number
  slug: string
  name: string
  role?: string
  pic: string
  profile: SceneMemberProfile
}

export interface SceneScore {
  title: string
  score: string
}

export interface SceneMemberProfile {
  average: string | null
  booksLabel: string
  best: SceneScore | null
  worst: SceneScore | null
  perks: Array<{ label: string; detail: string; tone: 'good' | 'bad' }>
  ratings: SceneScore[]
}

export interface SceneBook {
  id: number
  title: string
  author: string
  cover: string
  average: number
  place: number
  beer?: number
  discussionDate: string
  details: SceneBookDetails
}

export interface SceneBookDetails {
  year: number
  dateLabel: string
  controversy: string | null
  controversyLevel: number | null
  badges: Array<{ label: string; detail: string; tone: 'good' | 'bad' | 'neutral' }>
  ratings: Array<{ memberId: number; name: string; pic: string; score: string; value: number }>
}

export interface SceneCurrentBook {
  number: number
  slug: string
  title: string
  author: string
  year: number
  cover: string
  discussionDate: string
}

export interface SceneData {
  members: SceneMember[]
  books: SceneBook[]
  current: SceneCurrentBook | null
}

export type Vec3 = [number, number, number]

export type FocusTarget = 'table' | 'book' | 'shelf' | 'board'

export type GlowTarget = 'shelf' | 'board'
