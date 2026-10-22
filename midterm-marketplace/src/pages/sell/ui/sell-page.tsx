import { useNavigate } from '@tanstack/react-router'
import type { Product } from '@entities/product'
import { AddProductForm } from '@features/add-product'
import styles from './sell-page.module.css'

export function SellPage() {
  const navigate = useNavigate()

  function handleCreated(product: Product) {
    navigate({ to: '/product/$productId', params: { productId: product.id } })
  }

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Sell an item</h1>
        <p className={styles.lead}>Fill in the details. The listing appears in the catalog right after publishing.</p>
      </header>
      <AddProductForm onCreated={handleCreated} />
    </div>
  )
}
