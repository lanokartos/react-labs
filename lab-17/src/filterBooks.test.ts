import { describe, expect, it } from 'vitest'
import { filterBooks } from './filterBooks'
import type { Book } from './types'

const books: Book[] = [
  {
    id: '1',
    title: 'Космос',
    author: 'Карл Саган',
    year: 1980,
    genre: 'science',
  },
  {
    id: '2',
    title: 'Тіні забутих предків',
    author: 'Михайло Коцюбинський',
    year: 1911,
    genre: 'novel',
  },
  {
    id: '3',
    title: 'Дюна',
    author: 'Френк Герберт',
    year: 1965,
    genre: 'fantasy',
  },
  {
    id: '4',
    title: 'Коротка історія часу',
    author: 'Стівен Гокінг',
    year: 1988,
    genre: 'science',
  },
]

const titles = (list: Book[]) => list.map((book) => book.title)

describe('filterBooks', () => {
  it('знаходить книжку за частиною назви', () => {
    expect(titles(filterBooks(books, 'історія', 'all'))).toEqual([
      'Коротка історія часу',
    ])
  })

  it('знаходить книжку за частиною імені автора', () => {
    expect(titles(filterBooks(books, 'Саган', 'all'))).toEqual(['Космос'])
  })

  it('не залежить від регістру в пошуку', () => {
    expect(titles(filterBooks(books, 'ДЮНА', 'all'))).toEqual(['Дюна'])
    expect(titles(filterBooks(books, 'гокінг', 'all'))).toEqual([
      'Коротка історія часу',
    ])
  })

  it('залишає лише книжки обраного жанру', () => {
    expect(titles(filterBooks(books, '', 'science'))).toEqual([
      'Космос',
      'Коротка історія часу',
    ])
  })

  it('застосовує пошук і жанр разом', () => {
    expect(titles(filterBooks(books, 'Космос', 'science'))).toEqual(['Космос'])
    expect(titles(filterBooks(books, 'Ко', 'novel'))).toEqual([
      'Тіні забутих предків',
    ])
  })

  it('повертає всі книжки при порожньому пошуку і жанрі all', () => {
    expect(filterBooks(books, '', 'all')).toEqual(books)
  })
})
