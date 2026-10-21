const priceFormat = new Intl.NumberFormat('ru-KZ', {
  style: 'currency',
  currency: 'KZT',
  maximumFractionDigits: 0,
})

export function formatPrice(value: number) {
  return priceFormat.format(value)
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const DAY = 24 * 60 * 60 * 1000

export function formatRelativeDate(iso: string, now = Date.now()) {
  const days = Math.round((new Date(iso).getTime() - now) / DAY)
  if (days > -1) return 'today'
  if (days > -30) return relative.format(days, 'day')
  if (days > -365) return relative.format(Math.round(days / 30), 'month')
  return relative.format(Math.round(days / 365), 'year')
}

export function pluralize(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}
