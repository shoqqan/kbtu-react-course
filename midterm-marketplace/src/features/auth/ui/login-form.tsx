import { useState, type FormEvent } from 'react'
import { selectSessionExpired, useLoginMutation } from '@entities/session'
import { getErrorMessage } from '@shared/api/fake-server'
import { useAppSelector } from '@shared/lib/store'
import { Button } from '@shared/ui/button'
import { Field } from '@shared/ui/field'
import { EMPTY_LOGIN, validateLogin, type LoginForm as LoginValues } from '../model/validation'
import styles from './auth-form.module.css'

interface LoginFormProps {
  onSuccess: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [form, setForm] = useState<LoginValues>(EMPTY_LOGIN)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [login, { isLoading }] = useLoginMutation()
  const expired = useAppSelector(selectSessionExpired)

  // Derived on every render, shown only after the first submit.
  const errors = validateLogin(form)
  const visibleErrors = submitAttempted ? errors : {}

  function update(field: keyof LoginValues, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitAttempted(true)
    if (Object.keys(errors).length > 0) return

    setServerError(null)
    try {
      // The session slice stores the token when this mutation is fulfilled.
      await login(form).unwrap()
      onSuccess()
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {expired && (
        <p className={styles.notice} role="status">
          Your session has expired. Please log in again.
        </p>
      )}

      <Field label="Email" error={visibleErrors.email}>
        <input
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder="you@example.com"
          aria-invalid={Boolean(visibleErrors.email)}
        />
      </Field>

      <Field label="Password" error={visibleErrors.password}>
        <input
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          aria-invalid={Boolean(visibleErrors.password)}
        />
      </Field>

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}

      <Button type="submit" variant="primary" size="lg" className={styles.submit} disabled={isLoading}>
        {isLoading ? 'Logging in…' : 'Log in'}
      </Button>
    </form>
  )
}
