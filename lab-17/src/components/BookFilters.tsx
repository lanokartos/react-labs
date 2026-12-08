import { GenreSchema } from '../api/books'
import { GENRE_LABELS } from '../genres'
import type { GenreFilter } from '../types'

type BookFiltersProps = {
  query: string
  genre: GenreFilter
  onQueryChange: (query: string) => void
  onGenreChange: (genre: GenreFilter) => void
}

export function BookFilters({
  query,
  genre,
  onQueryChange,
  onGenreChange,
}: BookFiltersProps) {
  function handleGenreChange(value: string) {
    if (value === 'all') {
      onGenreChange('all')
      return
    }
    const parsed = GenreSchema.safeParse(value)
    if (parsed.success) {
      onGenreChange(parsed.data)
    }
  }

  return (
    <div className="filters">
      <label>
        Пошук за назвою або автором
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <label>
        Жанр
        <select
          value={genre}
          onChange={(event) => handleGenreChange(event.target.value)}
        >
          <option value="all">Усі жанри</option>
          {Object.entries(GENRE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
