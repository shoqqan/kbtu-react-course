import { useState, type FormEvent } from 'react'
import { useRegisterMutation } from '@entities/session'
import { getErrorMessage } from '@shared/api/fake-server'
import { Button } from '@shared/ui/button'
import { Field } from '@shared/ui/field'
import { EMPTY_REGISTER, MIN_PASSWORD, validateRegister, type RegisterForm as RegisterValues } from '../model/validation'
import styles from './auth-form.module.css'

interface RegisterFormProps {
  onSuccess: () => void
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [form, setForm] = useState<RegisterValues>(EMPTY_REGISTER)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [register, { isLoading }] = useRegisterMutation()

  const errors = validateRegister(form)
  const visibleErrors = submitAttempted ? errors : {}

  function update(field: keyof RegisterValues, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitAttempted(true)
    if (Object.keys(errors).length > 0) return

    setServerError(null)
    try {
      // A new account is logged in right away: the server answers with a token.
      await register({ name: form.name, email: form.email, password: form.password }).unwrap()
      onSuccess()
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field label="Name" error={visibleErrors.name}>
        <input
          autoComplete="name"
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="Aruzhan K."
          maxLength={40}
          aria-invalid={Boolean(visibleErrors.name)}
        />
      </Field>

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

      <Field label="Password" hint={`${MIN_PASSWORD}+ characters`} error={visibleErrors.password}>
        <input
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          aria-invalid={Boolean(visibleErrors.password)}
        />
      </Field>

      <Field label="Confirm password" error={visibleErrors.confirmPassword}>
        <input
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(e) => update('confirmPassword', e.target.value)}
          aria-invalid={Boolean(visibleErrors.confirmPassword)}
        />
      </Field>

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}

      <Button type="submit" variant="primary" size="lg" className={styles.submit} disabled={isLoading}>
        {isLoading ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
