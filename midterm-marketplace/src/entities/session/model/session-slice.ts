import { createSlice, isAnyOf } from '@reduxjs/toolkit'
import type { User } from '@shared/api/fake-auth'
import { sessionApi } from '../api/session-api'

export interface SessionState {
  token: string | null
  /** Epoch milliseconds; the server rejects the token after that. */
  expiresAt: number | null
  user: User | null
  /** True after a request came back 401: the login page explains why the user is there. */
  expired: boolean
}

export const SESSION_STORAGE_KEY = 'bazaar:session:v1'

export const EMPTY_SESSION: SessionState = { token: null, expiresAt: null, user: null, expired: false }

/** Restores the saved session on start-up; an already expired one is dropped right away. */
export function loadSession(): SessionState {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw) as Pick<SessionState, 'token' | 'expiresAt' | 'user'>
      if (saved.token && saved.expiresAt && saved.expiresAt > Date.now()) return { ...saved, expired: false }
    }
  } catch {
    // Broken JSON or blocked storage: start logged out.
  }
  return EMPTY_SESSION
}

export const sessionSlice = createSlice({
  name: 'session',
  initialState: EMPTY_SESSION,
  reducers: {
    loggedOut: () => EMPTY_SESSION,
    sessionExpired: () => ({ ...EMPTY_SESSION, expired: true }),
  },
  extraReducers: (builder) => {
    builder
      // Log in and register answer the same way: a token plus the user.
      .addMatcher(
        isAnyOf(sessionApi.endpoints.login.matchFulfilled, sessionApi.endpoints.register.matchFulfilled),
        (_state, { payload }) => ({ token: payload.token, expiresAt: payload.expiresAt, user: payload.user, expired: false }),
      )
      .addMatcher(sessionApi.endpoints.getMe.matchFulfilled, (state, { payload }) => {
        state.user = payload
      })
  },
  selectors: {
    selectToken: (state) => state.token,
    selectCurrentUser: (state) => state.user,
    selectSessionExpired: (state) => state.expired,
    selectIsAuthenticated: (state) => state.token !== null && state.expiresAt !== null && state.expiresAt > Date.now(),
  },
})

export const { loggedOut, sessionExpired } = sessionSlice.actions
export const { selectToken, selectCurrentUser, selectSessionExpired, selectIsAuthenticated } = sessionSlice.selectors
