import { useState } from 'react'
import { Button } from '@shared/ui/button'
import styles from './footer.module.css'

interface FooterProps {
  onResetData: () => void
}

export function Footer({ onResetData }: FooterProps) {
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
                onResetData()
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
