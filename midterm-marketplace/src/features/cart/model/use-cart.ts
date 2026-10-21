import { useEffect, useState } from 'react'
import type { Category, Product } from '@entities/product'

export interface CartItem {
  productId: number
  title: string
  emoji: string
  category: Category
  price: number
  stock: number
  quantity: number
}

const STORAGE_KEY = 'bazaar:cart:v1'

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

/** Shared by the header badge, the product page and the cart page, so it lives in App. */
export function useCart() {
  // Lazy initializer: localStorage is read once, not on every render.
  const [items, setItems] = useState<CartItem[]>(readCart)

  // Sync to localStorage after every change of `items` (an external system).
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage disabled: the cart simply won't survive a reload.
    }
  }, [items])

  function add(product: Product, quantity: number) {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id)
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, price: product.price, stock: product.stock, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item,
        )
      }
      const item: CartItem = {
        productId: product.id,
        title: product.title,
        emoji: product.emoji,
        category: product.category,
        price: product.price,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
      }
      return [...prev, item]
    })
  }

  function setQuantity(productId: number, quantity: number) {
    setItems((prev) => prev.map((item) => (item.productId === productId ? { ...item, quantity } : item)))
  }

  function remove(productId: number) {
    setItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clear() {
    setItems([])
  }

  function quantityOf(productId: number) {
    return items.find((item) => item.productId === productId)?.quantity ?? 0
  }

  // Derived values: computed during render, never stored in state.
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return { items, count, total, add, setQuantity, remove, clear, quantityOf }
}

export type Cart = ReturnType<typeof useCart>
