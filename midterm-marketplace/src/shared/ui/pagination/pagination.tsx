import styles from './pagination.module.css'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  disabled?: boolean
}

type Item = { type: 'page'; page: number } | { type: 'gap'; key: string }

/** 1 … 4 5 [6] 7 8 … 12 */
function buildItems(page: number, totalPages: number): Item[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)

  const items: Item[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && p - prev > 1) items.push({ type: 'gap', key: `gap-${prev}-${p}` })
    items.push({ type: 'page', page: p })
  })
  return items
}

export function Pagination({ page, totalPages, onPageChange, disabled = false }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <button
        type="button"
        className={styles.arrow}
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page === 1}
      >
        ← Prev
      </button>

      <ul className={styles.pages}>
        {buildItems(page, totalPages).map((item) =>
          item.type === 'gap' ? (
            <li key={item.key} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item.page}>
              <button
                type="button"
                className={item.page === page ? `${styles.page} ${styles.active}` : styles.page}
                onClick={() => onPageChange(item.page)}
                aria-current={item.page === page ? 'page' : undefined}
                disabled={disabled}
              >
                {item.page}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        className={styles.arrow}
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page === totalPages}
      >
        Next →
      </button>
    </nav>
  )
}
