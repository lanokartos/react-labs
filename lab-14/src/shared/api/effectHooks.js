import { useEffect, useState } from 'react'
import { useClient } from './client.js'

// Хуки даних вкладок fetch і Axios: запит в ефекті, стан — у компоненті. Що
// повертає кожен хук, описано в useApi.js.
//
// Стартовий проєкт: обидві вкладки поки працюють через ці хуки з fetch
// просто в ефекті, без API-клієнта. Вони не скасовують запиту, не
// відкидають відповіді, яка прийшла запізно, не помічають, що сервер
// недоступний, а «Спробувати ще» нічого не робить. У §4.4 ви переписуєте
// useRequest і useBooking на клієнт вкладки (useClient() з client.js).
function useRequest(path) {
  const client = useClient()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({
    key: null,
    data: undefined,
    error: null,
  })

  const currentKey = `${path}#${attempt}`

  useEffect(() => {
    const controller = new AbortController()

    client
      .get(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ key: currentKey, data, error: null })
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ key: currentKey, data: undefined, error })
      })

    return () => controller.abort()
  }, [client, path, currentKey])

  const isPending = result.key !== currentKey
  const isError = !isPending && result.error !== null

  return {
    data: isPending ? undefined : result.data,
    isPending,
    isError,
    error: isPending ? null : result.error,
    refetch: () => setAttempt((a) => a + 1),
  }
}

export function useMovies() {
  return useRequest('/movies')
}

export function useMovie(movieId) {
  return useRequest(`/movies/${movieId}`)
}

export function useMovieSessions(movieId) {
  return useRequest(`/sessions?movieId=${movieId}`)
}

export function useDaySessions(day) {
  return useRequest(`/sessions?day=${day}`)
}

export function useTickets() {
  return useRequest('/tickets')
}

// Бронювання стартового проєкту надсилає запит і викликає onSuccess, хоч би
// що відповів сервер.
export function useBooking(sessionId) {
  const client = useClient()
  const session = useRequest(`/sessions/${sessionId}`)
  const [bookState, setBookState] = useState({ isPending: false, error: null })

  function mutate(seats, { onSuccess, onError } = {}) {
    setBookState({ isPending: true, error: null })

    client
      .post('/bookings', { sessionId, seats })
      .then((data) => {
        setBookState({ isPending: false, error: null })
        onSuccess?.(data)
      })
      .catch((error) => {
        setBookState({ isPending: false, error })
        if (error.status === 409) {
          session.refetch()
        }
        onError?.(error)
      })
  }

  return {
    session,
    book: {
      mutate,
      isPending: bookState.isPending,
      isError: bookState.error !== null,
      error: bookState.error,
    },
  }
}
