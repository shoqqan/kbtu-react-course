import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  CATEGORY_META,
  CONDITION_LABEL,
  ProductThumb,
  StockBadge,
  useGetProductQuery,
  type Product,
} from '@entities/product'
import { cartItemAdded, selectQuantityOf } from '@features/cart'
import { categoryBrowsed } from '@features/catalog-filters'
import { getErrorMessage, getErrorStatus } from '@shared/api/fake-server'
import { useAppDispatch, useAppSelector } from '@shared/lib/store'
import { formatPrice, formatRelativeDate } from '@shared/lib/format'
import { Badge } from '@shared/ui/badge'
import { Button, ButtonLink } from '@shared/ui/button'
import { QuantityStepper } from '@shared/ui/quantity-stepper'
import { Rating } from '@shared/ui/rating'
import { StatusView } from '@shared/ui/status-view'
import styles from './product-page.module.css'

interface ProductPageProps {
  id: number
}

/** The route renders this with `key={id}`, so opening another product resets all state below. */
export function ProductPage({ id }: ProductPageProps) {
  // Cached per id: going back to a product seen a moment ago shows it instantly.
  // After an order the Product tag is invalidated, so the stock shown here refreshes by itself.
  const { data: product, error, isLoading, isError, isFetching, refetch } = useGetProductQuery(id)

  if (isLoading || (isError && isFetching)) return <ProductPageSkeleton />

  if (isError) {
    if (getErrorStatus(error) === 404) {
      return (
        <StatusView icon="🕳️" title="Product not found" message={getErrorMessage(error)}>
          <ButtonLink to="/" variant="primary">
            Back to catalog
          </ButtonLink>
        </StatusView>
      )
    }
    return (
      <StatusView icon="⚠️" tone="error" title="Couldn’t load the product" message={getErrorMessage(error)}>
        <Button variant="primary" onClick={refetch}>
          Try again
        </Button>
        <ButtonLink to="/">Back to catalog</ButtonLink>
      </StatusView>
    )
  }

  return product ? <ProductDetails product={product} /> : null
}

interface ProductDetailsProps {
  product: Product
}

function ProductDetails({ product }: ProductDetailsProps) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const inCart = useAppSelector((state) => selectQuantityOf(state, product.id))
  const available = product.stock - inCart

  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  function handleAdd() {
    dispatch(cartItemAdded({ product, quantity }))
    setJustAdded(true)
    setQuantity(1)
  }

  function handleBrowseCategory() {
    dispatch(categoryBrowsed(product.category))
    navigate({ to: '/' })
  }

  const category = CATEGORY_META[product.category]

  return (
    <article className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumbs">
        <Link to="/">Catalog</Link>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={handleBrowseCategory}>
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
                ✓ Added. You have {inCart} in your cart. <Link to="/cart">Go to cart →</Link>
              </p>
            )}
            {!justAdded && inCart > 0 && (
              <p className={styles.note}>
                {inCart} already in your cart. <Link to="/cart">View cart</Link>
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
            <ButtonLink to="/" variant="ghost">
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
