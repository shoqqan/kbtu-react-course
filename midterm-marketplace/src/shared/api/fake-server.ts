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

export function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.'
}
