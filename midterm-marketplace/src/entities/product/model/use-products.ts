import { useEffect, useState } from 'react'
import { getErrorMessage } from '@shared/api/fake-server'
import { getProducts } from '../api/products-api'
import type { ProductPage, ProductQuery } from './types'

interface Result {
  /** Which request this result answers. */
  key: string
  data: ProductPage | null
  error: string | null
}

export function useProducts(query: ProductQuery) {
  // Primitives, not the query object: a new object on every render of the
  // parent would otherwise re-run the effect (and refetch) every time.
  const { search, category, condition, minPrice, maxPrice, inStockOnly, sort, page, pageSize } = query

  // Bumping this number is how "Retry" asks the effect to run again.
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result>({ key: '', data: null, error: null })

  const requestKey = JSON.stringify([search, category, condition, minPrice, maxPrice, inStockOnly, sort, page, pageSize, attempt])

  useEffect(() => {
    const controller = new AbortController()

    getProducts(
      { search, category, condition, minPrice, maxPrice, inStockOnly, sort, page, pageSize },
      controller.signal,
    )
      .then((data) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, data, error: null })
      })
      .catch((error: unknown) => {
        // An aborted request belongs to an old query: its result must not
        // overwrite the newer one (race condition), so we simply ignore it.
        if (controller.signal.aborted) return
        // Keep the previous data so the page doesn't jump while showing the error.
        setResult((prev) => ({ key: requestKey, data: prev.data, error: getErrorMessage(error) }))
      })

    // Cleanup runs before the next effect and on unmount.
    return () => controller.abort()
  }, [search, category, condition, minPrice, maxPrice, inStockOnly, sort, page, pageSize, attempt, requestKey])

  // Loading is derived, not stored: if the last result answers an older
  // request, the current one is still in flight. The old data stays on
  // screen meanwhile (dimmed), so there is no flicker between pages.
  const status = result.key !== requestKey ? 'loading' : result.error ? 'error' : 'success'

  return {
    status,
    data: result.data,
    error: result.error,
    retry: () => setAttempt((n) => n + 1),
  } as const
}
