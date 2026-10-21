import { ProductCard, type Product } from '@entities/product'
import { paths } from '@shared/lib/router'
import styles from './product-grid.module.css'

interface ProductGridProps {
  products: Product[]
  /** True while a newer page is loading: the old one stays visible but dimmed. */
  stale?: boolean
}

export function ProductGrid({ products, stale = false }: ProductGridProps) {
  return (
    <ul className={stale ? `${styles.grid} ${styles.stale}` : styles.grid} aria-busy={stale}>
      {products.map((product) => (
        // The id comes from the API and never changes, so React keeps each card
        // matched to its product when the list is sorted or paginated.
        <li key={product.id}>
          <ProductCard product={product} href={paths.product(product.id)} />
        </li>
      ))}
    </ul>
  )
}

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <ul className={styles.grid} aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        // Placeholders have no data and never reorder, so the index is a fine key here.
        <li key={i} className={styles.skeleton}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonLine} />
          <div className={`${styles.skeletonLine} ${styles.short}`} />
        </li>
      ))}
    </ul>
  )
}
