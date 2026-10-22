import { Outlet } from '@tanstack/react-router'
import { useDataVersionStore } from '@entities/product'
import { Footer } from '@widgets/footer'
import { Header } from '@widgets/header'
import { ButtonLink } from '@shared/ui/button'
import { StatusView } from '@shared/ui/status-view'
import styles from './app.module.css'

export function RootLayout() {
  const dataVersion = useDataVersionStore((state) => state.dataVersion)

  return (
    <div className={styles.app}>
      <Header />
      {/* A new key after "Reset demo data" remounts the page, so it refetches. */}
      <main key={dataVersion} className={styles.main}>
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
