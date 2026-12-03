import { Link, useLocation } from '@tanstack/react-router'
import { selectCartCount } from '@features/cart'
import { selectCurrentUser, selectIsAuthenticated } from '@entities/session'
import { useAppSelector } from '@shared/lib/store'
import styles from './header.module.css'

export function Header() {
  // The selector returns a number, so the header re-renders only when the count changes.
  const cartCount = useAppSelector(selectCartCount)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const user = useAppSelector(selectCurrentUser)
  const pathname = useLocation({ select: (location) => location.pathname })
  // Product pages belong to the catalog section of the nav.
  const isCatalog = pathname === '/' || pathname.startsWith('/product/')

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" activeOptions={{ exact: true }} className={styles.logo}>
          <span className={styles.mark} aria-hidden="true">
            🛍️
          </span>
          Bazaar
        </Link>

        <nav className={styles.nav} aria-label="Main">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className={isCatalog ? `${styles.link} ${styles.active}` : styles.link}
          >
            Catalog
          </Link>
          <Link to="/sell" className={styles.link} activeProps={{ className: styles.active }}>
            Sell an item
          </Link>
          {isAuthenticated && user ? (
            <Link to="/profile" className={styles.link} activeProps={{ className: styles.active }}>
              👤 <span className={styles.userName}>{user.name}</span>
            </Link>
          ) : (
            <Link to="/login" className={styles.link} activeProps={{ className: styles.active }}>
              Log in
            </Link>
          )}
          <Link
            to="/cart"
            className={styles.cart}
            activeProps={{ className: styles.cartActive }}
            aria-label={`Cart, ${cartCount} items`}
          >
            🛒 <span className={styles.cartLabel}>Cart</span>
            {cartCount > 0 && <span className={styles.count}>{cartCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  )
}
