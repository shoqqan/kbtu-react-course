import { useState } from 'react'
import type { Category, Condition, SortKey } from '@entities/product'

/**
 * What the filter controls show. Prices are strings because they are the
 * raw values of controlled <input>s ("" means "no limit").
 */
export interface CatalogFilters {
  search: string
  category: Category | 'all'
  condition: Condition | 'all'
  minPrice: string
  maxPrice: string
  inStockOnly: boolean
  sort: SortKey
  page: number
}

export const DEFAULT_FILTERS: CatalogFilters = {
  search: '',
  category: 'all',
  condition: 'all',
  minPrice: '',
  maxPrice: '',
  inStockOnly: false,
  sort: 'newest',
  page: 1,
}

export type FiltersPatch = Partial<Omit<CatalogFilters, 'page'>>

export function countActiveFilters(f: CatalogFilters) {
  return [
    f.search.trim() !== '',
    f.category !== 'all',
    f.condition !== 'all',
    f.minPrice !== '',
    f.maxPrice !== '',
    f.inStockOnly,
  ].filter(Boolean).length
}

export function parsePrice(value: string): number | null {
  if (value.trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

/**
 * Lives in App (not in CatalogPage) so the filters survive a trip to a
 * product page and back: CatalogPage unmounts, App does not.
 */
export function useCatalogFilters() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  // Any filter change sends the user back to page 1 — in the same update,
  // so React renders once with both values (batching) and fetches once.
  function update(patch: FiltersPatch) {
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }))
  }

  function setPage(page: number) {
    setFilters((prev) => ({ ...prev, page }))
  }

  function reset() {
    // Keep the chosen sort order; it is a view preference, not a filter.
    setFilters((prev) => ({ ...DEFAULT_FILTERS, sort: prev.sort }))
  }

  return { filters, update, setPage, reset }
}

export type CatalogFiltersApi = ReturnType<typeof useCatalogFilters>
