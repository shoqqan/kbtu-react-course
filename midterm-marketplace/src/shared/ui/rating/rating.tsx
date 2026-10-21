import styles from './rating.module.css'

interface RatingProps {
  value: number
  reviews: number
  size?: 'sm' | 'md'
}

export function Rating({ value, reviews, size = 'sm' }: RatingProps) {
  if (reviews === 0) {
    return <span className={`${styles.rating} ${styles[size]} ${styles.none}`}>No reviews yet</span>
  }

  return (
    <span className={`${styles.rating} ${styles[size]}`} aria-label={`Rated ${value} out of 5`}>
      <span className={styles.stars} aria-hidden="true">
        ★★★★★
        <span className={styles.filled} style={{ width: `${(value / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      <strong>{value.toFixed(1)}</strong>
      <span className={styles.count}>({reviews})</span>
    </span>
  )
}
