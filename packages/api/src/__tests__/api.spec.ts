import { describe, it, expect, vi } from 'vitest'
import { ApiError, createAuthSession, createGraphQLClient, type FetchFn } from '../index'

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function loginBody(access: string, refresh: string, expiresInMs = 15 * 60_000) {
  return {
    tokens: {
      access_token: access,
      refresh_token: refresh,
      token_type: 'Bearer',
      expires_in: expiresInMs / 1000,
      expires_at: new Date(Date.now() + expiresInMs).toISOString(),
    },
    principal: {
      id: 'p-1',
      username: 'admin',
      email: 'admin@example.com',
      gate: 'user',
      roles: ['admin'],
      permissions: ['workspaces.read'],
    },
  }
}

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  }
}

function authHeader(init: RequestInit | undefined): string | undefined {
  return (init?.headers as Record<string, string> | undefined)?.Authorization
}

describe('auth session', () => {
  it('logs in, persists tokens and exposes the principal', async () => {
    const fetch = vi.fn<FetchFn>(async () => json(loginBody('a1', 'r1')))
    const storage = memoryStorage()
    const session = createAuthSession({ baseUrl: '/api/v1', fetch, storage })

    await session.login('admin@example.com', 'Secret1!')

    expect(fetch).toHaveBeenCalledWith('/api/v1/auth/user/login', expect.any(Object))
    expect(session.isAuthenticated.value).toBe(true)
    expect(session.principal.value?.email).toBe('admin@example.com')
    expect(session.hasPermission('workspaces.read')).toBe(true)
    expect(await session.getAccessToken()).toBe('a1')

    const restored = createAuthSession({ baseUrl: '/api/v1', fetch, storage })
    expect(restored.isAuthenticated.value).toBe(true)
  })

  it('surfaces the backend error message on failed login', async () => {
    const fetch = vi.fn<FetchFn>(async () => json({ error: 'invalid credentials' }, 401))
    const session = createAuthSession({ baseUrl: '/api/v1', fetch, storage: null })

    await expect(session.login('a@b.co', 'wrongpass')).rejects.toMatchObject({
      message: 'invalid credentials',
      code: 'UNAUTHENTICATED',
    })
    expect(session.isAuthenticated.value).toBe(false)
  })
})

describe('graphql client', () => {
  it('sends the query with the bearer token and returns data', async () => {
    const fetch = vi.fn<FetchFn>(async (url) =>
      url.endsWith('/login') ? json(loginBody('a1', 'r1')) : json({ data: { ok: true } }),
    )
    const session = createAuthSession({ baseUrl: '/api/v1', fetch, storage: null })
    await session.login('admin@example.com', 'Secret1!')
    const client = createGraphQLClient({ baseUrl: '/api/v1', session, fetch })

    await expect(client.request('query { ok }', { id: 1 })).resolves.toEqual({ ok: true })

    const [url, init] = fetch.mock.calls[1]!
    expect(url).toBe('/api/v1/graphql')
    expect(authHeader(init)).toBe('Bearer a1')
    expect(JSON.parse(init!.body as string)).toEqual({
      query: 'query { ok }',
      variables: { id: 1 },
    })
  })

  it('refreshes once on 401 and retries with the new token', async () => {
    const fetch = vi.fn<FetchFn>(async (url, init) => {
      if (url.endsWith('/login')) return json(loginBody('old', 'r1'))
      if (url.endsWith('/refresh')) return json(loginBody('new', 'r2'))
      return authHeader(init) === 'Bearer new'
        ? json({ data: { ok: true } })
        : json({ error: 'invalid or expired token' }, 401)
    })
    const session = createAuthSession({ baseUrl: '/api/v1', fetch, storage: null })
    await session.login('admin@example.com', 'Secret1!')
    const client = createGraphQLClient({ baseUrl: '/api/v1', session, fetch })

    await expect(client.request('query { ok }')).resolves.toEqual({ ok: true })
    expect(fetch.mock.calls.filter(([url]) => url.endsWith('/refresh'))).toHaveLength(1)
  })

  it('clears the session when refresh fails', async () => {
    const fetch = vi.fn<FetchFn>(async (url) => {
      if (url.endsWith('/login')) return json(loginBody('old', 'r1'))
      if (url.endsWith('/refresh')) return json({ error: 'invalid or expired refresh token' }, 401)
      return json({ error: 'invalid or expired token' }, 401)
    })
    const session = createAuthSession({ baseUrl: '/api/v1', fetch, storage: null })
    await session.login('admin@example.com', 'Secret1!')
    const client = createGraphQLClient({ baseUrl: '/api/v1', session, fetch })

    await expect(client.request('query { ok }')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' })
    expect(session.isAuthenticated.value).toBe(false)
  })

  it('reports an unreachable backend when the proxy answers 502', async () => {
    const fetch = vi.fn<FetchFn>(async () => new Response('', { status: 502 }))
    const client = createGraphQLClient({ baseUrl: '/api/v1', fetch })

    await expect(client.request('query { ok }')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      message: expect.stringContaining('Cannot reach the backend'),
    })
  })

  it('maps GraphQL errors to ApiError with the extension code', async () => {
    const fetch = vi.fn<FetchFn>(async () =>
      json({
        data: null,
        errors: [{ message: 'customer not found', extensions: { code: 'NOT_FOUND' } }],
      }),
    )
    const client = createGraphQLClient({ baseUrl: '/api/v1', fetch })

    const error = await client.request('mutation { x }').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ message: 'customer not found', code: 'NOT_FOUND' })
  })
})
