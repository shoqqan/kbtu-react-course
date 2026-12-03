import { useNavigate } from '@tanstack/react-router'
import type { Product } from '@entities/product'
import { selectCurrentUser } from '@entities/session'
import { AddProductForm } from '@features/add-product'
import { useAppSelector } from '@shared/lib/store'
import styles from './sell-page.module.css'

export function SellPage() {
  const navigate = useNavigate()
  // The route guard guarantees a logged-in user here.
  const user = useAppSelector(selectCurrentUser)

  function handleCreated(product: Product) {
    navigate({ to: '/product/$productId', params: { productId: product.id } })
  }

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Sell an item</h1>
        <p className={styles.lead}>Fill in the details. The listing appears in the catalog right after publishing.</p>
      </header>
      <AddProductForm defaultSeller={user?.name} onCreated={handleCreated} />
    </div>
  )
}
