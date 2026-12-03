import type { ReactNode } from 'react'
import styles from './field.module.css'

interface FieldProps {
  label: string
  error?: string
  hint?: string
  /** The control: <input>, <select> or <textarea>. The <label> wraps it, so no id is needed. */
  children: ReactNode
}

/** Label + control + validation message: shared by the sell, login and register forms. */
export function Field({ label, error, hint, children }: FieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
      {children}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  )
}
