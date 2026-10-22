import { create } from 'zustand'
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

interface FiltersState {
  filters: CatalogFilters
  update: (patch: FiltersPatch) => void
  setPage: (page: number) => void
  reset: () => void
  browseCategory: (category: Category) => void
}

/**
 * Global store, not CatalogPage state: the catalog unmounts when a product is
 * opened, and the filters must still be there when the user comes back.
 */
export const useFiltersStore = create<FiltersState>()((set) => ({
  filters: DEFAULT_FILTERS,

  // Any filter change sends the user back to page 1 — in the same update,
  // so React renders once with both values and the catalog fetches once.
  update: (patch) => set((state) => ({ filters: { ...state.filters, ...patch, page: 1 } })),

  setPage: (page) => set((state) => ({ filters: { ...state.filters, page } })),

  // Keep the chosen sort order; it is a view preference, not a filter.
  reset: () => set((state) => ({ filters: { ...DEFAULT_FILTERS, sort: state.filters.sort } })),

  // Breadcrumb on a product page: "show me everything in this category".
  browseCategory: (category) => set((state) => ({ filters: { ...DEFAULT_FILTERS, sort: state.filters.sort, category } })),
}))
