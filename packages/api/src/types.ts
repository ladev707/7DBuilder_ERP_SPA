/** Token pair issued by `POST /auth/user/login` and `/auth/user/refresh`. */
export interface TokenPair {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  expires_at: string
}

/** Back-office account returned alongside the tokens. */
export interface Principal {
  id: string
  username: string
  email: string
  gate: string
  roles: string[]
  permissions: string[]
}

export interface LoginResponse {
  tokens: TokenPair
  principal: Principal
}

export interface GraphQLErrorItem {
  message: string
  path?: (string | number)[]
  extensions?: { code?: string; [key: string]: unknown }
}

export type GraphQLVariables = Record<string, unknown>

/** `fetch`-compatible function, injectable for tests and SSR. */
export type FetchFn = (input: string, init?: RequestInit) => Promise<Response>

/** A fixed value or a getter evaluated on every request. */
export type ValueOrGetter<T> = T | (() => T)

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
