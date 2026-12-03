import { createListenerMiddleware, isAnyOf, isRejectedWithValue } from '@reduxjs/toolkit'
import { CART_STORAGE_KEY } from '@features/cart'
import { loggedOut, SESSION_STORAGE_KEY, sessionApi, sessionExpired } from '@entities/session'
import { baseApi } from '@shared/api/base-api'
import { getErrorStatus } from '@shared/api/fake-server'
import type { RootState } from './store'

/**
 * Side effects that react to actions, kept out of reducers and components.
 * (createListenerMiddleware is RTK's built-in alternative to sagas/thunks for this.)
 */
export const listenerMiddleware = createListenerMiddleware()

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or disabled: the state still works in memory.
  }
}

// 1. Persistence: after any action that changed the cart or the session, save it.
listenerMiddleware.startListening({
  predicate: (_action, current, previous) =>
    (current as RootState).cart !== (previous as RootState).cart ||
    (current as RootState).session !== (previous as RootState).session,
  effect: (_action, api) => {
    const { cart, session } = api.getState() as RootState
    save(CART_STORAGE_KEY, cart)
    // `expired` is a UI hint for the current visit only, so it is not saved.
    save(SESSION_STORAGE_KEY, { token: session.token, expiresAt: session.expiresAt, user: session.user })
  },
})

// 2. Any request that was sent with a token and came back 401: the session is over.
listenerMiddleware.startListening({
  matcher: isRejectedWithValue,
  effect: (action, api) => {
    const hadToken = (api.getOriginalState() as RootState).session.token !== null
    if (hadToken && getErrorStatus(action.payload) === 401) api.dispatch(sessionExpired())
  },
})

// 3. The user changed: forget data that belonged to the previous one.
//    Invalidating drops unused cached entries and refetches the ones on screen.
listenerMiddleware.startListening({
  matcher: isAnyOf(
    sessionApi.endpoints.login.matchFulfilled,
    sessionApi.endpoints.register.matchFulfilled,
    loggedOut,
    sessionExpired,
  ),
  effect: (_action, api) => {
    api.dispatch(baseApi.util.invalidateTags(['Order', 'Me', { type: 'Product', id: 'MINE' }]))
  },
})
