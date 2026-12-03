/**
 * Helpers that make the localStorage "backend" behave like a real network:
 * a random latency, occasional failures and support for AbortSignal.
 */

/** Chance that a request fails. Set to 1 to always see the error state, 0 to never. */
export const FAILURE_RATE = 0.05

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** The plain object RTK Query keeps in `error` (class instances are not serializable). */
export interface ApiErrorShape {
  status: number
  message: string
}

/** Resolves after `ms`, or rejects right away when the signal is aborted. */
export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason)
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(signal!.reason)
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export function latency() {
  return 300 + Math.random() * 500
}

let requestCount = 0

export function maybeFail(message: string) {
  // The very first request of a session always succeeds, so the app never opens on an error screen.
  requestCount += 1
  if (requestCount > 1 && Math.random() < FAILURE_RATE) throw new ApiError(503, message)
}

export function getErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  return 'Something went wrong.'
}

/** Status of an RTK Query error, if it came from our "server". */
export function getErrorStatus(error: unknown): number | null {
  return error && typeof error === 'object' && 'status' in error && typeof error.status === 'number'
    ? error.status
    : null
}

/**
 * RTK Query's `queryFn` must return `{ data }` or `{ error }` instead of throwing.
 * This turns a "server" promise into that shape.
 */
export async function toQueryResult<T>(promise: Promise<T>): Promise<{ data: T } | { error: ApiErrorShape }> {
  try {
    return { data: await promise }
  } catch (error) {
    if (error instanceof ApiError) return { error: { status: error.status, message: error.message } }
    // Aborted requests: RTK Query ignores the result of a request it has aborted anyway.
    return { error: { status: 0, message: getErrorMessage(error) } }
  }
}

/** A "database table" kept in memory and mirrored to localStorage. */
export function localTable<T>(storageKey: string, seed: () => T[]) {
  let rows: T[] | null = null

  function write(next: T[]) {
    rows = next
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Storage full or disabled: keep working from memory.
    }
  }

  function read(): T[] {
    if (rows) return rows
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        rows = JSON.parse(raw) as T[]
        return rows
      }
    } catch {
      // Broken JSON or blocked storage: fall back to the seed below.
    }
    write(seed())
    return rows!
  }

  function reset() {
    rows = null
    try {
      localStorage.removeItem(storageKey)
    } catch {
      // Nothing to remove.
    }
  }

  return { read, write, reset }
}
