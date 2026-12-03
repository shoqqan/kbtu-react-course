import { Link, useRouter, useSearch } from '@tanstack/react-router'
import { RegisterForm } from '@features/auth'
import styles from './auth-page.module.css'

export function RegisterPage() {
  const router = useRouter()
  const { redirect } = useSearch({ from: '/register' })

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Create an account</h1>
        <p className={styles.lead}>It takes a few seconds. Accounts are stored in this browser only.</p>
      </header>
      <RegisterForm onSuccess={() => router.history.push(redirect ?? '/')} />
      <p className={styles.switch}>
        Already have an account?{' '}
        <Link to="/login" search={{ redirect }}>
          Log in
        </Link>
      </p>
    </div>
  )
}
