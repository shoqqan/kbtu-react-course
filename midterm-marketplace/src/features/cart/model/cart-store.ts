import { create } from 'zustand'
import { persist } from 'zustand/middleware'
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

interface CartState {
  items: CartItem[]
  add: (product: Product, quantity: number) => void
  setQuantity: (productId: number, quantity: number) => void
  remove: (productId: number) => void
  clear: () => void
}

/**
 * Global store: the header badge, the product page and the cart page all read it.
 * `persist` saves `items` to localStorage after every change and restores them on load.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      // Every action returns a new array / new objects: state is never mutated.
      add: (product, quantity) =>
        set((state) => {
          const existing = state.items.find((item) => item.productId === product.id)
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.productId === product.id
                  ? {
                      ...item,
                      price: product.price,
                      stock: product.stock,
                      quantity: Math.min(item.quantity + quantity, product.stock),
                    }
                  : item,
              ),
            }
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
          return { items: [...state.items, item] }
        }),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
        })),

      remove: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),

      clear: () => set({ items: [] }),
    }),
    {
      name: 'bazaar:cart:v2',
      // Only data goes to storage, not the action functions.
      partialize: (state) => ({ items: state.items }),
    },
  ),
)

// Selectors: derived values are computed from `items`, never stored.
// A component re-renders only when the value its selector returns changes.
export const selectCartCount = (state: CartState) => state.items.reduce((sum, item) => sum + item.quantity, 0)

export const selectCartTotal = (state: CartState) =>
  state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

export const selectQuantityOf = (productId: number) => (state: CartState) =>
  state.items.find((item) => item.productId === productId)?.quantity ?? 0
