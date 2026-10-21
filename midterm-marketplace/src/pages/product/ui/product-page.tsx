import { useState } from 'react'
import {
  CATEGORY_META,
  CONDITION_LABEL,
  ProductThumb,
  StockBadge,
  useProduct,
  type Category,
  type Product,
} from '@entities/product'
import type { Cart } from '@features/cart'
import { formatPrice, formatRelativeDate } from '@shared/lib/format'
import { paths } from '@shared/lib/router'
import { Badge } from '@shared/ui/badge'
import { Button, ButtonLink } from '@shared/ui/button'
import { QuantityStepper } from '@shared/ui/quantity-stepper'
import { Rating } from '@shared/ui/rating'
import { StatusView } from '@shared/ui/status-view'
import styles from './product-page.module.css'

interface ProductPageProps {
  id: number
  cart: Cart
  onBrowseCategory: (category: Category) => void
}

/** App renders this with `key={id}`, so opening another product resets all state below. */
export function ProductPage({ id, cart, onBrowseCategory }: ProductPageProps) {
  const { state, retry } = useProduct(id)

  switch (state.status) {
    case 'loading':
      return <ProductPageSkeleton />
    case 'not-found':
      return (
        <StatusView icon="🕳️" title="Product not found" message={state.error}>
          <ButtonLink href={paths.catalog} variant="primary">
            Back to catalog
          </ButtonLink>
        </StatusView>
      )
    case 'error':
      return (
        <StatusView icon="⚠️" tone="error" title="Couldn’t load the product" message={state.error}>
          <Button variant="primary" onClick={retry}>
            Try again
          </Button>
          <ButtonLink href={paths.catalog}>Back to catalog</ButtonLink>
        </StatusView>
      )
    case 'success':
      return <ProductDetails product={state.product} cart={cart} onBrowseCategory={onBrowseCategory} />
  }
}

interface ProductDetailsProps {
  product: Product
  cart: Cart
  onBrowseCategory: (category: Category) => void
}

function ProductDetails({ product, cart, onBrowseCategory }: ProductDetailsProps) {
  const inCart = cart.quantityOf(product.id)
  const available = product.stock - inCart

  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  function handleAdd() {
    cart.add(product, quantity)
    setJustAdded(true)
    setQuantity(1)
  }

  const category = CATEGORY_META[product.category]

  return (
    <article className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumbs">
        <a href={paths.catalog}>Catalog</a>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={() => onBrowseCategory(product.category)}>
          {category.label}
        </button>
        <span aria-hidden="true">/</span>
        <span className={styles.current}>{product.title}</span>
      </nav>

      <div className={styles.layout}>
        <ProductThumb emoji={product.emoji} category={product.category} size="lg" />

        <div className={styles.info}>
          <div className={styles.badges}>
            <Badge>
              {category.emoji} {category.label}
            </Badge>
            <Badge tone={product.condition === 'new' ? 'accent' : 'neutral'}>{CONDITION_LABEL[product.condition]}</Badge>
            <StockBadge stock={product.stock} />
          </div>

          <h1 className={styles.title}>{product.title}</h1>
          <Rating value={product.rating} reviews={product.reviews} size="md" />
          <p className={styles.price}>{formatPrice(product.price)}</p>

          <div className={styles.buy}>
            {product.stock === 0 ? (
              <p className={styles.note}>This item is sold out.</p>
            ) : available === 0 ? (
              <p className={styles.note}>All {product.stock} available pieces are already in your cart.</p>
            ) : (
              <div className={styles.buyRow}>
                <QuantityStepper value={Math.min(quantity, available)} max={available} onChange={setQuantity} />
                <Button variant="primary" size="lg" onClick={handleAdd}>
                  Add to cart · {formatPrice(product.price * Math.min(quantity, available))}
                </Button>
              </div>
            )}
            {justAdded && (
              <p className={styles.added} role="status">
                ✓ Added. You have {inCart} in your cart. <a href={paths.cart}>Go to cart →</a>
              </p>
            )}
            {!justAdded && inCart > 0 && (
              <p className={styles.note}>
                {inCart} already in your cart. <a href={paths.cart}>View cart</a>
              </p>
            )}
          </div>

          <dl className={styles.facts}>
            <div>
              <dt>Seller</dt>
              <dd>{product.seller}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{product.city}</dd>
            </div>
            <div>
              <dt>Posted</dt>
              <dd>{formatRelativeDate(product.createdAt)}</dd>
            </div>
            <div>
              <dt>In stock</dt>
              <dd>{product.stock} pcs</dd>
            </div>
          </dl>

          <section>
            <h2 className={styles.subheading}>Description</h2>
            <p className={styles.description}>{product.description}</p>
          </section>

          <div>
            <ButtonLink href={paths.catalog} variant="ghost">
              ← Back to results
            </ButtonLink>
          </div>
        </div>
      </div>
    </article>
  )
}

function ProductPageSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Loading product">
      <div className={`${styles.skeleton} ${styles.skeletonCrumbs}`} />
      <div className={styles.layout}>
        <div className={`${styles.skeleton} ${styles.skeletonImage}`} />
        <div className={styles.info}>
          <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />
          <div className={`${styles.skeleton} ${styles.skeletonLine}`} />
          <div className={`${styles.skeleton} ${styles.skeletonPrice}`} />
          <div className={`${styles.skeleton} ${styles.skeletonBlock}`} />
        </div>
      </div>
    </div>
  )
}
