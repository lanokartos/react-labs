import type { Book, GenreFilter } from './types'

export function filterBooks(
  books: Book[],
  query: string,
  genre: GenreFilter,
): Book[] {
  const text = query.trim().toLowerCase()
  return books.filter(
    (book) =>
      (genre === 'all' || book.genre === genre) &&
      (book.title.toLowerCase().includes(text) ||
        book.author.toLowerCase().includes(text)),
  )
}
