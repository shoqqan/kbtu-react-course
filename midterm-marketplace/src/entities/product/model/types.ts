export type Category = 'electronics' | 'fashion' | 'home' | 'books' | 'sports' | 'toys'
export type Condition = 'new' | 'used' | 'refurbished'
export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'popular'

export interface Product {
  id: number
  title: string
  description: string
  category: Category
  condition: Condition
  /** Price in tenge (KZT). */
  price: number
  emoji: string
  stock: number
  city: string
  seller: string
  rating: number
  reviews: number
  /** ISO date string. */
  createdAt: string
  /** Id of the user who published it. The 120 seed products have none. */
  sellerId?: string
}

/** What the "Sell an item" form sends to the API; the server fills in the rest. */
export type NewProduct = Omit<Product, 'id' | 'rating' | 'reviews' | 'createdAt' | 'sellerId'>

export interface ProductQuery {
  search: string
  category: Category | 'all'
  condition: Condition | 'all'
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: SortKey
  page: number
  pageSize: number
}

export interface ProductPage {
  items: Product[]
  total: number
  page: number
  totalPages: number
  pageSize: number
}
