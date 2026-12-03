import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'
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

export interface CartState {
  items: CartItem[]
}

export const CART_STORAGE_KEY = 'bazaar:cart:v3'

/** Restores the saved cart on start-up (the store saves it after every change). */
export function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (raw) return { items: (JSON.parse(raw) as CartState).items ?? [] }
  } catch {
    // Broken JSON or blocked storage: start with an empty cart.
  }
  return { items: [] }
}

/**
 * Global state: the header badge, the product page and the cart page all read it.
 * createSlice uses Immer, so reducers may "mutate" the draft: the result is still a new object.
 */
export const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] } as CartState,
  reducers: {
    cartItemAdded: (state, action: PayloadAction<{ product: Product; quantity: number }>) => {
      const { product, quantity } = action.payload
      const existing = state.items.find((item) => item.productId === product.id)
      if (existing) {
        existing.price = product.price
        existing.stock = product.stock
        existing.quantity = Math.min(existing.quantity + quantity, product.stock)
        return
      }
      state.items.push({
        productId: product.id,
        title: product.title,
        emoji: product.emoji,
        category: product.category,
        price: product.price,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
      })
    },

    cartQuantityChanged: (state, action: PayloadAction<{ productId: number; quantity: number }>) => {
      const item = state.items.find((i) => i.productId === action.payload.productId)
      if (item) item.quantity = action.payload.quantity
    },

    cartItemRemoved: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload)
    },

    cartCleared: (state) => {
      state.items = []
    },
  },
  selectors: {
    selectCartItems: (state) => state.items,
    selectQuantityOf: (state, productId: number) =>
      state.items.find((item) => item.productId === productId)?.quantity ?? 0,
  },
})

export const { cartItemAdded, cartQuantityChanged, cartItemRemoved, cartCleared } = cartSlice.actions
export const { selectCartItems, selectQuantityOf } = cartSlice.selectors

// Derived values are computed from `items`, never stored. createSelector memoizes:
// the sum is recalculated only when `items` changes.
export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
)

export const selectCartTotal = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0),
)
