import { type FormEvent, useId, useState } from 'react'
import type { Suggestion } from '../types'

const EMPTY: Suggestion = { title: '', author: '', email: '' }

type FormErrors = Partial<Suggestion>
type FormStatus = 'idle' | 'sending' | 'sent' | 'failed'

function validate(values: Suggestion): FormErrors {
  const errors: FormErrors = {}
  if (values.title.trim() === '') {
    errors.title = 'Вкажіть назву книжки'
  }
  if (values.author.trim() === '') {
    errors.author = 'Вкажіть автора'
  }
  if (values.email.trim() === '') {
    errors.email = 'Вкажіть email'
  } else if (!values.email.includes('@')) {
    errors.email = 'Email має містити символ @'
  }
  return errors
}

type FieldProps = {
  label: string
  type?: string
  value: string
  error: string | undefined
  onChange: (value: string) => void
}

function Field({ label, type = 'text', value, error, onChange }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

type SuggestionFormProps = {
  onSubmit: (suggestion: Suggestion) => Promise<void>
}

export function SuggestionForm({ onSubmit }: SuggestionFormProps) {
  const [values, setValues] = useState<Suggestion>(EMPTY)
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<FormStatus>('idle')

  function update(name: keyof Suggestion, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setStatus('sending')
    try {
      await onSubmit(values)
      setStatus('sent')
      setValues(EMPTY)
    } catch {
      setStatus('failed')
    }
  }

  return (
    <form className="suggestion-form" noValidate onSubmit={handleSubmit}>
      <Field
        label="Назва"
        value={values.title}
        error={errors.title}
        onChange={(value) => update('title', value)}
      />
      <Field
        label="Автор"
        value={values.author}
        error={errors.author}
        onChange={(value) => update('author', value)}
      />
      <Field
        label="Ваш email"
        type="email"
        value={values.email}
        error={errors.email}
        onChange={(value) => update('email', value)}
      />
      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Надсилаємо…' : 'Запропонувати'}
      </button>
      {status === 'sent' && (
        <p role="status">Дякуємо! Ми розглянемо вашу пропозицію.</p>
      )}
      {status === 'failed' && (
        <p role="alert">Не вдалося надіслати. Спробуйте ще раз.</p>
      )}
    </form>
  )
}
