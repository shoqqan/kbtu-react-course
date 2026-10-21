import { useEffect, useState } from 'react'

/** Returns `value`, but only after it has stopped changing for `delayMs`. */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    // A new keystroke cancels the previous timer, so only the last value wins.
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
