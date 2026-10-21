import { Badge } from '@shared/ui/badge'

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <Badge tone="danger">Sold out</Badge>
  if (stock <= 3) return <Badge tone="warning">Only {stock} left</Badge>
  return <Badge tone="success">In stock</Badge>
}
