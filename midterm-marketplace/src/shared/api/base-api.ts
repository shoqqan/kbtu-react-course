import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import type { ApiErrorShape } from './fake-server'

/**
 * The single RTK Query API of the app. There is no HTTP server, so the base
 * query is `fakeBaseQuery` and every endpoint has a `queryFn` that calls the
 * simulated backend. Endpoints are added by slices with `injectEndpoints`
 * (product, order, session), so this file knows nothing about them.
 *
 * Tags connect queries and mutations: a mutation that `invalidatesTags`
 * makes every query that `providesTags` the same tag refetch automatically.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<ApiErrorShape>(),
  tagTypes: ['Product', 'Order', 'Me'],
  endpoints: () => ({}),
})

/** The token of the current session, read inside a `queryFn` via `api.getState()`. */
export function getToken(state: unknown): string | null {
  return (state as { session?: { token: string | null } }).session?.token ?? null
}
