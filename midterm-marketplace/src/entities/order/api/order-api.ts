import { baseApi, getToken } from '@shared/api/base-api'
import { toQueryResult } from '@shared/api/fake-server'
import type { Order, OrderLine } from '../model/types'
import { getMyOrders, placeOrder } from './orders-server'

export const orderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // Stock of the bought products changed, so their pages and the catalog refetch.
    placeOrder: build.mutation<Order, OrderLine[]>({
      queryFn: (lines, { getState }) => toQueryResult(placeOrder(lines, getToken(getState()))),
      invalidatesTags: (_result, _error, lines) => [
        ...lines.map((line) => ({ type: 'Product' as const, id: line.productId })),
        { type: 'Product', id: 'LIST' },
        'Order',
      ],
    }),

    getMyOrders: build.query<Order[], void>({
      queryFn: (_arg, { signal, getState }) => toQueryResult(getMyOrders(getToken(getState()), signal)),
      providesTags: ['Order'],
    }),
  }),
})

export const { usePlaceOrderMutation, useGetMyOrdersQuery } = orderApi
