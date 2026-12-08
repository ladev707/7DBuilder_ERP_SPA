/** Free-form JSON object stored in a JSONB column. */
export type JsonObject = Record<string, unknown>

/** Mirrors the backend `Workspace` GraphQL type (a space owned by a storefront customer). */
export interface Workspace {
  id: string
  customerId: string
  name: string
  properties: JsonObject | null
  settings: JsonObject | null
  customization: JsonObject | null
  position: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** `CreateWorkspaceInput`. Omitted fields take backend defaults. */
export interface WorkspaceInput {
  customerId: string
  name?: string
  properties?: JsonObject | null
  settings?: JsonObject | null
  customization?: JsonObject | null
  position?: number
  isActive?: boolean
}

/** `UpdateWorkspaceInput`. Omitted fields are left unchanged; the owner cannot change. */
export type WorkspaceUpdate = Partial<Omit<WorkspaceInput, 'customerId'>>

export interface WorkspaceFilter {
  customerId?: string
  /** Case-insensitive match on name. */
  search?: string
  isActive?: boolean
}

export interface WorkspaceListParams {
  filter?: WorkspaceFilter
  limit?: number
  offset?: number
}

export interface WorkspacePage {
  items: Workspace[]
  totalCount: number
}

/** Storefront customer as shown in owner pickers. */
export interface CustomerOption {
  id: string
  username: string
  email: string
}

export type WorkspaceStatusFilter = 'all' | 'active' | 'inactive'

export const WORKSPACE_STATUS_FILTERS: WorkspaceStatusFilter[] = ['all', 'active', 'inactive']

/** Backend default page size; the maximum is 100. */
export const WORKSPACE_PAGE_SIZE = 20
