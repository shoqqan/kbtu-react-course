import { ApiError, delay, latency, localTable, maybeFail } from './fake-server'

/**
 * The "auth service" of the simulated backend: users, sessions and tokens.
 * Lives in shared/api because every protected endpoint (products, orders) needs `requireUser`.
 */

/** How long a token lives. Set to e.g. 60_000 to see "Session expired" after a minute. */
export const SESSION_TTL_MS = 30 * 60_000

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface AuthResponse {
  token: string
  /** Epoch milliseconds. */
  expiresAt: number
  user: User
}

export interface Credentials {
  email: string
  password: string
}

export interface RegisterData extends Credentials {
  name: string
}

interface UserRow extends User {
  passwordHash: string
}

interface SessionRow {
  token: string
  userId: string
  expiresAt: number
}

const users = localTable<UserRow>('bazaar:users:v1', () => [])
const sessions = localTable<SessionRow>('bazaar:sessions:v1', () => [])

/** Even a fake backend should not keep passwords as plain text. */
async function hashPassword(password: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

function toUser(row: UserRow): User {
  // The hash never leaves the "server".
  return { id: row.id, name: row.name, email: row.email, createdAt: row.createdAt }
}

function openSession(user: UserRow): AuthResponse {
  const now = Date.now()
  const session: SessionRow = { token: crypto.randomUUID(), userId: user.id, expiresAt: now + SESSION_TTL_MS }
  // Drop expired sessions while we are here.
  sessions.write([...sessions.read().filter((s) => s.expiresAt > now), session])
  return { token: session.token, expiresAt: session.expiresAt, user: toUser(user) }
}

/** Every protected endpoint starts with this: 401 without a valid, unexpired token. */
export function requireUser(token: string | null): User {
  if (!token) throw new ApiError(401, 'Please log in first.')
  const session = sessions.read().find((s) => s.token === token)
  if (!session || session.expiresAt <= Date.now()) {
    throw new ApiError(401, 'Your session has expired. Please log in again.')
  }
  const user = users.read().find((u) => u.id === session.userId)
  if (!user) throw new ApiError(401, 'This account no longer exists.')
  return toUser(user)
}

/** POST /auth/register */
export async function register(data: RegisterData): Promise<AuthResponse> {
  await delay(latency())
  maybeFail('Could not create the account: the server is busy. Try again.')

  const email = data.email.trim().toLowerCase()
  if (users.read().some((u) => u.email === email)) {
    throw new ApiError(409, 'An account with this email already exists. Log in instead.')
  }
  const user: UserRow = {
    id: crypto.randomUUID(),
    name: data.name.trim(),
    email,
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(data.password),
  }
  users.write([...users.read(), user])
  return openSession(user)
}

/** POST /auth/login */
export async function login(data: Credentials): Promise<AuthResponse> {
  await delay(latency())
  maybeFail('Could not log in: the server is busy. Try again.')

  const email = data.email.trim().toLowerCase()
  const passwordHash = await hashPassword(data.password)
  const user = users.read().find((u) => u.email === email && u.passwordHash === passwordHash)
  // Same message for a wrong email and a wrong password: don't reveal which accounts exist.
  if (!user) throw new ApiError(401, 'Invalid email or password.')
  return openSession(user)
}

/** GET /auth/me */
export async function getMe(token: string | null, signal?: AbortSignal): Promise<User> {
  await delay(latency(), signal)
  return requireUser(token)
}

/** POST /auth/logout — always succeeds: the token is gone either way. */
export async function logout(token: string | null): Promise<null> {
  await delay(latency())
  sessions.write(sessions.read().filter((s) => s.token !== token))
  return null
}
