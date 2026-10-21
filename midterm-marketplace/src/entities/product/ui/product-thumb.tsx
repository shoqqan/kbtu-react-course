import type { CSSProperties } from 'react'
import { CATEGORY_META } from '../model/constants'
import type { Category } from '../model/types'
import styles from './product-thumb.module.css'

interface ProductThumbProps {
  emoji: string
  category: Category
  size?: 'sm' | 'md' | 'lg'
}

/** The "photo" of a product: its emoji on a gradient tinted by category. */
export function ProductThumb({ emoji, category, size = 'md' }: ProductThumbProps) {
  const style = { '--hue': CATEGORY_META[category].hue } as CSSProperties

  return (
    <div className={`${styles.thumb} ${styles[size]}`} style={style} aria-hidden="true">
      <span>{emoji}</span>
    </div>
  )
}
