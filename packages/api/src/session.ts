import { computed, shallowRef } from 'vue'
import { ApiError, BACKEND_UNREACHABLE_MESSAGE, codeFromStatus, isGatewayStatus } from './errors'
import type {
  FetchFn,
  KeyValueStorage,
  LoginResponse,
  Principal,
  TokenPair,
  ValueOrGetter,
} from './types'

export const AUTH_STORAGE_KEY = '7dbuilder.auth'

/** Refresh this long before the access token expires to absorb clock skew. */
const EXPIRY_MARGIN_MS = 30_000

export interface AuthSessionOptions {
  /** API root, e.g. `/api/v1`. Auth endpoints live under `${baseUrl}/auth/user`. */
  baseUrl: ValueOrGetter<string>
  fetch?: FetchFn
  /** Where tokens persist across reloads. `null` keeps them in memory only. */
  storage?: KeyValueStorage | null
}

interface StoredSession {
  tokens: TokenPair
  principal: Principal
}

function resolve<T>(value: ValueOrGetter<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

function defaultStorage(): KeyValueStorage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function readStored(storage: KeyValueStorage | null): StoredSession | null {
  const raw = storage?.getItem(AUTH_STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredSession
    return parsed.tokens?.access_token && parsed.tokens.refresh_token ? parsed : null
  } catch {
    return null
  }
}

async function readError(response: Response): Promise<ApiError> {
  let message = response.statusText || `Request failed with status ${response.status}`
  try {
    const body = (await response.json()) as { error?: string }
    if (body.error) message = body.error
  } catch {
    if (isGatewayStatus(response.status)) message = BACKEND_UNREACHABLE_MESSAGE
  }
  return new ApiError(message, codeFromStatus(response.status), { status: response.status })
}

/**
 * Back-office session against the REST auth endpoints. GraphQL has no login
 * mutation, so tokens come from `/auth/user/login` and are refreshed through
 * `/auth/user/refresh`.
 */
export function createAuthSession(options: AuthSessionOptions) {
  const doFetch: FetchFn = options.fetch ?? ((input, init) => globalThis.fetch(input, init))
  const storage = options.storage === undefined ? defaultStorage() : options.storage
  const authUrl = (path: string) => `${resolve(options.baseUrl)}/auth/user/${path}`

  const state = shallowRef<StoredSession | null>(readStored(storage))
  let refreshing: Promise<boolean> | null = null

  if (storage && typeof window !== 'undefined' && storage === defaultStorage()) {
    window.addEventListener('storage', (event) => {
      if (event.key === AUTH_STORAGE_KEY || event.key === null) state.value = readStored(storage)
    })
  }

  function save(next: StoredSession | null): void {
    state.value = next
    if (!storage) return
    if (next) storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next))
    else storage.removeItem(AUTH_STORAGE_KEY)
  }

  async function post(path: string, body: unknown, accessToken?: string): Promise<Response> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`
    try {
      return await doFetch(authUrl(path), {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      })
    } catch (error) {
      throw new ApiError(`Cannot reach the API: ${String(error)}`, 'NETWORK_ERROR')
    }
  }

  async function login(email: string, password: string): Promise<Principal> {
    const response = await post('login', { email, password })
    if (!response.ok) throw await readError(response)
    const body = (await response.json()) as LoginResponse
    save({ tokens: body.tokens, principal: body.principal })
    return body.principal
  }

  async function runRefresh(): Promise<boolean> {
    const current = state.value
    if (!current) return false
    try {
      const response = await post('refresh', { refresh_token: current.tokens.refresh_token })
      if (!response.ok) {
        if (response.status === 401) save(null)
        return false
      }
      const body = (await response.json()) as LoginResponse
      save({ tokens: body.tokens, principal: body.principal })
      return true
    } catch {
      return false
    }
  }

  /** Exchanges the refresh token for a new pair. Concurrent callers share one request. */
  function refresh(): Promise<boolean> {
    refreshing ??= runRefresh().finally(() => {
      refreshing = null
    })
    return refreshing
  }

  /** Current access token, refreshed first when it is about to expire. */
  async function getAccessToken(): Promise<string | null> {
    const current = state.value
    if (!current) return null
    const expiresAt = Date.parse(current.tokens.expires_at)
    if (Number.isFinite(expiresAt) && expiresAt - EXPIRY_MARGIN_MS <= Date.now()) {
      await refresh()
    }
    return state.value?.tokens.access_token ?? null
  }

  async function logout(): Promise<void> {
    const current = state.value
    save(null)
    if (!current) return
    try {
      await post(
        'logout',
        { refresh_token: current.tokens.refresh_token },
        current.tokens.access_token,
      )
    } catch {
      // The local session is already gone; a failed revoke only leaves an
      // orphaned refresh token that expires on its own.
    }
  }

  /** Drops the local session without contacting the server. */
  function clear(): void {
    save(null)
  }

  const principal = computed(() => state.value?.principal ?? null)
  const isAuthenticated = computed(() => state.value !== null)

  function hasPermission(permission: string): boolean {
    return principal.value?.permissions.includes(permission) ?? false
  }

  return {
    principal,
    isAuthenticated,
    login,
    logout,
    refresh,
    clear,
    getAccessToken,
    hasPermission,
  }
}

export type AuthSession = ReturnType<typeof createAuthSession>
