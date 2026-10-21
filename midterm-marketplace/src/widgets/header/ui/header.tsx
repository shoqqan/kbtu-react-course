import { paths, type Route } from '@shared/lib/router'
import styles from './header.module.css'

interface HeaderProps {
  route: Route
  cartCount: number
}

export function Header({ route, cartCount }: HeaderProps) {
  const isCatalog = route.name === 'catalog' || route.name === 'product'

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href={paths.catalog} className={styles.logo}>
          <span className={styles.mark} aria-hidden="true">
            🛍️
          </span>
          Bazaar
        </a>

        <nav className={styles.nav} aria-label="Main">
          <a
            href={paths.catalog}
            className={isCatalog ? `${styles.link} ${styles.active}` : styles.link}
            aria-current={isCatalog ? 'page' : undefined}
          >
            Catalog
          </a>
          <a
            href={paths.sell}
            className={route.name === 'sell' ? `${styles.link} ${styles.active}` : styles.link}
            aria-current={route.name === 'sell' ? 'page' : undefined}
          >
            Sell an item
          </a>
          <a
            href={paths.cart}
            className={route.name === 'cart' ? `${styles.cart} ${styles.cartActive}` : styles.cart}
            aria-current={route.name === 'cart' ? 'page' : undefined}
            aria-label={`Cart, ${cartCount} items`}
          >
            🛒 <span className={styles.cartLabel}>Cart</span>
            {cartCount > 0 && <span className={styles.count}>{cartCount}</span>}
          </a>
        </nav>
      </div>
    </header>
  )
}
