import { useState } from 'react'
import { usePlaceOrderMutation } from '@entities/order'
import { selectIsAuthenticated } from '@entities/session'
import {
  CartLine,
  cartCleared,
  cartItemRemoved,
  cartQuantityChanged,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
} from '@features/cart'
import { getErrorMessage } from '@shared/api/fake-server'
import { useAppDispatch, useAppSelector } from '@shared/lib/store'
import { formatPrice, pluralize } from '@shared/lib/format'
import { Button, ButtonLink } from '@shared/ui/button'
import { StatusView } from '@shared/ui/status-view'
import styles from './cart-page.module.css'

type Checkout = { status: 'idle' } | { status: 'error'; error: string } | { status: 'done'; orderId: string; total: number }

export function CartPage() {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectCartItems)
  const count = useAppSelector(selectCartCount)
  const total = useAppSelector(selectCartTotal)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)

  const [checkout, setCheckout] = useState<Checkout>({ status: 'idle' })
  const [placeOrder, { isLoading: submitting }] = usePlaceOrderMutation()

  const setQuantity = (productId: number, quantity: number) => dispatch(cartQuantityChanged({ productId, quantity }))
  const remove = (productId: number) => dispatch(cartItemRemoved(productId))
  const clear = () => dispatch(cartCleared())

  async function handleCheckout() {
    setCheckout({ status: 'idle' })
    try {
      const order = await placeOrder(
        items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      ).unwrap()
      clear()
      setCheckout({ status: 'done', orderId: order.id, total: order.total })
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
        <ButtonLink to="/profile">My orders</ButtonLink>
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
          {isAuthenticated ? (
            <Button variant="primary" size="lg" onClick={handleCheckout} disabled={submitting}>
              {submitting ? 'Placing order…' : 'Place order'}
            </Button>
          ) : (
            // Guests can fill a cart; ordering needs an account. They come back here after logging in.
            <ButtonLink to="/login" search={{ redirect: '/cart' }} variant="primary" size="lg">
              Log in to place order
            </ButtonLink>
          )}
          <Button variant="ghost" size="sm" onClick={clear} disabled={submitting}>
            Clear cart
          </Button>
        </aside>
      </div>
    </div>
  )
}
