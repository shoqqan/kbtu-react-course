import type { Product } from '@entities/product'
import { AddProductForm } from '@features/add-product'
import styles from './sell-page.module.css'

interface SellPageProps {
  onCreated: (product: Product) => void
}

export function SellPage({ onCreated }: SellPageProps) {
  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Sell an item</h1>
        <p className={styles.lead}>Fill in the details. The listing appears in the catalog right after publishing.</p>
      </header>
      <AddProductForm onCreated={onCreated} />
    </div>
  )
}
