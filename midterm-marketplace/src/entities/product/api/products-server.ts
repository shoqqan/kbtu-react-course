import { ApiError, delay, latency, localTable, maybeFail } from '@shared/api/fake-server'
import { requireUser } from '@shared/api/fake-auth'
import type { NewProduct, Product, ProductPage, ProductQuery, SortKey } from '../model/types'
import seed from './products.json'

/**
 * The "products service" of the simulated backend. Components never call these
 * functions directly: they go through the RTK Query endpoints in `product-api.ts`.
 */

/** The "database": 120 seed products, copied to localStorage on first run. */
export const productsTable = localTable<Product>('bazaar:products:v1', () => seed as Product[])

const COMPARATORS: Record<SortKey, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  popular: (a, b) => b.reviews - a.reviews,
}

/** GET /products — search, filters, sort and pagination all happen "on the server". */
export async function getProducts(query: ProductQuery, signal?: AbortSignal): Promise<ProductPage> {
  await delay(latency(), signal)
  maybeFail('Could not load products. The server did not respond.')

  const search = query.search.trim().toLowerCase()
  const matches = productsTable.read().filter(
    (p) =>
      (query.category === 'all' || p.category === query.category) &&
      (query.condition === 'all' || p.condition === query.condition) &&
      (query.minPrice === null || p.price >= query.minPrice) &&
      (query.maxPrice === null || p.price <= query.maxPrice) &&
      (!query.inStockOnly || p.stock > 0) &&
      (!search ||
        p.title.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.seller.toLowerCase().includes(search) ||
        p.city.toLowerCase().includes(search)),
  )
  // toSorted() returns a new array, so the table itself is never reordered.
  const sorted = matches.toSorted(COMPARATORS[query.sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / query.pageSize))
  const page = Math.min(Math.max(1, query.page), totalPages)
  const start = (page - 1) * query.pageSize

  return {
    items: sorted.slice(start, start + query.pageSize),
    total: sorted.length,
    page,
    totalPages,
    pageSize: query.pageSize,
  }
}

/** GET /products/:id */
export async function getProductById(id: number, signal?: AbortSignal): Promise<Product> {
  await delay(latency(), signal)
  maybeFail('Could not load this product. Please try again.')

  const product = productsTable.read().find((p) => p.id === id)
  if (!product) throw new ApiError(404, `There is no product with id ${id}.`)
  return product
}

/** GET /products/mine — listings of the logged-in user. Needs a token. */
export async function getMyProducts(token: string | null, signal?: AbortSignal): Promise<Product[]> {
  await delay(latency(), signal)
  const user = requireUser(token)
  maybeFail('Could not load your listings. Please try again.')

  return productsTable
    .read()
    .filter((p) => p.sellerId === user.id)
    .toSorted(COMPARATORS.newest)
}

/** POST /products — needs a token; the listing belongs to that user. */
export async function createProduct(input: NewProduct, token: string | null): Promise<Product> {
  await delay(latency())
  const user = requireUser(token)
  maybeFail('The listing was not published: the server is busy. Your data is kept, try again.')

  const rows = productsTable.read()
  const product: Product = {
    ...input,
    id: rows.reduce((max, p) => Math.max(max, p.id), 0) + 1,
    sellerId: user.id,
    rating: 0,
    reviews: 0,
    createdAt: new Date().toISOString(),
  }
  productsTable.write([product, ...rows])
  return product
}

/** DELETE /products/:id — only the seller may remove a listing. */
export async function deleteProduct(id: number, token: string | null): Promise<{ id: number }> {
  await delay(latency())
  const user = requireUser(token)
  maybeFail('The listing was not removed: the server is busy. Try again.')

  const rows = productsTable.read()
  const product = rows.find((p) => p.id === id)
  if (!product) throw new ApiError(404, 'This listing was already removed.')
  if (product.sellerId !== user.id) throw new ApiError(403, 'You can only remove your own listings.')
  productsTable.write(rows.filter((p) => p.id !== id))
  return { id }
}
