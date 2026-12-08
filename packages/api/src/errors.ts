import type { GraphQLErrorItem } from './types'

/**
 * Error codes match `extensions.code` sent by the backend (see apperr.Kind),
 * plus NETWORK_ERROR / HTTP_ERROR for failures outside GraphQL.
 */
export type ApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INVALID_INPUT'
  | 'INTERNAL_SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'HTTP_ERROR'
  | (string & {})

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly status: number | undefined
  readonly errors: GraphQLErrorItem[]

  constructor(
    message: string,
    code: ApiErrorCode,
    options: { status?: number; errors?: GraphQLErrorItem[] } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = options.status
    this.errors = options.errors ?? []
  }
}

export function isApiError(error: unknown, code?: ApiErrorCode): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code)
}

/** 502–504 come from the dev proxy or a gateway when the backend is down. */
export function isGatewayStatus(status: number): boolean {
  return status >= 502 && status <= 504
}

export const BACKEND_UNREACHABLE_MESSAGE = 'Cannot reach the backend API. Is the server running?'

export function codeFromStatus(status: number): ApiErrorCode {
  if (isGatewayStatus(status)) return 'NETWORK_ERROR'
  if (status === 401) return 'UNAUTHENTICATED'
  if (status === 403) return 'FORBIDDEN'
  if (status === 404) return 'NOT_FOUND'
  if (status === 409) return 'CONFLICT'
  if (status >= 500) return 'INTERNAL_SERVER_ERROR'
  return 'HTTP_ERROR'
}

/** Human-readable message for any thrown value, for display in views. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}
