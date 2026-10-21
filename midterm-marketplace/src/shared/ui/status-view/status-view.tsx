import type { ReactNode } from 'react'
import styles from './status-view.module.css'

interface StatusViewProps {
  icon: string
  title: string
  message?: ReactNode
  tone?: 'neutral' | 'error' | 'success'
  /** Buttons or links rendered under the message. */
  children?: ReactNode
}

/** One component for every "not the normal content" screen: error, empty, not found, done. */
export function StatusView({ icon, title, message, tone = 'neutral', children }: StatusViewProps) {
  return (
    <div className={`${styles.status} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <h2 className={styles.title}>{title}</h2>
      {message && <p className={styles.message}>{message}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}
