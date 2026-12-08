import { createGraphQLClient } from './client'
import { createAuthSession } from './session'

export interface ApiConfig {
  /** API root. Relative by default so the Vite dev proxy forwards `/api` to the backend. */
  baseUrl: string
}

export const apiConfig: ApiConfig = {
  baseUrl: '/api/v1',
}

/** Overrides the shared config. Safe to call after the singletons are created. */
export function configureApi(config: Partial<ApiConfig>): void {
  Object.assign(apiConfig, config)
}

/** Shared back-office session used by the app and resource packages. */
export const authSession = createAuthSession({ baseUrl: () => apiConfig.baseUrl })

/** Shared GraphQL client, authenticated through {@link authSession}. */
export const graphqlClient = createGraphQLClient({
  baseUrl: () => apiConfig.baseUrl,
  session: authSession,
})
