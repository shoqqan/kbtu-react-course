import { useState } from 'react'
import { SORT_OPTIONS, useGetProductsQuery, type SortKey } from '@entities/product'
import {
  countActiveFilters,
  FiltersPanel,
  filtersReset,
  filtersUpdated,
  pageChanged,
  parsePrice,
  SearchBar,
  selectFilters,
  type FiltersPatch,
} from '@features/catalog-filters'
import { ProductGrid, ProductGridSkeleton } from '@widgets/product-grid'
import { getErrorMessage } from '@shared/api/fake-server'
import { useAppDispatch, useAppSelector } from '@shared/lib/store'
import { useDebounce } from '@shared/lib/use-debounce'
import { Button } from '@shared/ui/button'
import { Pagination } from '@shared/ui/pagination'
import { StatusView } from '@shared/ui/status-view'
import styles from './catalog-page.module.css'

const PAGE_SIZE = 12

export function CatalogPage() {
  // Filters live in the Redux store so they survive a visit to a product page.
  const filters = useAppSelector(selectFilters)
  const dispatch = useAppDispatch()
  const update = (patch: FiltersPatch) => dispatch(filtersUpdated(patch))
  const reset = () => dispatch(filtersReset())

  // Inputs update instantly; the request waits until typing stops.
  const search = useDebounce(filters.search, 400)
  const minPrice = useDebounce(filters.minPrice, 500)
  const maxPrice = useDebounce(filters.maxPrice, 500)
  const typing = search !== filters.search

  // RTK Query: a new argument means a new cache entry and a new request; the old request
  // is aborted. Returning to filters seen before is instant (served from the cache).
  const { data, error, isError, isFetching, refetch } = useGetProductsQuery({
    search,
    category: filters.category,
    condition: filters.condition,
    minPrice: parsePrice(minPrice),
    maxPrice: parsePrice(maxPrice),
    inStockOnly: filters.inStockOnly,
    sort: filters.sort,
    page: filters.page,
    pageSize: PAGE_SIZE,
  })
  // `data` keeps the last successful result while the next one loads, so the old page
  // stays on screen (dimmed) instead of flickering to a skeleton.
  const status = isFetching ? 'loading' : isError ? 'error' : 'success'

  const activeCount = countActiveFilters(filters)
  // Pure UI state, only matters on narrow screens; nobody outside this page needs it.
  const [filtersOpen, setFiltersOpen] = useState(false)

  function handlePageChange(page: number) {
    dispatch(pageChanged(page))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function renderResults() {
    if (status === 'error') {
      return (
        <StatusView icon="⚠️" tone="error" title="Couldn’t load products" message={getErrorMessage(error)}>
          <Button variant="primary" onClick={refetch}>
            Try again
          </Button>
        </StatusView>
      )
    }
    if (!data) return <ProductGridSkeleton count={PAGE_SIZE} />
    if (data.items.length === 0) {
      return (
        <StatusView
          icon="🔍"
          title="Nothing found"
          message={
            search
              ? `No products match “${search}” with the current filters.`
              : 'No products match the current filters.'
          }
        >
          {activeCount > 0 && (
            <Button variant="primary" onClick={reset}>
              Reset filters
            </Button>
          )}
        </StatusView>
      )
    }
    return (
      <>
        <ProductGrid products={data.items} stale={status === 'loading'} />
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={handlePageChange}
          disabled={status === 'loading'}
        />
      </>
    )
  }

  // "Showing 13–24 of 87" is derived from the response, not kept in state.
  const from = data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0
  const to = data ? Math.min(data.page * data.pageSize, data.total) : 0

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1>Find it, buy it, sell it.</h1>
        <p>New and second-hand goods from sellers all over Kazakhstan.</p>
        <SearchBar value={filters.search} onChange={(value) => update({ search: value })} pending={typing} />
      </section>

      <div className={styles.layout}>
        <div className={filtersOpen ? `${styles.sidebar} ${styles.open}` : styles.sidebar}>
          <Button
            className={styles.filtersToggle}
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
          >
            {filtersOpen ? 'Hide filters' : 'Show filters'}
            {activeCount > 0 && ` · ${activeCount} active`}
          </Button>
          {/* Hidden with CSS, not unmounted, so the panel keeps its place in the tree. */}
          <FiltersPanel filters={filters} activeCount={activeCount} onChange={update} onReset={reset} />
        </div>

        <section className={styles.results} aria-live="polite">
          <div className={styles.toolbar}>
            <p className={styles.summary}>
              {data ? (
                <>
                  {data.total > 0 && (
                    <>
                      Showing <strong>{from}–{to}</strong> of{' '}
                    </>
                  )}
                  <strong>{data.total}</strong> {data.total === 1 ? 'product' : 'products'}
                </>
              ) : status === 'loading' ? (
                'Loading products…'
              ) : null}
              {status === 'loading' && data && <span className={styles.spinner} aria-label="Updating" />}
            </p>
            <label className={styles.sort}>
              <span>Sort by</span>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {renderResults()}
        </section>
      </div>
    </div>
  )
}
