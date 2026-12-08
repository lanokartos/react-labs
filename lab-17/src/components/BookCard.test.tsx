import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Book } from '../types'
import { BookCard } from './BookCard'

const book: Book = {
  id: 'dune',
  title: 'Дюна',
  author: 'Френк Герберт',
  year: 1965,
  genre: 'fantasy',
}

describe('BookCard', () => {
  it('показує назву як заголовок, автора і рік видання', () => {
    render(
      <BookCard book={book} isFavorite={false} onToggleFavorite={vi.fn()} />,
    )

    expect(screen.getByRole('heading', { name: 'Дюна' })).toBeInTheDocument()
    expect(screen.getByText(/Френк Герберт/)).toBeInTheDocument()
    expect(screen.getByText(/1965/)).toBeInTheDocument()
  })

  it('позначає кнопку «В обране» натиснутою відповідно до isFavorite', () => {
    const { rerender } = render(
      <BookCard book={book} isFavorite={false} onToggleFavorite={vi.fn()} />,
    )

    expect(
      screen.getByRole('button', { name: /В обране/, pressed: false }),
    ).toBeInTheDocument()

    rerender(
      <BookCard book={book} isFavorite={true} onToggleFavorite={vi.fn()} />,
    )

    expect(
      screen.getByRole('button', { name: /В обране/, pressed: true }),
    ).toBeInTheDocument()
  })

  it('викликає onToggleFavorite з id книжки при натисканні на кнопку', async () => {
    const user = userEvent.setup()
    const onToggleFavorite = vi.fn()

    render(
      <BookCard
        book={book}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
      />,
    )

    await user.click(screen.getByRole('button', { name: /В обране/ }))

    expect(onToggleFavorite).toHaveBeenCalledTimes(1)
    expect(onToggleFavorite).toHaveBeenCalledWith('dune')
  })
})
