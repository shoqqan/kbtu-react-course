import { useState } from 'react'
import { ProductCard, useDeleteProductMutation, useGetMyProductsQuery, type Product } from '@entities/product'
import { useGetMyOrdersQuery } from '@entities/order'
import { selectCurrentUser } from '@entities/session'
import { useLogout } from '@features/auth'
import { getErrorMessage } from '@shared/api/fake-server'
import { formatPrice, formatRelativeDate, pluralize } from '@shared/lib/format'
import { useAppSelector } from '@shared/lib/store'
import { Button, ButtonLink } from '@shared/ui/button'
import styles from './profile-page.module.css'

/** Only reachable when logged in: the route's beforeLoad guard redirects guests to /login. */
export function ProfilePage() {
  const user = useAppSelector(selectCurrentUser)
  const { logout, isLoggingOut } = useLogout()

  if (!user) return null

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <div className={styles.who}>
          <span className={styles.avatar} aria-hidden="true">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className={styles.name}>{user.name}</h1>
            <p className={styles.meta}>
              {user.email} · member since {new Date(user.createdAt).toLocaleDateString('en-GB')}
            </p>
          </div>
        </div>
        <Button variant="ghost" onClick={logout} disabled={isLoggingOut}>
          {isLoggingOut ? 'Logging out…' : 'Log out'}
        </Button>
      </section>

      <MyListings />
      <MyOrders />
    </div>
  )
}

function MyListings() {
  // Refetches by itself after "Publish" or "Delete" thanks to the Product/MINE tag.
  const { data, isLoading, isError, error, refetch, isFetching } = useGetMyProductsQuery()

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2>My listings{data && ` · ${data.length}`}</h2>
        <ButtonLink to="/sell" variant="primary" size="sm">
          + Sell an item
        </ButtonLink>
      </div>
      {isLoading ? (
        <p className={styles.loading}>Loading your listings…</p>
      ) : isError ? (
        <p className={styles.error} role="alert">
          {getErrorMessage(error)}{' '}
          <Button size="sm" onClick={refetch}>
            Try again
          </Button>
        </p>
      ) : data && data.length === 0 ? (
        <p>You haven’t published anything yet.</p>
      ) : (
        <ul className={styles.grid} aria-busy={isFetching}>
          {data?.map((product) => (
            <li key={product.id}>
              <MyListing product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function MyListing({ product }: { product: Product }) {
  // Two-step delete without window.confirm(), like "Reset demo data" in the footer.
  const [confirming, setConfirming] = useState(false)
  const [deleteProduct, { isLoading, error }] = useDeleteProductMutation()

  return (
    <div className={styles.listing}>
      <ProductCard product={product} />
      {confirming ? (
        <div className={styles.listingActions}>
          <Button size="sm" variant="danger" disabled={isLoading} onClick={() => deleteProduct(product.id)}>
            {isLoading ? 'Removing…' : 'Yes, remove'}
          </Button>
          <Button size="sm" variant="ghost" disabled={isLoading} onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <div className={styles.listingActions}>
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            Remove listing
          </Button>
        </div>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {getErrorMessage(error)}
        </p>
      )}
    </div>
  )
}

function MyOrders() {
  // Refetches after "Place order" thanks to the Order tag.
  const { data, isLoading, isError, error, refetch } = useGetMyOrdersQuery()

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2>My orders{data && ` · ${data.length}`}</h2>
      </div>
      {isLoading ? (
        <p className={styles.loading}>Loading your orders…</p>
      ) : isError ? (
        <p className={styles.error} role="alert">
          {getErrorMessage(error)}{' '}
          <Button size="sm" onClick={refetch}>
            Try again
          </Button>
        </p>
      ) : data && data.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <ul className={styles.orders}>
          {data?.map((order) => (
            <li key={order.id} className={styles.order}>
              <div className={styles.orderHead}>
                <span>
                  {order.id} · {formatRelativeDate(order.createdAt)}
                </span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <ul className={styles.orderItems}>
                {order.items.map((item) => (
                  <li key={item.productId}>
                    {item.emoji} {item.title} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                  </li>
                ))}
              </ul>
              <p className={styles.meta}>{pluralize(order.items.reduce((n, i) => n + i.quantity, 0), 'item')}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
