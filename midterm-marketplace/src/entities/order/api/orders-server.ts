import { productsTable } from '@entities/product'
import { requireUser } from '@shared/api/fake-auth'
import { ApiError, delay, latency, localTable, maybeFail } from '@shared/api/fake-server'
import type { Order, OrderLine } from '../model/types'

/** The "orders service" of the simulated backend. */
export const ordersTable = localTable<Order>('bazaar:orders:v1', () => [])

/** POST /orders — needs a token; checks stock for every line and decrements it. */
export async function placeOrder(lines: OrderLine[], token: string | null): Promise<Order> {
  await delay(latency())
  const user = requireUser(token)
  maybeFail('Payment service is unavailable. Your cart is kept, try again.')

  const rows = productsTable.read()
  const items = lines.map((line) => {
    const product = rows.find((p) => p.id === line.productId)
    if (!product) throw new ApiError(404, 'One of the products was removed from the marketplace.')
    if (product.stock < line.quantity) {
      throw new ApiError(409, `Only ${product.stock} × “${product.title}” left in stock.`)
    }
    return { ...line, title: product.title, emoji: product.emoji, price: product.price }
  })

  productsTable.write(
    rows.map((p) => {
      const line = lines.find((l) => l.productId === p.id)
      return line ? { ...p, stock: p.stock - line.quantity } : p
    }),
  )

  const order: Order = {
    id: `BZ-${Date.now().toString(36).toUpperCase()}`,
    userId: user.id,
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    createdAt: new Date().toISOString(),
  }
  ordersTable.write([order, ...ordersTable.read()])
  return order
}

/** GET /orders/mine */
export async function getMyOrders(token: string | null, signal?: AbortSignal): Promise<Order[]> {
  await delay(latency(), signal)
  const user = requireUser(token)
  maybeFail('Could not load your orders. Please try again.')
  return ordersTable.read().filter((o) => o.userId === user.id)
}
