import { useEffect, useState } from 'react'

export type Route =
  | { name: 'catalog' }
  | { name: 'product'; id: number }
  | { name: 'sell' }
  | { name: 'cart' }
  | { name: 'not-found' }

export const paths = {
  catalog: '#/',
  product: (id: number) => `#/product/${id}`,
  sell: '#/sell',
  cart: '#/cart',
}

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/'
  if (path === '/') return { name: 'catalog' }
  if (path === '/sell') return { name: 'sell' }
  if (path === '/cart') return { name: 'cart' }
  const match = path.match(/^\/product\/(\d+)$/)
  if (match) return { name: 'product', id: Number(match[1]) }
  return { name: 'not-found' }
}

/**
 * Hash-based routing (works on GitHub Pages without server config).
 * The current hash is React state, so changing the URL re-renders the app.
 */
export function useHashRoute(): Route {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    function handleHashChange() {
      setHash(window.location.hash)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', handleHashChange)
    // Without cleanup every re-mount (StrictMode does one on purpose) would add another listener.
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return parseHash(hash)
}

export function navigate(hash: string) {
  window.location.hash = hash
}
