import { Badge } from '@shared/ui/badge'
import { Rating } from '@shared/ui/rating'
import { formatPrice, formatRelativeDate } from '@shared/lib/format'
import { CATEGORY_META, CONDITION_LABEL } from '../model/constants'
import type { Product } from '../model/types'
import { ProductThumb } from './product-thumb'
import { StockBadge } from './stock-badge'
import styles from './product-card.module.css'

interface ProductCardProps {
  product: Product
  /** Where the card links to. Without it the card is static (used for the form preview). */
  href?: string
}

export function ProductCard({ product, href }: ProductCardProps) {
  const content = (
    <>
      <ProductThumb emoji={product.emoji} category={product.category} />
      <div className={styles.body}>
        <div className={styles.badges}>
          <Badge>{CATEGORY_META[product.category].label}</Badge>
          <Badge tone={product.condition === 'new' ? 'accent' : 'neutral'}>{CONDITION_LABEL[product.condition]}</Badge>
        </div>
        <h3 className={styles.title}>{product.title}</h3>
        <Rating value={product.rating} reviews={product.reviews} />
        <div className={styles.priceRow}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          <StockBadge stock={product.stock} />
        </div>
        <p className={styles.meta}>
          {product.city} · {formatRelativeDate(product.createdAt)}
        </p>
      </div>
    </>
  )

  return href ? (
    <a href={href} className={`${styles.card} ${styles.link}`}>
      {content}
    </a>
  ) : (
    <article className={styles.card}>{content}</article>
  )
}
