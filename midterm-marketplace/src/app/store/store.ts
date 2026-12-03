import { combineSlices, configureStore } from '@reduxjs/toolkit'
import { cartSlice, loadCart } from '@features/cart'
import { filtersSlice } from '@features/catalog-filters'
import { loadSession, sessionSlice } from '@entities/session'
import { baseApi } from '@shared/api/base-api'
import { listenerMiddleware } from './listeners'

// combineSlices mounts each slice under its `name` (and the API under `reducerPath`).
const rootReducer = combineSlices(baseApi, sessionSlice, cartSlice, filtersSlice)

export type RootState = ReturnType<typeof rootReducer>

export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    // The cart and the session survive a reload; filters start fresh every visit.
    preloadedState: { session: loadSession(), cart: loadCart() },
    middleware: (getDefault) =>
      // prepend: listeners must see actions before the API middleware handles them.
      getDefault().prepend(listenerMiddleware.middleware).concat(baseApi.middleware),
  })
}

export const store = makeStore()

export type AppStore = typeof store
export type AppDispatch = AppStore['dispatch']
