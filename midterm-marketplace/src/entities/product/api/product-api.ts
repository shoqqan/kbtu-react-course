import { baseApi, getToken } from '@shared/api/base-api'
import { toQueryResult } from '@shared/api/fake-server'
import type { NewProduct, Product, ProductPage, ProductQuery } from '../model/types'
import { createProduct, deleteProduct, getMyProducts, getProductById, getProducts } from './products-server'

const LIST = { type: 'Product', id: 'LIST' } as const
const MINE = { type: 'Product', id: 'MINE' } as const

export const productApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // RTK Query passes `signal`: when the arguments change or the component
    // unmounts, the old request is aborted and its result is never stored.
    getProducts: build.query<ProductPage, ProductQuery>({
      queryFn: (query, { signal }) => toQueryResult(getProducts(query, signal)),
      providesTags: (result) => [LIST, ...(result?.items.map((p) => ({ type: 'Product' as const, id: p.id })) ?? [])],
    }),

    getProduct: build.query<Product, number>({
      queryFn: (id, { signal }) => toQueryResult(getProductById(id, signal)),
      providesTags: (_result, _error, id) => [{ type: 'Product', id }],
    }),

    getMyProducts: build.query<Product[], void>({
      queryFn: (_arg, { signal, getState }) => toQueryResult(getMyProducts(getToken(getState()), signal)),
      providesTags: [MINE],
    }),

    // A new listing changes the catalog and "My listings": both refetch.
    createProduct: build.mutation<Product, NewProduct>({
      queryFn: (input, { getState }) => toQueryResult(createProduct(input, getToken(getState()))),
      invalidatesTags: [LIST, MINE],
    }),

    deleteProduct: build.mutation<{ id: number }, number>({
      queryFn: (id, { getState }) => toQueryResult(deleteProduct(id, getToken(getState()))),
      invalidatesTags: (_result, _error, id) => [{ type: 'Product', id }, LIST, MINE],
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useGetMyProductsQuery,
  useCreateProductMutation,
  useDeleteProductMutation,
} = productApi
