import { useState } from 'react'
import { productsTable } from '@entities/product'
import { ordersTable } from '@entities/order'
import { cartCleared } from '@features/cart'
import { filtersReset } from '@features/catalog-filters'
import { baseApi } from '@shared/api/base-api'
import { useAppDispatch } from '@shared/lib/store'
import { Button } from '@shared/ui/button'
import styles from './footer.module.css'

export function Footer() {
  const dispatch = useAppDispatch()

  /** Back to the 120 seed products, no orders, empty cart. Accounts and the session are kept. */
  function resetDemoData() {
    productsTable.reset()
    ordersTable.reset()
    dispatch(cartCleared())
    dispatch(filtersReset())
    // Every cached product/order query is stale now: what is on screen refetches, the rest is dropped.
    dispatch(baseApi.util.invalidateTags(['Product', 'Order']))
  }

  // Two-step confirmation without window.confirm(): first click arms, second click resets.
  const [confirming, setConfirming] = useState(false)

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>
          Bazaar · KBTU React midterm. Data comes from a simulated API (Promises, delays and localStorage).
        </p>
        {confirming ? (
          <div className={styles.confirm}>
            <span>Delete your listings, orders and cart?</span>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                resetDemoData()
                setConfirming(false)
              }}
            >
              Yes, reset
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            Reset demo data
          </Button>
        )}
      </div>
    </footer>
  )
}
