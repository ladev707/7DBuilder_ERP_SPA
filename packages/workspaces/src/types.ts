export type WorkspaceStatus = 'draft' | 'active' | 'archived'

export interface Workspace {
  id: string
  name: string
  code: string
  description?: string
  ownerName: string
  location: string
  status: WorkspaceStatus
  createdAt: string
}

export type WorkspaceInput = Omit<Workspace, 'id' | 'createdAt'> & { createdAt?: string }

export const WORKSPACE_STATUSES: WorkspaceStatus[] = ['draft', 'active', 'archived']
