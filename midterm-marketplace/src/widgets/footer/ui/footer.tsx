import { useState } from 'react'
import { resetProducts, useDataVersionStore } from '@entities/product'
import { useCartStore } from '@features/cart'
import { useFiltersStore } from '@features/catalog-filters'
import { Button } from '@shared/ui/button'
import styles from './footer.module.css'

/** Wipes everything the user changed and remounts the current page. */
function resetDemoData() {
  resetProducts()
  // getState() reads/calls a store outside of React rendering (we are in an event handler).
  useCartStore.getState().clear()
  useFiltersStore.getState().reset()
  useDataVersionStore.getState().bump()
}

export function Footer() {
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
            <span>Delete your listings and cart?</span>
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
