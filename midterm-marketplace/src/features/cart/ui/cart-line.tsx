import { Link } from '@tanstack/react-router'
import { ProductThumb } from '@entities/product'
import { formatPrice } from '@shared/lib/format'
import { Button } from '@shared/ui/button'
import { QuantityStepper } from '@shared/ui/quantity-stepper'
import type { CartItem } from '../model/cart-store'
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
        <Link to="/product/$productId" params={{ productId: item.productId }} className={styles.title}>
          {item.title}
        </Link>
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
