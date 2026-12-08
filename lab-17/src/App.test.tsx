import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../tests/axe'
import { server } from '../tests/server'
import { App } from './App'

describe('App', () => {
  it('показує завантаження, а потім дванадцять книжок', async () => {
    render(<App />)

    expect(screen.getByText('Завантажуємо книжки…')).toBeInTheDocument()
    expect(await screen.findAllByRole('article')).toHaveLength(12)
  })

  it('пошук залишає лише відповідні книжки', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')
    await user.type(screen.getByRole('searchbox'), 'Космос')

    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(1)
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()
  })

  it('вибір жанру залишає лише книжки цього жанру', async () => {
    const user = userEvent.setup()
    render(<App />)

    await screen.findAllByRole('article')
    await user.selectOptions(screen.getByLabelText('Жанр'), 'Наука')

    const cards = screen.getAllByRole('article')
    expect(cards.length).toBeGreaterThan(0)
    expect(cards.length).toBeLessThan(12)
    for (const card of cards) {
      expect(within(card).getByText('Наука')).toBeInTheDocument()
    }
  })

  it('натискання «В обране» змінює лічильник у шапці', async () => {
    const user = userEvent.setup()
    render(<App />)

    const card = await screen.findByRole('article', { name: 'Космос' })
    expect(screen.getByText('Обране: 0')).toBeInTheDocument()

    await user.click(within(card).getByRole('button', { name: /В обране/ }))
    expect(screen.getByText('Обране: 1')).toBeInTheDocument()
  })

  it('показує помилку сервера і завантажує книжки після «Спробувати ще»', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('/api/books', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )

    render(<App />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Спробувати ще' }))
    expect(await screen.findAllByRole('article')).toHaveLength(12)
  })

  it('не має порушень доступності після завантаження книжок', async () => {
    const { container } = render(<App />)

    await screen.findAllByRole('article')
    await expectNoAxeViolations(container)
  })
})
