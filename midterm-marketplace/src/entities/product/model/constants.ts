import type { Category, Condition, SortKey } from './types'

export const CATEGORIES: Category[] = ['electronics', 'fashion', 'home', 'books', 'sports', 'toys']
export const CONDITIONS: Condition[] = ['new', 'used', 'refurbished']

export const CATEGORY_META: Record<Category, { label: string; emoji: string; hue: number }> = {
  electronics: { label: 'Electronics', emoji: '🔌', hue: 210 },
  fashion: { label: 'Fashion', emoji: '👗', hue: 330 },
  home: { label: 'Home', emoji: '🏡', hue: 30 },
  books: { label: 'Books', emoji: '📚', hue: 265 },
  sports: { label: 'Sports', emoji: '🏅', hue: 140 },
  toys: { label: 'Toys', emoji: '🧸', hue: 50 },
}

export const CONDITION_LABEL: Record<Condition, string> = {
  new: 'New',
  used: 'Used',
  refurbished: 'Refurbished',
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'popular', label: 'Most reviewed' },
]

export const CITIES = ['Almaty', 'Astana', 'Shymkent', 'Karaganda', 'Aktobe', 'Pavlodar', 'Atyrau', 'Kostanay']
