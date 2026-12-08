import { ApiError, BACKEND_UNREACHABLE_MESSAGE, codeFromStatus, isGatewayStatus } from './errors'
import type { AuthSession } from './session'
import type { FetchFn, GraphQLErrorItem, GraphQLVariables, ValueOrGetter } from './types'

export interface GraphQLClientOptions {
  /** API root, e.g. `/api/v1`. Requests go to `${baseUrl}/graphql`. */
  baseUrl: ValueOrGetter<string>
  /** Supplies the Bearer token and is refreshed once on UNAUTHENTICATED. */
  session?: Pick<AuthSession, 'getAccessToken' | 'refresh' | 'clear'>
  fetch?: FetchFn
}

export interface GraphQLClient {
  request<TData, TVariables extends GraphQLVariables = GraphQLVariables>(
    query: string,
    variables?: TVariables,
  ): Promise<TData>
}

interface GraphQLResponseBody<TData> {
  data?: TData | null
  errors?: GraphQLErrorItem[]
  error?: string
}

function resolve<T>(value: ValueOrGetter<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

/** Tags a GraphQL document for editor tooling; returns the string unchanged. */
export function gql(strings: TemplateStringsArray, ...values: unknown[]): string {
  return strings.reduce(
    (out, part, i) => out + part + (i < values.length ? String(values[i]) : ''),
    '',
  )
}

/**
 * Minimal fetch-based GraphQL client for the backend's single endpoint.
 * Throws {@link ApiError} for transport failures and GraphQL `errors`.
 */
export function createGraphQLClient(options: GraphQLClientOptions): GraphQLClient {
  const doFetch: FetchFn = options.fetch ?? ((input, init) => globalThis.fetch(input, init))
  const session = options.session

  async function send<TData>(
    query: string,
    variables: GraphQLVariables | undefined,
  ): Promise<{ status: number; body: GraphQLResponseBody<TData> | null }> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/graphql-response+json, application/json',
    }
    const token = await session?.getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`

    let response: Response
    try {
      response = await doFetch(`${resolve(options.baseUrl)}/graphql`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables: variables ?? {} }),
      })
    } catch (error) {
      throw new ApiError(`Cannot reach the API: ${String(error)}`, 'NETWORK_ERROR')
    }

    let body: GraphQLResponseBody<TData> | null = null
    try {
      body = (await response.json()) as GraphQLResponseBody<TData>
    } catch {
      // Proxies and auth middleware may answer with non-JSON bodies.
    }
    return { status: response.status, body }
  }

  function isUnauthenticated(status: number, body: GraphQLResponseBody<unknown> | null): boolean {
    return (
      status === 401 ||
      (body?.errors?.some((e) => e.extensions?.code === 'UNAUTHENTICATED') ?? false)
    )
  }

  async function request<TData, TVariables extends GraphQLVariables = GraphQLVariables>(
    query: string,
    variables?: TVariables,
  ): Promise<TData> {
    let result = await send<TData>(query, variables)

    if (session && isUnauthenticated(result.status, result.body)) {
      if (await session.refresh()) result = await send<TData>(query, variables)
      if (isUnauthenticated(result.status, result.body)) session.clear()
    }

    const { status, body } = result
    const errors = body?.errors
    const first = errors?.[0]
    if (first) {
      throw new ApiError(first.message, first.extensions?.code ?? codeFromStatus(status), {
        status,
        errors,
      })
    }
    if (status < 200 || status >= 300) {
      const fallback = isGatewayStatus(status)
        ? BACKEND_UNREACHABLE_MESSAGE
        : `Request failed with status ${status}`
      throw new ApiError(body?.error ?? fallback, codeFromStatus(status), { status })
    }
    if (body?.data == null) {
      throw new ApiError('GraphQL response contained no data', 'INTERNAL_SERVER_ERROR', { status })
    }
    return body.data
  }

  return { request }
}
