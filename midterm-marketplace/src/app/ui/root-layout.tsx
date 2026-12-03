import { useEffect } from 'react'
import { Outlet, useRouter } from '@tanstack/react-router'
import { selectIsAuthenticated, selectToken, useGetMeQuery } from '@entities/session'
import { Footer } from '@widgets/footer'
import { Header } from '@widgets/header'
import { useAppSelector } from '@shared/lib/store'
import { ButtonLink } from '@shared/ui/button'
import { StatusView } from '@shared/ui/status-view'
import styles from './app.module.css'

export function RootLayout() {
  const router = useRouter()
  const token = useAppSelector(selectToken)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)

  // A saved token may be stale: ask the server once. A 401 logs the user out (see store listeners).
  useGetMeQuery(undefined, { skip: !token })

  // Guards run on navigation only. When the user logs out (or the token expires)
  // on a private page, re-run them now so /sell and /profile redirect to /login.
  useEffect(() => {
    router.invalidate()
  }, [isAuthenticated, router])

  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export function NotFoundPage() {
  return (
    <StatusView icon="🧭" title="Page not found" message="This address doesn’t exist on Bazaar.">
      <ButtonLink to="/" variant="primary">
        Go to catalog
      </ButtonLink>
    </StatusView>
  )
}
