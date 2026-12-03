import { Link, useRouter, useSearch } from '@tanstack/react-router'
import { LoginForm } from '@features/auth'
import styles from './auth-page.module.css'

export function LoginPage() {
  const router = useRouter()
  // Set by the route guard: where the user wanted to go before being sent here.
  const { redirect } = useSearch({ from: '/login' })

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Log in</h1>
        <p className={styles.lead}>Log in to sell items, place orders and see your history.</p>
      </header>
      <LoginForm onSuccess={() => router.history.push(redirect ?? '/')} />
      <p className={styles.switch}>
        New to Bazaar?{' '}
        <Link to="/register" search={{ redirect }}>
          Create an account
        </Link>
      </p>
    </div>
  )
}
