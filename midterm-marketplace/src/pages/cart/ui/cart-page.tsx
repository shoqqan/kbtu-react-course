import { useState } from 'react'
import { placeOrder } from '@entities/product'
import { CartLine, selectCartCount, selectCartTotal, useCartStore } from '@features/cart'
import { getErrorMessage } from '@shared/api/fake-server'
import { formatPrice, pluralize } from '@shared/lib/format'
import { Button, ButtonLink } from '@shared/ui/button'
import { StatusView } from '@shared/ui/status-view'
import styles from './cart-page.module.css'

type Checkout =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'error'; error: string }
  | { status: 'done'; orderId: string; total: number }

export function CartPage() {
  const items = useCartStore((state) => state.items)
  const count = useCartStore(selectCartCount)
  const total = useCartStore(selectCartTotal)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const remove = useCartStore((state) => state.remove)
  const clear = useCartStore((state) => state.clear)

  const [checkout, setCheckout] = useState<Checkout>({ status: 'idle' })
  const submitting = checkout.status === 'submitting'

  async function handleCheckout() {
    // `total` and `items` are the snapshot of the render the user clicked in.
    const orderTotal = total
    setCheckout({ status: 'submitting' })
    try {
      const { orderId } = await placeOrder(
        items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      )
      clear()
      setCheckout({ status: 'done', orderId, total: orderTotal })
    } catch (error) {
      setCheckout({ status: 'error', error: getErrorMessage(error) })
    }
  }

  if (checkout.status === 'done') {
    return (
      <StatusView
        icon="🎉"
        tone="success"
        title="Order placed!"
        message={
          <>
            Order <strong>{checkout.orderId}</strong> for {formatPrice(checkout.total)} is confirmed. The sellers will
            contact you soon.
          </>
        }
      >
        <ButtonLink to="/" variant="primary">
          Continue shopping
        </ButtonLink>
      </StatusView>
    )
  }

  if (items.length === 0) {
    return (
      <StatusView icon="🛒" title="Your cart is empty" message="Find something you like in the catalog.">
        <ButtonLink to="/" variant="primary">
          Browse catalog
        </ButtonLink>
      </StatusView>
    )
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Your cart</h1>
      <div className={styles.layout}>
        <ul className={styles.lines}>
          {items.map((item) => (
            <CartLine
              key={item.productId}
              item={item}
              disabled={submitting}
              onQuantityChange={setQuantity}
              onRemove={remove}
            />
          ))}
        </ul>

        <aside className={styles.summary}>
          <h2>Summary</h2>
          <div className={styles.row}>
            <span>{pluralize(count, 'item')}</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className={styles.row}>
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div className={`${styles.row} ${styles.total}`}>
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          {checkout.status === 'error' && (
            <p className={styles.error} role="alert">
              {checkout.error}
            </p>
          )}
          <Button variant="primary" size="lg" onClick={handleCheckout} disabled={submitting}>
            {submitting ? 'Placing order…' : 'Place order'}
          </Button>
          <Button variant="ghost" size="sm" onClick={clear} disabled={submitting}>
            Clear cart
          </Button>
        </aside>
      </div>
    </div>
  )
}
