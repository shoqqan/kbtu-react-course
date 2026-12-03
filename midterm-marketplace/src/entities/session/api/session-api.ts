import { baseApi, getToken } from '@shared/api/base-api'
import { getMe, login, logout, register, type AuthResponse, type Credentials, type RegisterData, type User } from '@shared/api/fake-auth'
import { toQueryResult } from '@shared/api/fake-server'

export const sessionApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // The session slice listens to these with `matchFulfilled` and stores the token.
    login: build.mutation<AuthResponse, Credentials>({
      queryFn: (credentials) => toQueryResult(login(credentials)),
    }),

    register: build.mutation<AuthResponse, RegisterData>({
      queryFn: (data) => toQueryResult(register(data)),
    }),

    /** Run once on start-up (when a token is saved) to check that it is still valid. */
    getMe: build.query<User, void>({
      queryFn: (_arg, { signal, getState }) => toQueryResult(getMe(getToken(getState()), signal)),
      providesTags: ['Me'],
    }),

    logout: build.mutation<null, void>({
      queryFn: (_arg, { getState }) => toQueryResult(logout(getToken(getState()))),
    }),
  }),
})

export const { useLoginMutation, useRegisterMutation, useGetMeQuery, useLogoutMutation } = sessionApi
