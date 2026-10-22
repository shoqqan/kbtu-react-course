import { useParams } from '@tanstack/react-router'
import { ProductPage } from './product-page'

export function ProductRoute() {
  const { productId } = useParams({ from: '/product/$productId' })
  // The router reuses this component when only the param changes (product 5 → 9).
  // key={productId} makes React mount a fresh ProductPage instead, so its state resets.
  return <ProductPage key={productId} id={productId} />
}
