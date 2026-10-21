import { useEffect, useState } from 'react'
import { ApiError, getErrorMessage } from '@shared/api/fake-server'
import { getProductById } from '../api/products-api'
import type { Product } from './types'

type ProductState =
  | { status: 'loading' }
  | { status: 'success'; product: Product }
  | { status: 'not-found'; error: string }
  | { status: 'error'; error: string }

/**
 * Loads one product. The page that uses it is rendered with `key={id}`,
 * so every product starts from a fresh `loading` state.
 */
export function useProduct(id: number) {
  const [state, setState] = useState<ProductState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    const controller = new AbortController()

    getProductById(id, controller.signal)
      .then((product) => {
        if (!ignore) setState({ status: 'success', product })
      })
      .catch((error: unknown) => {
        if (ignore) return
        if (error instanceof ApiError && error.status === 404) {
          setState({ status: 'not-found', error: error.message })
        } else {
          setState({ status: 'error', error: getErrorMessage(error) })
        }
      })

    return () => {
      ignore = true
      controller.abort()
    }
  }, [id, attempt])

  function retry() {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  return { state, retry }
}
