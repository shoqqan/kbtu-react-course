import styles from './search-bar.module.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  pending: boolean
}

export function SearchBar({ value, onChange, pending }: SearchBarProps) {
  return (
    <div className={styles.search}>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by title, description, seller or city…"
        aria-label="Search products"
      />
      {pending && <span className={styles.pending}>typing…</span>}
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange('')} aria-label="Clear search">
          ✕
        </button>
      )}
    </div>
  )
}
