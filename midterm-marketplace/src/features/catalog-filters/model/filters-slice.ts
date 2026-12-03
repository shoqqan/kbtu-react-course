import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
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
 * Global state, not CatalogPage state: the catalog unmounts when a product is
 * opened, and the filters must still be there when the user comes back.
 */
export const filtersSlice = createSlice({
  name: 'filters',
  initialState: DEFAULT_FILTERS,
  reducers: {
    // Any filter change sends the user back to page 1 — in the same action,
    // so React renders once with both values and the catalog fetches once.
    filtersUpdated: (state, action: PayloadAction<FiltersPatch>) => ({ ...state, ...action.payload, page: 1 }),

    pageChanged: (state, action: PayloadAction<number>) => {
      state.page = action.payload
    },

    // Keep the chosen sort order; it is a view preference, not a filter.
    filtersReset: (state) => ({ ...DEFAULT_FILTERS, sort: state.sort }),

    // Breadcrumb on a product page: "show me everything in this category".
    categoryBrowsed: (state, action: PayloadAction<Category>) => ({
      ...DEFAULT_FILTERS,
      sort: state.sort,
      category: action.payload,
    }),
  },
  selectors: {
    selectFilters: (state) => state,
  },
})

export const { filtersUpdated, pageChanged, filtersReset, categoryBrowsed } = filtersSlice.actions
export const { selectFilters } = filtersSlice.selectors
