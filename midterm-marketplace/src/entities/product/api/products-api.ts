import { ApiError, delay, latency, maybeFail } from '@shared/api/fake-server'
import type { NewProduct, OrderLine, Product, ProductPage, ProductQuery, SortKey } from '../model/types'
import seed from './products.json'

const STORAGE_KEY = 'bazaar:products:v1'

/** In-memory copy of the "database"; localStorage is the persistent copy. */
let table: Product[] | null = null

function readTable(): Product[] {
  if (table) return table
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      table = JSON.parse(raw) as Product[]
      return table
    }
  } catch {
    // Broken JSON or blocked storage: fall back to the seed below.
  }
  table = seed as Product[]
  writeTable(table)
  return table
}

function writeTable(next: Product[]) {
  table = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage full or disabled: keep working from memory.
  }
}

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
  const matches = readTable().filter(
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

  const product = readTable().find((p) => p.id === id)
  if (!product) throw new ApiError(404, `There is no product with id ${id}.`)
  return product
}

/** POST /products */
export async function createProduct(input: NewProduct): Promise<Product> {
  await delay(latency())
  maybeFail('The listing was not published: the server is busy. Your data is kept, try again.')

  const rows = readTable()
  const product: Product = {
    ...input,
    id: rows.reduce((max, p) => Math.max(max, p.id), 0) + 1,
    rating: 0,
    reviews: 0,
    createdAt: new Date().toISOString(),
  }
  writeTable([product, ...rows])
  return product
}

/** POST /orders — checks stock for every line and decrements it. */
export async function placeOrder(lines: OrderLine[]): Promise<{ orderId: string }> {
  await delay(latency())
  maybeFail('Payment service is unavailable. Your cart is kept, try again.')

  const rows = readTable()
  for (const line of lines) {
    const product = rows.find((p) => p.id === line.productId)
    if (!product) throw new ApiError(404, 'One of the products was removed from the marketplace.')
    if (product.stock < line.quantity) {
      throw new ApiError(409, `Only ${product.stock} × “${product.title}” left in stock.`)
    }
  }
  writeTable(
    rows.map((p) => {
      const line = lines.find((l) => l.productId === p.id)
      return line ? { ...p, stock: p.stock - line.quantity } : p
    }),
  )
  return { orderId: `BZ-${Date.now().toString(36).toUpperCase()}` }
}

/** Drops everything the user added or bought and goes back to the 120 seed products. */
export function resetProducts() {
  table = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to remove.
  }
}
