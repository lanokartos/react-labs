// Хуки даних вкладки TanStack Query: useQuery і useMutation (§4.6, §4.7).
// Що повертає кожен хук, описано в useApi.js.
//
// Стартовий проєкт: заготовки. Кожна повертає помилку, тож сторінки цієї
// вкладки показують «Не вдалося завантажити дані» з її повідомленням.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useUser } from '../auth/session.js'
import { fetchClient } from './fetchClient.js'

export function useMovies() {
  return useQuery({
    queryKey: ['movies'],
    queryFn: ({ signal }) => fetchClient.get('/movies', { signal }),
  })
}

export function useMovie(movieId) {
  return useQuery({
    queryKey: ['movies', movieId],
    queryFn: ({ signal }) => fetchClient.get(`/movies/${movieId}`, { signal }),
  })
}

export function useMovieSessions(movieId) {
  return useQuery({
    queryKey: ['sessions', { movieId }],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions?movieId=${movieId}`, { signal }),
  })
}

export function useDaySessions(day) {
  return useQuery({
    queryKey: ['sessions', { day }],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions?day=${day}`, { signal }),
  })
}

export function useTickets() {
  const user = useUser()
  return useQuery({
    queryKey: ['tickets', user?.email],
    queryFn: ({ signal }) => fetchClient.get('/tickets', { signal }),
  })
}

export function useBooking(sessionId) {
  const queryClient = useQueryClient()
  const session = useQuery({
    queryKey: ['session', sessionId],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions/${sessionId}`, { signal }),
    staleTime: 0,
  })

  const book = useMutation({
    mutationFn: (seats) => fetchClient.post('/bookings', { sessionId, seats }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      queryClient.invalidateQueries({ queryKey: ['session', sessionId] })
    },
    onError: (error) => {
      if (error.status === 409) {
        queryClient.invalidateQueries({ queryKey: ['session', sessionId] })
      }
    },
  })

  return { session, book }
}
