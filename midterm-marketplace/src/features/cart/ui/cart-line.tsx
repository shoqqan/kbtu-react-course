import { ProductThumb } from '@entities/product'
import { formatPrice } from '@shared/lib/format'
import { paths } from '@shared/lib/router'
import { Button } from '@shared/ui/button'
import { QuantityStepper } from '@shared/ui/quantity-stepper'
import type { CartItem } from '../model/use-cart'
import styles from './cart-line.module.css'

interface CartLineProps {
  item: CartItem
  disabled: boolean
  onQuantityChange: (productId: number, quantity: number) => void
  onRemove: (productId: number) => void
}

export function CartLine({ item, disabled, onQuantityChange, onRemove }: CartLineProps) {
  return (
    <li className={styles.line}>
      <ProductThumb emoji={item.emoji} category={item.category} size="sm" />
      <div className={styles.info}>
        <a href={paths.product(item.productId)} className={styles.title}>
          {item.title}
        </a>
        <span className={styles.unit}>{formatPrice(item.price)} each</span>
      </div>
      <div className={styles.controls}>
        <QuantityStepper
          value={item.quantity}
          max={Math.max(1, item.stock)}
          onChange={(quantity) => onQuantityChange(item.productId, quantity)}
          label={`Quantity of ${item.title}`}
        />
        <strong className={styles.sum}>{formatPrice(item.price * item.quantity)}</strong>
        <Button variant="danger" size="sm" onClick={() => onRemove(item.productId)} disabled={disabled}>
          Remove
        </Button>
      </div>
    </li>
  )
}
