export type { AuthResponse, Credentials, RegisterData, User } from '@shared/api/fake-auth'
export { SESSION_TTL_MS } from '@shared/api/fake-auth'
export { sessionApi, useGetMeQuery, useLoginMutation, useLogoutMutation, useRegisterMutation } from './api/session-api'
export {
  EMPTY_SESSION,
  SESSION_STORAGE_KEY,
  loadSession,
  loggedOut,
  selectCurrentUser,
  selectIsAuthenticated,
  selectSessionExpired,
  selectToken,
  sessionExpired,
  sessionSlice,
  type SessionState,
} from './model/session-slice'
