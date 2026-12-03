import { loggedOut, useLogoutMutation } from '@entities/session'
import { useAppDispatch } from '@shared/lib/store'

/** Tells the server to drop the token, then forgets the session locally (even if the server call failed). */
export function useLogout() {
  const dispatch = useAppDispatch()
  const [logout, { isLoading }] = useLogoutMutation()

  async function handleLogout() {
    try {
      await logout().unwrap()
    } finally {
      dispatch(loggedOut())
    }
  }

  return { logout: handleLogout, isLoggingOut: isLoading }
}
