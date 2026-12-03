export interface OrderLine {
  productId: number
  quantity: number
}

/** A line as it was at the moment of purchase: later price changes don't rewrite history. */
export interface OrderItem extends OrderLine {
  title: string
  emoji: string
  price: number
}

export interface Order {
  id: string
  userId: string
  items: OrderItem[]
  total: number
  /** ISO date string. */
  createdAt: string
}
