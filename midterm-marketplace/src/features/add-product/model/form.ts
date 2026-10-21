import type { Category, Condition, NewProduct } from '@entities/product'
import { CITIES } from '@entities/product'

export const EMOJI_CHOICES: Record<Category, string[]> = {
  electronics: ['📱', '💻', '🎧', '📷', '🎮', '⌚', '🔊', '🖥️'],
  fashion: ['👗', '👟', '🧥', '👜', '🕶️', '🧢', '👔', '💍'],
  home: ['🛋️', '🪴', '☕', '🛏️', '🕯️', '🪑', '🍳', '🖼️'],
  books: ['📘', '📗', '📙', '📕', '📚', '📖', '📜', '🗺️'],
  sports: ['⚽', '🏀', '🎾', '🚴', '🏋️', '⛺', '🛹', '🥊'],
  toys: ['🧸', '🧱', '🧩', '🎲', '🚂', '🤖', '🦄', '🚀'],
}

/** Every field is a string/union so each input can be fully controlled. */
export interface ProductForm {
  title: string
  description: string
  category: Category
  condition: Condition
  price: string
  stock: string
  city: string
  seller: string
  emoji: string
}

export const EMPTY_FORM: ProductForm = {
  title: '',
  description: '',
  category: 'electronics',
  condition: 'new',
  price: '',
  stock: '1',
  city: CITIES[0],
  seller: '',
  emoji: EMOJI_CHOICES.electronics[0],
}

export type FormErrors = Partial<Record<keyof ProductForm, string>>

export function validate(form: ProductForm): FormErrors {
  const errors: FormErrors = {}
  const price = Number(form.price)
  const stock = Number(form.stock)

  if (form.title.trim().length < 3) errors.title = 'At least 3 characters.'
  if (form.description.trim().length < 20) errors.description = 'Describe the item in at least 20 characters.'
  if (form.price.trim() === '' || !Number.isFinite(price) || price <= 0) errors.price = 'Enter a price above 0.'
  else if (price > 10_000_000) errors.price = 'Price must be under 10 000 000 ₸.'
  if (!Number.isInteger(stock) || stock < 1 || stock > 999) errors.stock = 'Whole number from 1 to 999.'
  if (form.seller.trim().length < 2) errors.seller = 'Tell buyers who you are.'

  return errors
}

export function toNewProduct(form: ProductForm): NewProduct {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    category: form.category,
    condition: form.condition,
    price: Math.round(Number(form.price)),
    stock: Number(form.stock),
    city: form.city,
    seller: form.seller.trim(),
    emoji: form.emoji,
  }
}
