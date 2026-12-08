import { graphqlClient, type GraphQLClient } from '@7dbuilder/api'
import type {
  CustomerOption,
  Workspace,
  WorkspaceInput,
  WorkspaceListParams,
  WorkspacePage,
  WorkspaceUpdate,
} from './types'
import { WORKSPACE_PAGE_SIZE } from './types'
import {
  CREATE_WORKSPACE_MUTATION,
  CUSTOMER_OPTIONS_QUERY,
  DELETE_WORKSPACE_MUTATION,
  UPDATE_WORKSPACE_MUTATION,
  WORKSPACE_QUERY,
  WORKSPACES_QUERY,
} from './operations'

/** Workspace CRUD over the backend GraphQL API (`workspaces.*` permissions). */
export function createWorkspacesService(client: GraphQLClient = graphqlClient) {
  return {
    async list(params: WorkspaceListParams = {}): Promise<WorkspacePage> {
      const data = await client.request<{ workspaces: WorkspacePage }>(WORKSPACES_QUERY, {
        filter: params.filter ?? null,
        limit: params.limit ?? WORKSPACE_PAGE_SIZE,
        offset: params.offset ?? 0,
      })
      return data.workspaces
    },
    async get(id: string): Promise<Workspace | null> {
      const data = await client.request<{ workspace: Workspace | null }>(WORKSPACE_QUERY, { id })
      return data.workspace
    },
    async create(input: WorkspaceInput): Promise<Workspace> {
      const data = await client.request<{ createWorkspace: Workspace }>(CREATE_WORKSPACE_MUTATION, {
        input,
      })
      return data.createWorkspace
    },
    async update(id: string, input: WorkspaceUpdate): Promise<Workspace> {
      const data = await client.request<{ updateWorkspace: Workspace }>(UPDATE_WORKSPACE_MUTATION, {
        id,
        input,
      })
      return data.updateWorkspace
    },
    async remove(id: string): Promise<boolean> {
      const data = await client.request<{ deleteWorkspace: boolean }>(DELETE_WORKSPACE_MUTATION, {
        id,
      })
      return data.deleteWorkspace
    },
    /** Storefront customers that can own a workspace (`customers.read`). */
    async customers(search?: string): Promise<CustomerOption[]> {
      const data = await client.request<{ customers: { items: CustomerOption[] } }>(
        CUSTOMER_OPTIONS_QUERY,
        { filter: search ? { search } : null, limit: 100 },
      )
      return data.customers.items
    },
  }
}

export type WorkspacesService = ReturnType<typeof createWorkspacesService>

/** Shared instance used by the Pinia store by default. */
export const workspacesService = createWorkspacesService()
