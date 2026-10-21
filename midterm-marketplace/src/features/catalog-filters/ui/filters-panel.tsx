import { CATEGORIES, CATEGORY_META, CONDITIONS, CONDITION_LABEL } from '@entities/product'
import { Button } from '@shared/ui/button'
import { parsePrice, type CatalogFilters, type FiltersPatch } from '../model/use-catalog-filters'
import styles from './filters-panel.module.css'

interface FiltersPanelProps {
  filters: CatalogFilters
  activeCount: number
  onChange: (patch: FiltersPatch) => void
  onReset: () => void
}

/** Fully controlled: it shows `filters` and reports changes, it owns no state. */
export function FiltersPanel({ filters, activeCount, onChange, onReset }: FiltersPanelProps) {
  const min = parsePrice(filters.minPrice)
  const max = parsePrice(filters.maxPrice)
  const invalidRange = min !== null && max !== null && min > max

  return (
    <aside className={styles.panel} aria-label="Filters">
      <div className={styles.head}>
        <h2>Filters</h2>
        <Button variant="ghost" size="sm" onClick={onReset} disabled={activeCount === 0}>
          Reset{activeCount > 0 && ` (${activeCount})`}
        </Button>
      </div>

      <fieldset className={styles.group}>
        <legend>Category</legend>
        <div className={styles.chips}>
          <button
            type="button"
            className={filters.category === 'all' ? `${styles.chip} ${styles.active}` : styles.chip}
            aria-pressed={filters.category === 'all'}
            onClick={() => onChange({ category: 'all' })}
          >
            🛍️ All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={filters.category === category ? `${styles.chip} ${styles.active}` : styles.chip}
              aria-pressed={filters.category === category}
              onClick={() => onChange({ category })}
            >
              {CATEGORY_META[category].emoji} {CATEGORY_META[category].label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Condition</legend>
        <div className={styles.segmented}>
          {(['all', ...CONDITIONS] as const).map((condition) => (
            <label key={condition} className={filters.condition === condition ? styles.checked : undefined}>
              <input
                type="radio"
                name="condition"
                value={condition}
                checked={filters.condition === condition}
                onChange={() => onChange({ condition })}
              />
              {condition === 'all' ? 'Any' : CONDITION_LABEL[condition]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Price, ₸</legend>
        <div className={styles.range}>
          <input
            type="number"
            min={0}
            step={500}
            inputMode="numeric"
            placeholder="From"
            aria-label="Minimum price"
            value={filters.minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value })}
          />
          <span aria-hidden="true">—</span>
          <input
            type="number"
            min={0}
            step={500}
            inputMode="numeric"
            placeholder="To"
            aria-label="Maximum price"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
          />
        </div>
        {invalidRange && <p className={styles.warning}>“From” is higher than “To”, nothing can match.</p>}
      </fieldset>

      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={filters.inStockOnly}
          onChange={(e) => onChange({ inStockOnly: e.target.checked })}
        />
        Only items in stock
      </label>
    </aside>
  )
}
